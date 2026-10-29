package vn.tasknest.notificationservice.application.mail;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.UUID;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.json.JsonMapper;

@Component

public class VerificationEventConsumer {
    private final JdbcTemplate jdbc;
    private final TransactionTemplate tx;
    private final JsonMapper json = new JsonMapper();
    public VerificationEventConsumer(JdbcTemplate jdbc, TransactionTemplate tx) { this.jdbc=jdbc; this.tx=tx; }

    @RabbitListener(queues="tasknest.notification.events", ackMode="AUTO")
    public void receive(Message message) {
        try {
            ingest(message.getBody()); // Container ACKs only after BOTH dedupe marker and job commit.
        } catch (IllegalArgumentException ex) {
            throw new AmqpRejectAndDontRequeueException("Invalid notification event");
        } catch (RuntimeException ex) {
            // Sanitized retryable exception: no payload or token in listener logs.
            throw new IllegalStateException("Notification event processing failed");
        }
    }

    private void invitation(tools.jackson.databind.JsonNode event) {
        String id=UUID.fromString(event.path("eventId").asText()).toString();
        var data=event.path("payload");
        String user=UUID.fromString(data.path("userId").asText()).toString();
        String actor=UUID.fromString(data.path("actorId").asText()).toString();
        String email=data.path("email").asText();
        long project=data.path("projectId").asLong(), invitation=data.path("invitationId").asLong();
        String name=data.path("projectName").asText();
        java.time.Instant expires=java.time.Instant.parse(data.path("expiresAt").asText());
        if(event.path("schemaVersion").asInt()!=1 || project<=0 || invitation<=0 || !email.contains("@") || email.length()>255 || name.isBlank() || name.length()>100) throw new IllegalArgumentException("Invalid invitation event");
        tx.executeWithoutResult(status -> {
            if(jdbc.update("INSERT IGNORE INTO processed_events(consumer_name,event_id,event_type) VALUES('project-invitation',?,'work.project-invitation.created')",id)==0) return;
            if(!expires.isAfter(java.time.Instant.now())) return;
            jdbc.update("""
                INSERT INTO notifications(recipient_user_id,event_id,event_type,actor_user_id,project_id,resource_type,resource_id,title,body)
                VALUES(?,?,'work.project-invitation.created',?,?,'PROJECT_INVITATION',?,'Lời mời tham gia dự án',?)
                """,user,id,actor,project,String.valueOf(invitation),"Bạn được mời tham gia dự án "+name+". Mở Lời mời và yêu cầu để phản hồi.");
            Long notification=jdbc.queryForObject("SELECT id FROM notifications WHERE recipient_user_id=? AND event_id=?",Long.class,user,id);
            jdbc.update("""
                INSERT INTO email_jobs(event_id,recipient_user_id,recipient_email,event_type,purpose,notification_id,template_key,template_data,expires_at)
                VALUES(?,?,?,'work.project-invitation.created','PROJECT_EVENT',?,'project-invitation',?,?)
                """,id,user,email,notification,json.writeValueAsString(data),java.sql.Timestamp.from(expires));
        });
    }

    public void ingest(byte[] body) {
        var event=json.readTree(body);
        String type=event.path("eventType").asText();
        if ("work.project-invitation.created".equals(type)) { invitation(event); return; }
        if (!"identity.email-verification.requested".equals(type)) return;
        String id=UUID.fromString(event.path("eventId").asText()).toString();
        int version=event.path("schemaVersion").asInt();
        String rawUserId=event.path("userId").asText();
        // Pending v1 broker messages may still contain a legacy numeric ID.
        String userId=version==1 && rawUserId.matches("[1-9][0-9]*")
            ? UUID.nameUUIDFromBytes(("tasknest:user:"+rawUserId).getBytes(StandardCharsets.UTF_8)).toString()
            : UUID.fromString(rawUserId).toString();
        String keyId=event.path("encryptionKeyId").asText();
        byte[] encrypted=Base64.getDecoder().decode(event.path("sensitivePayload").asText());
        java.time.Instant expires=java.time.Instant.parse(event.path("payload").path("expiresAt").asText());
        if (keyId.isBlank() || keyId.length()>100 || encrypted.length<28
            || (version!=1 && version!=2)) throw new IllegalArgumentException("Invalid event");
        tx.executeWithoutResult(status -> {
            if (jdbc.update("INSERT IGNORE INTO processed_events(consumer_name,event_id,event_type) VALUES ('verification-email',?,?)",id,type)==0) return;
            // Expired messages are consumed/deduplicated without creating an undeliverable job.
            if (!expires.isAfter(java.time.Instant.now())) return;
            // Recipient is inside the encrypted payload; resolved only by the mail worker.
            jdbc.update("""
                INSERT INTO email_jobs(event_id,recipient_user_id,recipient_email,event_type,purpose,
                  template_key,template_data,sensitive_data,encryption_key_id,expires_at)
                VALUES (?,?,'',?,'EMAIL_VERIFICATION','email-verification','{}',?,?,?)
                """,id,userId,type,encrypted,keyId,java.sql.Timestamp.from(expires));
        });
    }
}

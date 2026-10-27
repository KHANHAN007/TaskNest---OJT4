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
@ConditionalOnProperty(name="tasknest.mail.enabled", havingValue="true")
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

    public void ingest(byte[] body) {
        var event=json.readTree(body);
        String type=event.path("eventType").asText();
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

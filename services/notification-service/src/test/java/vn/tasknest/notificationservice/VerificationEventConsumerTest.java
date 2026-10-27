package vn.tasknest.notificationservice;

import java.time.Instant;
import java.util.Base64;
import java.util.function.Consumer;
import org.junit.jupiter.api.Test;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.core.MessageProperties;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.TransactionStatus;
import org.springframework.transaction.support.TransactionTemplate;
import vn.tasknest.notificationservice.application.mail.VerificationEventConsumer;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class VerificationEventConsumerTest {
    private final JdbcTemplate jdbc = mock(JdbcTemplate.class);
    private final TransactionTemplate tx = mock(TransactionTemplate.class);
    private byte[] event(Instant expires) {
        return ("""
            {"eventType":"identity.email-verification.requested","eventId":"00000000-0000-4000-8000-000000000001",
            "schemaVersion":2,"userId":"00000000-0000-4000-8000-000000000002","encryptionKeyId":"test",
            "sensitivePayload":"%s","payload":{"expiresAt":"%s"}}
            """).formatted(Base64.getEncoder().encodeToString(new byte[32]), expires).getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }
    @SuppressWarnings("unchecked")
    private void transaction() {
        doAnswer(invocation -> { ((Consumer<TransactionStatus>) invocation.getArgument(0)).accept(null); return null; })
            .when(tx).executeWithoutResult(any());
        when(jdbc.update(anyString(), any(Object[].class))).thenReturn(1);
    }
    @Test void expiredEventCommitsDedupeWithoutCreatingAJob() {
        transaction(); new VerificationEventConsumer(jdbc, tx).ingest(event(Instant.now().minusSeconds(10)));
        verify(jdbc, times(1)).update(anyString(), any(Object[].class));
    }
    @Test void currentEventCommitsBothMarkerAndJob() {
        transaction(); new VerificationEventConsumer(jdbc, tx).ingest(event(Instant.now().plusSeconds(3600)));
        verify(jdbc, times(2)).update(anyString(), any(Object[].class));
    }
    @Test void databaseFailureIsRetryableAndSanitized() {
        doThrow(new IllegalStateException("sensitive database details")).when(tx).executeWithoutResult(any());
        var consumer = new VerificationEventConsumer(jdbc, tx);
        var ex = assertThrows(IllegalStateException.class, () -> consumer.receive(new Message(event(Instant.now().plusSeconds(3600)), new MessageProperties())));
        assertNull(ex.getCause()); assertFalse(ex.getMessage().contains("sensitive"));
    }
    @Test void malformedEventIsRejected() {
        assertThrows(AmqpRejectAndDontRequeueException.class, () -> new VerificationEventConsumer(jdbc, tx)
            .receive(new Message("{\"eventType\":\"identity.email-verification.requested\",\"eventId\":\"invalid\"}".getBytes(), new MessageProperties())));
    }
}

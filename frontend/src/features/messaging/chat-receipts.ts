export type ChatReceiptParticipant = {
  userId: string;
  readId: number;
};

export type ChatReceipt = {
  status: 'sent' | 'seen';
  seenBy: number;
  recipients: number;
};

/**
 * Derive a receipt from the server's monotonic per-participant read markers.
 * A message is considered seen once any current recipient has read through it;
 * callers can use the counts to explain group receipts.
 */
export function chatReceipt(
  messageId: number,
  senderId: string,
  participants: ChatReceiptParticipant[],
): ChatReceipt | undefined {
  if (!Number.isSafeInteger(messageId) || messageId < 1) return undefined;

  const recipients = participants.filter((participant) => participant.userId !== senderId);
  const seenBy = recipients.filter(
    (participant) => Number.isSafeInteger(participant.readId) && participant.readId >= messageId,
  ).length;

  return {
    status: seenBy > 0 ? 'seen' : 'sent',
    seenBy,
    recipients: recipients.length,
  };
}

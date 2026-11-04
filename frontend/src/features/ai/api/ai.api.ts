import { authenticatedAccessToken } from '../../auth';
import { requestJson } from '../../../shared/api/client';

export type AiAnswer = { text: string; model: string; sources: { label: string; href: string; deadline: string; estimatedHours: number; visibleSpentHours: number | null }[] };
export async function askAi(userId: string, message: string, taskId?: number): Promise<AiAnswer> {
  const accessToken = await authenticatedAccessToken(userId);
  const response = await requestJson<{ data: AiAnswer }>('/api/ai/chat', {
    method: 'POST', accessToken, body: { message, taskId }, timeoutMs: 55000,
  });
  return response.data;
}

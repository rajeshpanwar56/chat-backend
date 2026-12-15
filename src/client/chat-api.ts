// Sample TypeScript client API layer. The UI should never rely on this validation alone.
import { z } from 'zod';

const messageSchema = z.string().trim().min(1).max(4000);

export interface ChatApiOptions {
  baseUrl: string;
  getToken: () => string | null;
}

export class ChatApiClient {
  constructor(private readonly options: ChatApiOptions) {}

  private async request<T>(path: string, method: 'GET' | 'POST' | 'PATCH' | 'DELETE', body?: unknown): Promise<T> {
    const token = this.options.getToken();
    const response = await fetch(`${this.options.baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const payload = await response.json() as { success: boolean; message: string; data?: T; errors?: unknown };
    if (!response.ok) throw new Error(payload.message);
    return payload.data as T;
  }

  sendMessage(chatId: string, text: string) {
    const parsed = messageSchema.safeParse(text);
    if (!parsed.success) throw new Error(parsed.error.errors[0]?.message ?? 'Invalid message');
    return this.request(`/chat/${chatId}/message/send`, 'POST', { text: parsed.data });
  }
}

import { describe, expect, it } from 'vitest';
import { sendMessageSchema } from '../../src/modules/messages/message.validation';

describe('message validation', () => {
  it('rejects an empty message', () => {
    const result = sendMessageSchema.safeParse({
      body: { text: '   ' },
      params: { chatId: '4e9b6a9e-1e5e-4e77-9bf2-1d6f4dc0c5a1' },
    });
    expect(result.success).toBe(false);
  });

  it('accepts a valid message', () => {
    const result = sendMessageSchema.safeParse({
      body: { text: 'Hello' },
      params: { chatId: '4e9b6a9e-1e5e-4e77-9bf2-1d6f4dc0c5a1' },
    });
    expect(result.success).toBe(true);
  });
});

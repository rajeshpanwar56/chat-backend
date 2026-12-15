# Firestore Design

- `chats/{chatId}/messages/{messageId}` stores message content and server timestamps.
- `chats/{chatId}/messages/{messageId}/readReceipts/{userId}` stores read receipts.
- `chats/{chatId}/lastSeen/{userId}` stores monotonic last-seen state.

The backend uses Firebase Admin SDK only. Messages are never trusted from client timestamps.

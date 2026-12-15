# API Documentation

Base URL: `/api/v1`

## Authentication
All protected endpoints require `Authorization: Bearer <jwt>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Login |
| POST | `/chat/create` | Create or get a one-to-one chat |
| DELETE | `/chat/:chatId` | Permanently delete a chat and its Firestore content for all participants |
| POST | `/chat/:chatId/message/send` | Send a Firestore message |
| GET | `/chat/:chatId/messages?limit=50&cursor=<messageId>` | Paginated message history |
| POST | `/chat/:chatId/message/:messageId/read` | Mark a message read |
| POST | `/chat/:chatId/lastseen` | Update last seen |
| GET | `/user/chats?limit=50&cursor=<chatId>` | List chats |

Swagger UI is available at `/docs`.

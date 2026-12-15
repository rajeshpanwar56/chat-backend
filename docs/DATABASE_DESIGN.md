# Database Design

PostgreSQL stores users and chat membership. `Chat.pairKey` is a normalized unique key generated from sorted UUID participants, preventing duplicate one-to-one chats under concurrent requests.

Indexes cover chat membership by chat/user and chat ordering by `updatedAt`. Foreign keys use cascading deletion.

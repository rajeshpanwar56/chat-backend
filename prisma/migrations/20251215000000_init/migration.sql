CREATE TYPE "ChatType" AS ENUM ('ONE_TO_ONE', 'GROUP');

CREATE TABLE "User" (
  "id" UUID NOT NULL,
  "name" VARCHAR(100) NOT NULL,
  "email" VARCHAR(255) NOT NULL,
  "password" VARCHAR(255) NOT NULL,
  "avatar" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_isActive_idx" ON "User"("isActive");

CREATE TABLE "Chat" (
  "id" UUID NOT NULL,
  "type" "ChatType" NOT NULL,
  "pairKey" VARCHAR(73),
  "title" VARCHAR(150),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Chat_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Chat_pairKey_key" ON "Chat"("pairKey");
CREATE INDEX "Chat_updatedAt_idx" ON "Chat"("updatedAt");
CREATE INDEX "Chat_type_idx" ON "Chat"("type");

CREATE TABLE "ChatMember" (
  "id" UUID NOT NULL,
  "chatId" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "isAdmin" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "ChatMember_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ChatMember_chatId_userId_key" ON "ChatMember"("chatId","userId");
CREATE INDEX "ChatMember_chatId_isActive_idx" ON "ChatMember"("chatId","isActive");
CREATE INDEX "ChatMember_userId_isActive_idx" ON "ChatMember"("userId","isActive");
ALTER TABLE "ChatMember" ADD CONSTRAINT "ChatMember_chatId_fkey"
  FOREIGN KEY ("chatId") REFERENCES "Chat"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ChatMember" ADD CONSTRAINT "ChatMember_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

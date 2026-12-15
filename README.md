# Chat Backend Service

Production-oriented Node.js/TypeScript chat backend using Express, PostgreSQL/Prisma, and Firebase Admin/Firestore.

## Features

- JWT authentication and bcrypt password hashing
- Concurrency-safe one-to-one chat creation
- Firestore messages, read receipts, and last-seen state
- Authenticated permanent chat deletion across PostgreSQL and Firestore
- Zod validation and centralized error responses
- Prisma repository and service architecture
- Swagger UI, Docker Compose, Pino logging, and graceful shutdown

## Installation

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate deploy
npm run dev
```

For local PostgreSQL:

```bash
docker compose up -d postgres
npx prisma migrate deploy
npx prisma db seed
```

For the full stack:

```bash
docker compose up --build
```

## Firebase Setup

For local development, the project is configured to use the Firestore Emulator. Install Java 21 or newer, then start the emulator in one terminal:

```bash
npm run firebase:emulator
```

In another terminal, start the API with `npm run dev`. The local `.env` uses project ID `demo-chat-backend` and emulator host `127.0.0.1:8080`.

For production, remove `FIRESTORE_EMULATOR_HOST`, create a Firebase service account, and set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` in the deployment environment. Never commit credentials.

## Scripts

- `npm run dev` - development server
- `npm run build` - strict TypeScript build
- `npm run lint` - ESLint
- `npm test` - unit/integration tests
- `npm run prisma:migrate` - create a migration
- `npm run prisma:seed` - seed demo data

## API

Swagger UI: `http://localhost:3000/docs`

See [API documentation](docs/API_DOCUMENTATION.md), [database design](docs/DATABASE_DESIGN.md), and [Firestore design](docs/FIRESTORE_DESIGN.md).

## Production Notes

- Replace all development secrets.
- Configure CORS and TLS at the reverse proxy/load balancer.
- Deploy Firestore indexes and enforce Firebase security rules.
- Add secret-manager-backed environment configuration.
- Run migrations before application rollout.

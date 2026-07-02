# Scalable REST API (Node.js + TypeScript + Prisma + React)

This project implements a scalable REST API assignment with authentication, role-based access, versioned CRUD APIs, API documentation, and a simple React UI for testing the backend.

## Features

- User registration and login with bcrypt password hashing.
- JWT access tokens plus HTTP-only refresh-token cookies.
- Role-based access with `USER` and `ADMIN` roles.
- Versioned task CRUD API at `/api/v1/tasks`.
- Admin users can inspect all tasks with `/api/v1/tasks?all=true`.
- Zod request validation, centralized error handling, security headers, CORS, rate limiting, and Winston logging.
- Swagger UI and Postman collection for API testing.
- React dashboard for register/login and task CRUD.

## Tech Stack

- Backend: Node.js, Express, TypeScript, Prisma
- Database: SQLite for local development; Docker Compose includes Postgres for production-style deployment
- Frontend: React + Vite + Tailwind CSS
- Docs: Swagger UI and Postman collection

## Quick Start

1. Backend (API):

```powershell
cd "D:\Scalable REST API"
npm install
# generate prisma client and run migrations (already set up for SQLite dev.db)
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

2. Frontend (client):

```powershell
cd "D:\Scalable REST API\client"
npm install
npm run dev
# open http://localhost:5173
```

## API Endpoints

- GET `/` - API root (JSON)
- GET `/health` - health check
- POST `/api/auth/register` - register
- POST `/api/auth/login` - login
- POST `/api/auth/refresh` - refresh access token
- POST `/api/auth/logout` - logout
- CRUD `/api/v1/tasks` - authenticated task CRUD
- GET `/api/v1/tasks?all=true` - admin view of all tasks
- Swagger UI: `/api-docs`

Use the `Authorization: Bearer <accessToken>` header for protected task routes.

## Environment

Create `.env` from `.env.example`:

```env
DATABASE_URL=file:./dev.db
PORT=3000
JWT_SECRET=dev-secret
JWT_REFRESH_SECRET=dev-refresh-secret
NODE_ENV=development
LOG_LEVEL=info
```

## API Documentation

- Swagger UI: `http://localhost:3000/api-docs`
- Postman collection: `docs/postman_collection.json`

## Database

Local development uses Prisma with SQLite at `prisma/dev.db`. The Prisma schema defines `User` and `Task` models with a one-to-many relationship. For deployment, switch `DATABASE_URL` to Postgres and use the included Docker Compose file as the production-style reference.

## Docker

- See `Dockerfile` and `docker-compose.yml` for a production-ready container example (uses Postgres in Docker Compose).
// Testing my new Git workflow
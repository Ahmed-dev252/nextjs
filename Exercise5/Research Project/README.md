# TaskFlow

**TaskFlow** is a task management web app built with Next.js. Users can create an account, add tasks, and organize them on a three-column board: To do, In progress, and Done. Task status can be changed by dragging and dropping cards or by using the status selector.

## Features

- Email and password registration and sign-in.
- User-specific task management: create, view, update, and delete tasks.
- A three-column board for organizing tasks by status.
- Task categories: Planning, Research, Design, and Development.
- Authenticated task API routes that scope data to the signed-in user.
- Activity and Team pages (currently informational UI; they do not persist activity history or provide team collaboration).

## Technology stack

| Area | Technology |
| --- | --- |
| Web app | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Project CSS (`globals.css`, `extra.css`) |
| Authentication | bcrypt password hashing, signed JWT, HTTP-only cookie |
| Database and ORM | PostgreSQL and Prisma 6 |

Tailwind CSS and third-party OAuth providers are not part of the current implementation.

## Requirements

- Node.js and npm
- A PostgreSQL database
- `DATABASE_URL`, `DIRECT_URL`, and `AUTH_SECRET` environment variables

## Installation and local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env`, then add your PostgreSQL connection details and a private `AUTH_SECRET`. Do not commit `.env` or publish its contents.

   ```env
   DATABASE_URL="postgresql://..."
   DIRECT_URL="postgresql://..."
   AUTH_SECRET="use-a-long-random-secret"
   ```

   Set `DATABASE_URL` to your database connection URL and `DIRECT_URL` to a direct connection used by Prisma migrations. If your provider (for example, Neon) offers separate pooled and direct URLs, use the appropriate URL for each variable.

3. Create and apply the development migration:

   ```bash
   npm run db:migrate
   ```

4. Start the development server and open `http://localhost:3000`:

   ```bash
   npm run dev
   ```

## Useful commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the production app |
| `npm run start` | Start the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check TypeScript types |
| `npm run db:generate` | Generate the Prisma Client |
| `npm run db:migrate` | Create and apply a development migration |
| `npm run db:deploy` | Apply committed migrations to the configured database |

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account and session |
| `POST` | `/api/auth/login` | Start a user session |
| `POST` | `/api/auth/logout` | Clear the session cookie |
| `GET` | `/api/auth/me` | Return the signed-in user |
| `GET` | `/api/tasks` | List the user's tasks |
| `POST` | `/api/tasks` | Create a task |
| `GET` | `/api/tasks/:id` | Retrieve a task |
| `PUT` | `/api/tasks/:id` | Update a task |
| `DELETE` | `/api/tasks/:id` | Delete a task |

The `/api/tasks` endpoints require a valid session. A user can access only tasks associated with their account.

## Project structure

```text
prisma/          Database schema and migrations
public/          Public assets and service worker
src/app/         Next.js pages and API routes
src/components/  Shared UI components
src/lib/         Authentication, Prisma, and task validation
```

## Production deployment

- Configure `DATABASE_URL`, `DIRECT_URL`, and a unique, high-entropy `AUTH_SECRET` in your hosting provider's environment settings.
- Keep Preview and Production databases separate.
- Once the initial migration is ready, apply committed migrations to the production database:

  ```bash
  npm run db:deploy
  ```

- Confirm that registration, sign-in, and task persistence work after deployment.
- Review the deployed app, including mobile layouts and unauthenticated access.

Database configuration, environment variables, and the Vercel project (or another hosting provider) must be set up separately. This README does not imply that the app has already been deployed.

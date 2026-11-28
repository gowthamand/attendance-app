# <a href="https://github.com/gowthamand/attendance-app">Attendance App - Rails, Angular, Redis</a>

[![Rails](https://img.shields.io/badge/Rails-6.1-CC0000.svg)](#)
[![Angular](https://img.shields.io/badge/Angular-18-DD0031.svg)](#)
[![Redis](https://img.shields.io/badge/Redis-Upstash-DC382D.svg)](#)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED.svg)](#)
[![Vercel](https://img.shields.io/badge/Vercel-ready-000000.svg)](#)

<a href="https://github.com/gowthamand/attendance-app"><b>GitHub Repository</b></a>

## Key Features

- Register-free seeded login with demo users
- Login / Logout with signed bearer token sessions
- Redis-backed active session storage and logout revocation
- Dashboard with summary cards and breadcrumbs
- Employees CRUD
- Attendance entry and attendance records view
- Daily attendance summary
- Leave request creation and list view
- Users, Roles, and Permissions administration
- Role-based route protection for admin pages
- Data stored in **Redis** (Upstash), no SQLite or MySQL needed
- Angular Material UI
- Docker backend setup
- Vercel frontend deployment setup

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 18, Angular Material |
| Backend | Ruby on Rails 6.1 API |
| Language | Ruby 2.6.10, TypeScript |
| Database | Redis ([Upstash](https://upstash.com)) via REST API |
| Authentication | Signed Rails bearer tokens with Redis session revocation |
| Local runtime | Docker Compose for Rails backend, npm for Angular frontend |
| Deployment | Vercel config for frontend |

## Data Model (Redis)

Application data is stored in Redis as one JSON document, with separate Redis keys for active API sessions.

| Key | Type | Description |
|---|---|---|
| `attendance:data:v1` | string JSON | Stores users, roles, permissions, employees, attendance records, leave requests, and id counters |
| `attendance:session:{sha256(token)}` | string with TTL | Active API session lookup for logout revocation |

Inside `attendance:data:v1`:

| Collection | Description |
|---|---|
| `users` | Application users with password digests, role id, and active status |
| `roles` | Role records with permission ids |
| `permissions` | Permission records for resources and actions |
| `employees` | Employee master data |
| `attendance_records` | Daily employee attendance records |
| `leave_requests` | Leave requests created by logged-in users |
| `meta` | Next id counters for each collection |

## Configuration

Settings come from environment variables. Never commit real Redis credentials.

| Variable | Required | Default |
|---|---|---|
| `UPSTASH_REDIS_REST_URL` | yes | none |
| `UPSTASH_REDIS_REST_TOKEN` | yes | none |
| `FRONTEND_ORIGIN` | no | `http://localhost:4200` |
| `RAILS_ENV` | no | `development` |

Frontend production API URL is configured in:

```bash
frontend/src/environments/environment.prod.ts
```

Update `apiBaseUrl` before deploying the Angular app.

## Run Locally (Docker + Angular)

```bash
git clone git@github.com:gowthamand/attendance-app.git
cd attendance-app

cp .env.example .env        # then set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
docker compose up --build
```

The Rails API runs on:

```bash
http://localhost:3000/api/v1
```

Start the Angular UI:

```bash
cd frontend
npm install
npm start
```

Open:

```bash
http://localhost:4200
```

Demo login:

```bash
admin@example.com / password123
```

Optional: re-initialize Redis seed data:

```bash
docker compose exec backend bundle exec rails runner "RedisDataStore.bootstrap!"
```

## Render Backend Deployment

The repository includes `render.yaml` for deploying the Rails API as a Docker web service on Render.

Render setup:

1. Create a new Render Blueprint from this repository.
2. Set these environment variables on the `attendance-api` service:

| Variable | Value |
|---|---|
| `RAILS_ENV` | `production` |
| `FRONTEND_ORIGIN` | `https://attendance-app-alpha-smoky.vercel.app` |
| `UPSTASH_REDIS_REST_URL` | your Upstash REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | your Upstash REST token |

After Render deploys, your backend API base URL will be:

```bash
https://<render-service-name>.onrender.com/api/v1
```

## Vercel Frontend Deployment

The repository includes `vercel.json` for deploying the Angular frontend and proxying `/api/v1/*` requests to the Rails backend.

Vercel settings:

| Setting | Value |
|---|---|
| Build command | `cd frontend && npm install && npm run build` |
| Output directory | `frontend/dist/attendance-ui/browser` |
| SPA routing | Rewrites all app paths to `index.html` |
| API proxy | Rewrites `/api/v1/*` to `api/proxy.js` |

Set this Vercel environment variable after the Render backend is deployed:

| Variable | Value |
|---|---|
| `RAILS_API_BASE_URL` | `https://<render-service-name>.onrender.com/api/v1` |

Do not include `RAILS_API_BASE_URL=` inside the value.

## API Endpoints

Every endpoint except login requires:

```bash
Authorization: Bearer <token>
```

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/login` | Login and receive token |
| `GET` | `/api/v1/session` | Current logged-in user |
| `DELETE` | `/api/v1/session` | Logout and revoke Redis session |
| `GET` | `/api/v1/employees` | List employees |
| `POST` | `/api/v1/employees` | Create employee |
| `GET` | `/api/v1/attendance_records` | List attendance records |
| `POST` | `/api/v1/attendance_records` | Create attendance record |
| `GET` | `/api/v1/attendance_records/summary` | Daily attendance summary |
| `GET` | `/api/v1/leave_requests` | List leave requests |
| `POST` | `/api/v1/leave_requests` | Create leave request |
| `GET` | `/api/v1/users` | List users |
| `POST` | `/api/v1/users` | Create user |
| `GET` | `/api/v1/roles` | List roles |
| `POST` | `/api/v1/roles` | Create role |
| `GET` | `/api/v1/permissions` | List permissions |
| `POST` | `/api/v1/permissions` | Create permission |

## Project Structure

```text
backend/app/services/upstash_redis.rb       Upstash Redis REST client
backend/app/services/redis_data_store.rb    Redis persistence, seed data, validation
backend/app/controllers/api/v1/             Rails API controllers
backend/bin/docker-entrypoint               Docker startup and Redis bootstrap
frontend/src/app/                           Angular application modules and routes
frontend/src/environments/                  Local and production API configuration
frontend/src/app/shared/crud-page.css       Shared page styling
vercel.json                                 Vercel frontend deployment config
docker-compose.yml                          Local backend Docker setup
```

## Screenshots

Add screenshots under `screenshots/` after deployment.

## Star and Fork

If this project helps you, give it a star and fork it.

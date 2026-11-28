# Attendance Tracking Application

Rails API backend with Redis persistence and an Angular Material UI for managing employees and daily attendance records.

## Project structure

- `backend` - Ruby on Rails API using Upstash Redis for persistence
- `frontend` - Angular standalone application

## Prerequisites

- Ruby 2.6.10
- Bundler
- Node.js and npm

## Backend setup (Docker)

Create `.env` from `.env.example` and set the Upstash Redis values before starting Docker.

```bash
docker compose up -d --build
docker compose logs -f backend
```

The container initializes Redis seed data on startup, then serves the API on port `3000`. The `backend` directory is mounted into the container, so code changes are picked up without rebuilding.

On networks that intercept HTTPS, put the corporate root CA (PEM, `.crt` extension) in `backend/certs/` before building. Example on macOS:

```bash
security find-certificate -c "<Root CA name>" -p /Library/Keychains/System.keychain > backend/certs/corporate-root-ca.crt
```

Stop with `docker compose down`.

## Backend setup (local Ruby)

```bash
cd backend
bundle install
UPSTASH_REDIS_REST_URL=your-upstash-rest-url UPSTASH_REDIS_REST_TOKEN=your-upstash-rest-token bundle exec rails runner "RedisDataStore.bootstrap!"
UPSTASH_REDIS_REST_URL=your-upstash-rest-url UPSTASH_REDIS_REST_TOKEN=your-upstash-rest-token bundle exec rails server -p 3000
```

API base URL: `http://localhost:3000/api/v1`

Every endpoint except `POST /api/v1/login` requires an `Authorization: Bearer <token>` header. Tokens are signed by Rails and expire after 12 hours.

## Redis session storage

The backend uses Upstash Redis for application data and active API sessions. Set these environment variables before starting the backend:

```bash
UPSTASH_REDIS_REST_URL=your-upstash-rest-url
UPSTASH_REDIS_REST_TOKEN=your-upstash-rest-token
```

The Redis variables are required because employees, attendance records, users, roles, permissions, leave requests, and active sessions are stored in Redis.

Endpoints:

- `POST /api/v1/login` - returns `{ token, expires_at, user }`
- `GET /api/v1/session` - returns the user for the current token
- `GET /api/v1/employees`
- `POST /api/v1/employees`
- `GET /api/v1/users`
- `POST /api/v1/users`
- `GET /api/v1/roles`
- `POST /api/v1/roles`
- `GET /api/v1/permissions`
- `POST /api/v1/permissions`
- `GET /api/v1/leave_requests`
- `POST /api/v1/leave_requests`
- `GET /api/v1/attendance_records?work_date=YYYY-MM-DD`
- `POST /api/v1/attendance_records`
- `GET /api/v1/attendance_records/summary?work_date=YYYY-MM-DD`

## Frontend setup

```bash
cd frontend
npm install
npm start
```

Angular UI URL: `http://localhost:4200`

## Vercel frontend deployment

The repository includes `vercel.json` for deploying the Angular frontend from the `frontend` folder. Before deploying, update `frontend/src/environments/environment.prod.ts` so `apiBaseUrl` points to your deployed Rails API URL.

Vercel settings:

- Build command: `cd frontend && npm install && npm run build`
- Output directory: `frontend/dist/attendance-ui/browser`
- SPA routes are rewritten to `index.html`

Demo login: `admin@example.com` / `password123`

Only users with the `Admin` role can create, update, and delete users, roles, and permissions. Each dashboard function is loaded through its own protected Angular child route under `/dashboard`.

## Usage

1. Start the Rails API on port `3000`.
2. Start Angular on port `4200`.
3. Use the sidebar routes for Dashboard, Attendance, Attendance Records, Leave Requests, Employees, Users, Roles, and Permissions.
4. Add employees from the Employees administration route.
5. Submit leave requests from the sidebar menu.
6. Select a work date and add attendance records from the Attendance workspace route.
7. View daily summary cards, leave requests, permissions, users, roles, and attendance records from their separate routes.

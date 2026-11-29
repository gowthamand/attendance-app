# Attendance App - Angular

[![Angular](https://img.shields.io/badge/Angular-18-DD0031.svg)](#)
[![Vercel](https://img.shields.io/badge/Vercel-ready-000000.svg)](#)

<a href="https://github.com/gowthamand/attendance-app"><b>GitHub Repository</b></a>

## Key Features

- Seeded demo login without a server
- Browser-local session handling
- Dashboard with summary cards and breadcrumbs
- Employees CRUD
- Attendance entry and attendance records view
- Daily attendance summary
- Leave request creation and list view
- Users, Roles, and Permissions administration
- Role-based route protection for admin pages
- Data stored in browser `localStorage`
- Angular Material UI
- Vercel frontend deployment setup

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 18, Angular Material |
| Language | TypeScript |
| Storage | Browser `localStorage` |
| Deployment | Vercel config for frontend |

## Local Data

The app seeds demo data in the browser the first time it runs. Data is stored under:

```bash
attendance.local-data.v1
```

Session data is stored under:

```bash
attendance.session
```

Clear site data in the browser to reset the demo dataset.

## Run Locally

```bash
git clone git@github.com:gowthamand/attendance-app.git
cd attendance-app
npm install
npm start
```

Open:

```bash
http://localhost:4200
```

Demo logins:

```bash
admin@example.com / password123
employee@example.com / password123
```

## Vercel Frontend Deployment

The repository includes `vercel.json` for deploying the Angular frontend.

| Setting | Value |
|---|---|
| Install command | `npm ci --registry=https://registry.npmjs.org/ --prefer-online --no-audit --no-fund` |
| Build command | `npm run build` |
| Output directory | `dist/attendance-ui/browser` |
| SPA routing | Rewrites all app paths to `index.html` |

## Project Structure

```text
src/app/                                    Angular application modules and routes
src/app/attendance-data.service.ts          Browser-local data service
src/environments/                           Angular environment configuration
src/app/shared/crud-page.css                Shared page styling
vercel.json                                 Vercel frontend deployment config
```

## Screenshots

### Login

![Login screen](screenshots/login.png)

### Dashboard Summary

![Dashboard summary](screenshots/dashboard-summary.png)

### Employees

![Employees list](screenshots/employees.png)

## Star and Fork

If this project helps you, give it a star and fork it.

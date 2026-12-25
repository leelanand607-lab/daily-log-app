# DAYLOG — Minimalist Daily Logger & Planner

A production-ready monorepo for a stark, minimalist daily logging and planning application designed on a strict **70% Black / 20% White / 10% Red** palette.

```
.
├── backend/    # Java 21 + Spring Boot 4.2.1 REST API (Maven)
└── frontend/   # React 19 + TypeScript + Vite + Tailwind CSS
```

## Features

- **7 Built-in Daily Anchors** automatically seeded on signup: `Wakeup (TIME)`, `Workout (DURATION)`, `Breakfast (TEXT)`, `Lunch (TEXT)`, `Snacks (TEXT)`, `Dinner (TEXT)`, and `Sleep Time (TIME)`.
- **Stateless Auth**: Email/password (BCrypt + HS256 JWT) and Google Sign-In (`GoogleIdTokenVerifier`).
- **Auto-Populated Planner**: Opening any date seeds that day's plan with all `is_default = true` log types and flags unlogged items in red (`NOT DONE`).
- **Editable Precision Timing**: Logging pre-fills the exact current local time and stays editable on create or update.
- **Dynamic Data Types**: Assign `BOOLEAN`, `TEXT`, `NUMBER`, `DURATION`, or `TIME` inline from the Planner.
- **Dashboard Analytics**: KPI strip, 7-day logged vs. not-done bar chart, monochrome + red category pie chart, and inline-editable recent log history.

---

## Local Development

### 1. Backend (`/backend`)

The default `dev` profile runs against an in-memory H2 database in PostgreSQL compatibility mode (`jdbc:h2:mem:dailylog;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE`) — zero external database setup required.

```bash
cd backend
mvn spring-boot:run
```

Run tests:

```bash
cd backend
mvn test
```

The API runs on `http://localhost:8080`. Health check: `GET http://localhost:8080/api/health`.

#### Pre-seeded Dummy Users (`dev` profile only)

On startup, `DevDataSeeder` automatically creates 3 dummy accounts (password for all three: `password123`):

| Name | Email | Sample Data |
| --- | --- | --- |
| Alex Mercer | `alex@daylog.dev` | 7 days of logs + custom `Reading (DURATION)` |
| Priya Nair | `priya@daylog.dev` | 5 days of logs + custom default `Water Intake (NUMBER)` |
| Jordan Lee | `jordan@daylog.dev` | Today's 7 anchors with `Wakeup` logged |

### 2. Frontend (`/frontend`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The app runs on `http://localhost:5173`.

Build for production:

```bash
cd frontend
npm run build
```

---

## Environment Variables

### Backend (`prod` profile — Supabase PostgreSQL)

Set `SPRING_PROFILES_ACTIVE=prod` along with:

| Variable | Description |
| --- | --- |
| `DB_URL` | PostgreSQL JDBC URL (e.g. `jdbc:postgresql://<host>:5432/postgres?sslmode=require`) |
| `DB_USER` | Database username |
| `DB_PASS` | Database password |
| `JWT_SECRET` | HS256 signing secret (minimum 32 bytes) |
| `GOOGLE_CLIENT_ID` | Google OAuth Web Client ID (optional; required for Google Sign-In) |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed origins (e.g. `https://your-app.vercel.app`) |

A reference PostgreSQL DDL script is available at `backend/src/main/resources/schema-reference.sql`.

### Frontend (`/frontend/.env`)

| Variable | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Backend API base URL (default: `http://localhost:8080`) |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Web Client ID (optional in local dev) |

---

## Deployment

- **Backend (Docker)**: Multi-stage `backend/Dockerfile` builds the Spring Boot JAR and runs with `eclipse-temurin:21-jre-alpine` and `SPRING_PROFILES_ACTIVE=prod`.
- **Frontend (Vercel)**: `frontend/vercel.json` configures SPA fallback routing to `/index.html`.

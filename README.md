# Hanare MVP scaffold

Backend: Java 17, Spring Boot 3, JPA, Flyway, PostgreSQL 16. Frontend: Angular 22, NG-ZORRO, TypeScript, Playwright.

## Local setup

1. Use Java 17, install Docker and Node.js. Pull the PostgreSQL image and install dependencies once while online, then run `docker compose up -d`.
2. Set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` from `.env.example` in your shell.
3. Run `cd backend && ./mvnw test` to verify Flyway migrations and seed data, then `./mvnw spring-boot:run`.
4. Run `cd frontend && npm install && npx playwright install chromium` once while online. Then `npm run build && npm test && npx playwright test`.

The Playwright test starts Angular CLI on port 4200 automatically and writes Desktop and Mobile screenshots to `.scratch/screenshots/`. Set `PLAYWRIGHT_ROUTES` to a comma-separated route list. The scaffold has `/dashboard`, `/my-tasks`, `/support-workspace`, `/contributions`, and `/members` navigation. UI work must follow `docs/UI_GUIDELINES.md` and both HTML references in `docs/ui-reference/`.

To reset only the local test database, run `docker compose down -v` then `docker compose up -d`. This deletes the local Docker volume and should never be used against Supabase. Flyway reapplies the migrations when the backend starts. Offline runs require the PostgreSQL image, Maven distribution/dependencies, npm packages, Playwright browser, and MCP package to be cached first.

## Supabase

Set the same three DB environment variables with your Supabase PostgreSQL credentials. Use a JDBC URL ending in `?sslmode=require`; for the Transaction Pooler on port 6543, add `&prepareThreshold=0`. Flyway runs the same schema and seed migrations. Keep these values out of Git.

## Requirements and review

The three original Markdown specifications are in `docs/requirements/`. See `REPORT.md` for provisional decisions and remaining implementation work. Gemini CLI reads `.gemini/settings.json`; run `/mcp` from the repository root when Gemini CLI is installed.
# ITSS2_MVP_2

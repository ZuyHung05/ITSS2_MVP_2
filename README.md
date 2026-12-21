# Hanare MVP scaffold

Backend: Java 17, Spring Boot 3, JPA, Flyway, PostgreSQL 16. Frontend: Angular 22, NG-ZORRO, TypeScript, Playwright.

## Chạy trên máy cá nhân

Yêu cầu: Java 17, Docker với Docker Compose, và Node.js tương thích Angular CLI (`^22.22.3`, `^24.15.0` hoặc `>=26`). Chạy các lệnh dưới đây tại thư mục gốc của dự án. Không cần thông tin đăng nhập Supabase hay Slack.

1. Khởi động PostgreSQL cục bộ và đợi trạng thái `healthy`:

   ```sh
   docker compose up -d
   docker compose ps
   ```

2. Mở terminal thứ nhất, chạy backend ở profile `dev` (profile này dùng PostgreSQL trong Docker và khóa JWT tạm cho máy local):

   ```sh
   cd backend
   SPRING_PROFILES_ACTIVE=dev DEMO_ENABLED=true ./mvnw spring-boot:run
   ```

   Đợi thông báo ứng dụng khởi động, sau đó kiểm tra `http://127.0.0.1:8080/api/health`. Nếu cổng 5432 đang do PostgreSQL khác sử dụng, đổi ánh xạ cổng trong Docker Compose và đặt `DB_URL` tương ứng. Profile `dev` mặc định dùng `hanare` / `hanare_local` theo Docker Compose; nếu đã đặt `DB_URL`, `DB_USERNAME` hoặc `DB_PASSWORD` trong shell, chúng sẽ được ưu tiên.

3. Để có năm người trong bản mẫu, mở terminal khác tại thư mục gốc và chạy seed **sau khi backend đã khởi động**:

   ```sh
   docker compose exec -T postgres psql -U hanare -d hanare -v ON_ERROR_STOP=1 < scripts/supabase_demo_week6_seed.sql
   ```

   Lệnh này chỉ dành cho PostgreSQL của Docker Compose và sẽ đặt lại nhóm Demo trong database đó. Không dùng database thật cho các lệnh phát triển.

4. Mở terminal thứ hai cho giao diện:

   ```sh
   cd frontend
   npm ci
   npm start
   ```

   Mở `http://localhost:4200`. `npm start` tự tạo `public/api-config.js` trỏ tới `http://127.0.0.1:8080`, trừ khi đặt `API_BASE_URL` khác trước khi chạy. Nếu chưa thấy năm người, kiểm tra backend, seed và `DEMO_ENABLED=true`.

Kiểm thử: `cd backend && ./mvnw test`; `cd frontend && npm run build && npm test`. Để chạy Playwright, cài Chromium bằng `npx playwright install chromium` rồi chạy `npx playwright test` với PostgreSQL cục bộ riêng. Một số bài cũ thay đổi dữ liệu fixture cần môi trường riêng như mô tả trong `docs/DEMO_TUAN_6.md`.

The Playwright test starts Angular CLI on port 4200 automatically and writes Desktop and Mobile screenshots to `.scratch/screenshots/`. Set `PLAYWRIGHT_ROUTES` to a comma-separated route list. The scaffold has `/dashboard`, `/my-tasks`, `/support-workspace`, `/contributions`, and `/members` navigation. UI work must follow `docs/UI_GUIDELINES.md` and both HTML references in `docs/ui-reference/`.

To reset only the local test database, run `docker compose down -v` then `docker compose up -d`. This deletes the local Docker volume and should never be used against Supabase. Flyway reapplies the migrations when the backend starts. Offline runs require the PostgreSQL image, Maven distribution/dependencies, npm packages, Playwright browser, and MCP package to be cached first.

## Supabase

Set the same three DB environment variables with your Supabase PostgreSQL credentials. Use a JDBC URL ending in `?sslmode=require`; for the Transaction Pooler on port 6543, add `&prepareThreshold=0`. Flyway runs the same schema and seed migrations. Keep these values out of Git.

## Requirements and review

The three original Markdown specifications are in `docs/requirements/`. See `REPORT.md` for provisional decisions and remaining implementation work. Gemini CLI reads `.gemini/settings.json`; run `/mcp` from the repository root when Gemini CLI is installed.
# ITSS2_MVP_2

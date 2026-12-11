# Hanare agent rules

- Stack: Java 17, Spring Boot 3, JPA, Flyway, PostgreSQL; Angular, NG-ZORRO, TypeScript.
- Frontend implementation and review must strictly follow `docs/UI_GUIDELINES.md` and the information density, spacing, task rows, navigation, and drawer behavior in both `docs/ui-reference/team-dashboard-tl.html` and `docs/ui-reference/my-tasks-drawer.html`.
- Backend verification: `cd backend && ./mvnw test`.
- Frontend build and unit tests: `cd frontend && npm run build && npm test`.
- E2E and UI screenshots: `cd frontend && npx playwright test`.
- Use Flyway migrations for schema and seed data. Keep Hibernate `ddl-auto: validate`; never use `update`.
- When specs omit a detail, choose the simplest MVP option and record the decision in `REPORT.md`.
- Do not change core business rules. Solution 2 must not deduct old points. A Workspace must have a TL.
- Work against local PostgreSQL for development and tests. Use environment variables for the database connection; do not commit credentials.

## Quyết định kỹ thuật đã chốt (Phase 1 - Workspace & Auth)
- **Authentication:** Dùng JWT tự quản lý tại Spring Boot Backend (Spring Security + BCrypt + bảng `users` trong PostgreSQL). Không phụ thuộc Supabase Auth để chạy test local 100% offline.
- **Email mời thành viên (Invitation):** Lưu bản ghi lời mời kèm `token` một lần dùng (có hạn) vào DB. Ở môi trường local/dev, **không gửi SMTP thật** — in thẳng đường dẫn chấp nhận (`/invitations/accept?token=...`) ra log console và trả kèm field `inviteLink` trong response API (chỉ bật ở profile `dev`/`test`) để FE và Playwright test tự động.
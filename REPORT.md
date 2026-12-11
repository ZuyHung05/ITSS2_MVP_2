# Phase 1 — Workspace & Auth

## Kết quả và quyết định MVP

- Hoàn thành 5 ticket theo DAG `01 → 02 → 03 → 04 → 05`. V1/V2 giữ nguyên. V3 đổi `app_user` thành `users`; mọi truy vấn Java và `MigrationSmokeTest` dùng `users`. V4 bổ sung `responded_at` và index lời mời. Hibernate vẫn `ddl-auto: validate`.
- Authentication dùng JWT Spring Security, mật khẩu BCrypt. JWT có hiệu lực 60 phút, không có refresh token ở Phase 1. `JWT_SECRET` bắt buộc dài ít nhất 32 byte ngoài `dev`/`test`; hai profile local tạo khóa ngẫu nhiên khi khởi động. DB dùng `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`; các giá trị mặc định trong `application.yml` chỉ phục vụ PostgreSQL local của repo.
- `R__phase1_test_fixture.sql` chạy ở cả `dev` và `test`. V2 đã có Workspace Hanare Demo với 1 TL + 5 Member, Workspace thứ hai, và lời mời PENDING/ACCEPTED/DECLINED/EXPIRED. Repeatable fixture bổ sung REVOKED và token mẫu có hash SHA-256 để kiểm thử preview/410. Không lưu token plaintext trong DB.
- Khi ứng dụng khởi động ở `dev`/`test`, `DevSeedPasswords` gán BCrypt hash cho sáu user V2 từ `DEV_SEED_PASSWORD`, mặc định **`Hanare@123` chỉ cho local dev/test**. Hash được tạo lúc chạy, không commit vào Git. `APP_BASE_URL` mặc định `http://127.0.0.1:4200` để tạo link mời.
- Workspace dùng bảng và trigger V1: INSERT Workspace tạo LEAD trong cùng transaction. LEAD mới được quản lý lời mời; Member chỉ xem danh sách thành viên. Link mời chỉ được log và trả trong response ở `dev`/`test`. Profile khác trả `503 MAIL_NOT_CONFIGURED` trước khi tạo lời mời vì adapter SMTP chưa được cấu hình.
- Token mời có hạn 7 ngày, dùng một lần. Accept/decline khóa hàng bằng `FOR UPDATE`; hai yêu cầu accept đồng thời chỉ một yêu cầu thành công. Resend/hủy làm token cũ vô hiệu. UI giữ đường dẫn mời qua login/register và báo khi tài khoản đang đăng nhập sai email.
- Các màn Phase 1 dùng NG-ZORRO, layout và màu theo `docs/UI_GUIDELINES.md` và hai HTML tham chiếu. Sidebar giữ 5 mục. Modal tạo Workspace rộng 640px desktop. Mobile 390px không tràn ngang. Các màn task ngoài phạm vi Phase 1 chỉ giữ placeholder điều hướng.
- Lệnh reset `backend/scripts/reset-test-db.sh` chỉ chấp nhận DB PostgreSQL local có tên kết thúc `_test`; không chạy trên DB dev hoặc production. PostgreSQL local và Supabase trực tiếp dùng cùng migration; đổi các biến DB tương ứng. `.env.example` chỉ chứa placeholder cho mật khẩu/secret.

## Tài khoản mẫu local

| Vai trò | Email | Mật khẩu dev/test |
|---|---|---|
| TL | `tl@hanare.local` | `Hanare@123` |
| Member | `member1@hanare.local` … `member5@hanare.local` | `Hanare@123` |

Có thể đổi toàn bộ mật khẩu mẫu bằng `DEV_SEED_PASSWORD`. Tài khoản `pending@example.test` được Playwright đăng ký để chụp preview hợp lệ; token fixture là `phase1-pending-test-token`. Token hết hạn mẫu là `phase1-expired-test-token`.

## Kiểm chứng

- `cd backend && MAVEN_USER_HOME=.m2 ./mvnw -Dmaven.repo.local=.m2 test`: 5 test đạt với PostgreSQL local, gồm migration/fixture, hash seed và accept membership.
- `cd frontend && npm run build && npm test`: build đạt, 2 unit test đạt.
- `cd frontend && npx playwright test`: 8 test đạt ở desktop/mobile. `webServer` tự bật backend profile `dev` và Angular, rồi tự tắt. Test bao gồm đăng ký/đăng nhập, tạo Workspace, phân quyền, invite/resend/revoke, accept/decline, 410 và hai accept đồng thời.
- Ảnh thật trong `.scratch/screenshots/desktop/` và `.scratch/screenshots/mobile/`, tương ứng 1440×900 và 390×844. Mỗi thư mục có: `login.png`, `register.png`, `workspaces.png`, `workspace-create-modal.png`, `members-lead.png`, `members-member.png`, `invitation-valid.png`, `invitation-expired-410.png` (tổng 16 ảnh).

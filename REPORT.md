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

## Phase 2 — Quyết định thiết kế

Đã rà soát và cập nhật `.scratch/PHASE2_SPEC.md` và 8 ticket `.scratch/issues-phase2/`. Phần này ghi quyết định MVP theo AGENTS.md; tiến độ triển khai và kiểm chứng hiện tại nằm trong `REPORT_PHASE2.md`.

- Migration mới phân theo lát cắt V5 trở đi, không sửa V1–V4. `current_deadline_at` là hạn hiệu lực duy nhất; `deadline_at` giữ hạn gốc sau duyệt đầu, lịch sử deadline và snapshot đầy đủ bảo toàn dữ liệu kỳ trước. Không thêm hạn follow-up thứ ba.
- Snapshot plan/submission/report, idempotency lưu DB, Workspace lock và Clock phía server xử lý retry/biên kỳ; báo cáo cùng ID được sửa trước close, khóa sau close. Nộp khi hạn vẫn ở kỳ đã đóng cần TL chốt hạn xử lý tiếp; không tự đổi hạn. Lịch MVP chỉ cấu hình lần đầu; đổi lịch là mở rộng sau.
- Evidence MVP là HTTPS link, không upload file. Drawer Member SUBMITTED/DONE loại form/nút sửa khỏi DOM; TL có form review riêng cho task người khác SUBMITTED thuộc kỳ đã đóng. DONE hiển thị điểm thực tế trong ledger, không suy từ points_percent.
- Chọn Slack cho reminder chung qua cấu hình theo Workspace; dev/test dùng fake adapter. In-app là nguồn truy vết; summary/help riêng chỉ inbox TL. Outbox không cam kết exactly-once bên ngoài khi timeout không xác định; trạng thái UNKNOWN cần xử lý riêng.
- Backend hiện chưa có service nghiệm thu: Phase 2 phải xây mới; acceptance của Helper hợp lệ ghi +P_t duy nhất trong cùng transaction, không trừ điểm cũ. Có điểm vào TL đăng support OPEN với mô tả công khai riêng; offer/bàn giao thuộc Solution 2.
- Người dùng đã chốt **1B/2A/3 đồng ý/4A**: TL không nhận task trong MVP; KPI toàn Workspace DONE/approved với trọng số bằng nhau; risk đỏ ≥3 quá hạn, vàng 1–2 hoặc cần sửa/help, xanh không có dấu hiệu, trung tính thiếu dữ liệu. Thiếu báo cáo chỉ badge riêng, không đổi màu. Không còn gate reviewer độc lập/KPI/risk. Vai trò xét theo Workspace; dữ liệu TL task legacy giữ nguyên và chỉ đọc.
- V2 có checkpoint cách 14 ngày và submission gắn kỳ cũ không khớp thời gian; giữ nguyên legacy, không giả snapshot lịch sử từ task hiện tại. Dùng fixture Phase 2 riêng cho test thời gian chuẩn.

- Phạm vi 4A đã chốt: Phase 2 đăng support OPEN từ Dashboard và dùng chung My Tasks/checkpoint/nghiệm thu cho Helper đã bàn giao. Đề nghị nhận, chọn Helper, bàn giao và màn My Contributions ở phase sau; không tự mở rộng thành toàn Solution 2. Ledger tối thiểu khi nghiệm thu Helper giữ nguyên bất biến +P_t, không trừ điểm cũ. TL vẫn nhận nhắc checkpoint/tổng hợp nhưng không cần gửi báo cáo cá nhân.

## Phase 2 — Tiến độ kiểm chứng

Chi tiết triển khai, giới hạn còn lại và kết quả test ở `REPORT_PHASE2.md`. Ảnh desktop 1440×900 và mobile 390×844 nằm trong `.scratch/screenshots-phase2/desktop/` và `.scratch/screenshots-phase2/mobile/`: `my-tasks.png`, `drawer-qua-han.png`, `drawer-can-sua.png`, `drawer-submitted.png`, `drawer-done.png`, `bao-cao-checkpoint.png`, `team-dashboard-tl.png`, `team-dashboard-member.png`, `team-dashboard-kpi-50.png`, `duyet-ke-hoach.png`, `nghiem-thu.png`, `lich-checkpoint.png`, `my-tasks-empty.png`, `my-tasks-error.png` (28 ảnh). Ảnh Drawer được chụp sau khi panel vào đúng viewport. Flyway V5–V12 giữ nguyên V1–V4; đã kiểm tra nâng DB tạm từ V4 lên V12. Backend 55/55 test, frontend build và 10/10 unit test, Playwright mặc định 28/28 bài, mutation E2E trên DB PostgreSQL tạm 7/7 bài desktop và 7/7 bài mobile. Cả tám ticket đã được đánh dấu đủ 86/86 acceptance criteria chức năng/test. HTTP contract §9.3 đã chuẩn hóa; service và worker Phase 2 dùng JPA repository, gồm native query cho snapshot/phân kỳ; một số response vẫn dựng Map trước khi trả JSON.

## Phase 3 — Đặc tả và quyết định kỹ thuật

- Đã đối chiếu yêu cầu Solution 2, UI guidelines/hai mẫu HTML, schema V1–V12, seed/fixture và code/test Phase 1/2. Thiết kế ở `.scratch/PHASE3_SPEC.md`; 7 ticket dọc DB + BE + FE + Test ở `.scratch/issues-phase3/`, DAG `01 → 02 → 03 → 04 → 05 → 06 → 07`.
- Tái sử dụng support_post/offer/handoff/point_ledger V1, seed S2 V2, publish và review/ledger nguyên tử Phase 2. Không sửa migration V1–V12 hoặc fixture cũ; schema và fixture bổ sung dùng Flyway version nối tiếp, fixture mới chỉ dev/test. Giữ Hibernate validate/PostgreSQL local qua env.
- “Đánh giá hỗ trợ” dùng review đầu ra Solution 1; không thêm rating, bảng xếp hạng, màn Helper hay review S2 riêng. Scope/offer/consent có version và audit; bàn giao đổi current assignee của cùng task, không đổi điểm xác nhận. Bàn giao lại dùng vòng mới, bảo toàn lịch sử và không sửa snapshot checkpoint đã đóng.
- MVP chỉ chuyển khi người đang phụ trách đã xác nhận đúng phương án; không suy ra đồng thuận từ Help hoặc mất liên lạc. Ngoại lệ chuyển khi không phản hồi vẫn chờ PO (G2). Deadline phải thuộc lịch checkpoint hợp lệ; schema chưa có hạn cuối dự án nên không tự đặt (G3).
- Công thức P_t và khởi tạo quỹ thật vẫn chờ PO (G1), không tự áp trọng số 1/2/3. Luồng S2 dùng P_t dương đã xác lập, tổng quỹ ≤100; task mới hiện mặc định 0 cần hiển thị chưa xác lập quỹ, chưa thể bàn giao có điểm. Không phân bổ lại seed hoặc cấp thêm 100% mỗi checkpoint.
- My Contributions lấy điểm xác nhận từ ledger thực tế (hiện code chỉ ghi cho Helper), không tự gán điểm ordinary DONE. Phần 100/N dùng snapshot phân công gốc có nguồn; legacy thiếu dữ liệu hiện UNKNOWN, không đếm membership hiện tại để giả lịch sử. Fixture mới có N=5 rõ ràng. Mở rộng allocator/điểm ordinary cần quyết định riêng, không âm thầm thay rule Phase 2.
- UI giữ canvas #f5f7fa, card #ffffff, border #e8e8e8, primary #108ee9, badge pastel, density/drawer hai mẫu chuẩn và modal CDK global đã fix Phase 2. Kiểm chứng triển khai và ảnh thật được cập nhật trong `REPORT_PHASE3.md`.

## Phase 3 — cập nhật triển khai

Chi tiết triển khai, kiểm thử, ảnh thật và các gate G1/G2/G3 tại `REPORT_PHASE3.md`.
## Backend MVC refactor (2026-12-12)

- Tách các route Phase 1 thành AuthController, WorkspaceController, InvitationController; nghiệp vụ và transaction chuyển sang service/ApiService.
- Tách nghiệp vụ Phase 3 sang service/SupportWorkspaceService; HTTP route nằm ở SupportWorkspaceController và ContributionController.
- Đưa handler lỗi HTTP vào exception/GlobalExceptionHandler, giữ nguyên hình dạng JSON lỗi.
- Hoàn tất chuyển toàn bộ mã ngoài HanareApplication vào các package controller, service, repository, entity, dto/request, dto/response, security, config và exception. Xóa hai facade ApiController và Phase3Controller; cập nhật test sang class mới.
- Tách 29 record lồng thành DTO độc lập. Các HTTP endpoint trả ResponseEntity với status và body cũ; các phương thức Java được test gọi trực tiếp vẫn ủy quyền vào service.
- Đưa câu lệnh SQL vào repository dưới dạng catalog theo nghiệp vụ; service gọi repository để thực thi truy vấn. ApiService dùng ApiJdbcRepository thay cho JdbcTemplate trực tiếp.

## Frontend feature refactor (2026-12-12)

- Chuyển mã Angular vào core, shared và các feature auth, workspaces, members, invitations, dashboard, tasks, support, contributions. Tách task drawer và các dialog khỏi trang danh sách; tách trang support và contributions.
- Quyết định MVP: giữ cơ chế điều hướng bằng History API đang dùng và đặt bảng đường dẫn theo feature trong core/navigation. Chuyển sang Angular Router sẽ thay đổi vòng đời component và hành vi URL hiện đã được Playwright kiểm chứng.
- Giữ nguyên nội dung stylesheet và global CDK overlay/modal; các component con dùng cùng stylesheet tương ứng. API client và session/guard được tách theo domain.

## Vercel frontend deploy (2026-12-12)

- Angular SPA dùng rewrite về `/index.html` trên Vercel; output là `dist/hanare/browser`.
- API origin được build vào `public/api-config.js` từ `API_BASE_URL` (chỉ origin, không có `/api`). Local mặc định `http://127.0.0.1:8080`; theo yêu cầu deploy frontend trước, Vercel tạm dùng placeholder `https://backend.example.com` nếu chưa cấu hình biến. API sẽ chưa hoạt động cho tới khi có URL backend HTTPS thật và deploy lại frontend.
- Domain frontend Vercel đã được thêm vào CORS trong bước chuẩn bị backend Render bên dưới.

## Render backend preparation (2026-12-12)

- Docker multi-stage dùng Eclipse Temurin Java 17; Maven Wrapper tạo Spring Boot jar, runtime chỉ dùng JRE 17.
- Render cấp `PORT`; mặc định local là 8080. CORS cho phép sẵn frontend `https://hanare-frontend.vercel.app`, hai origin Angular local và các origin bổ sung phân tách bằng dấu phẩy từ `CORS_ALLOWED_ORIGINS`.
- Giữ `ddl-auto: validate` và Flyway; Render cần `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` phù hợp môi trường production.
- `cd backend && MAVEN_USER_HOME=.m2 ./mvnw -Dmaven.repo.local=.m2 package -DskipTests`: BUILD SUCCESS, tạo `target/backend-0.0.1-SNAPSHOT.jar`.

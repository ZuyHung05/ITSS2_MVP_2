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

## Production frontend API connection (2026-12-12)

- Backend Render: `https://itss2-mvp-2.onrender.com`; `/api/health` trả HTTP 200.
- Đã đặt Vercel Production `API_BASE_URL` tới origin trên và chạy `vercel --prod --yes`; deployment READY tại `https://hanare-frontend.vercel.app`.
- Kiểm tra `api-config.js` trên domain production chứa URL Render; OPTIONS preflight tới `/api/auth/login` trả HTTP 200 và `access-control-allow-origin: https://hanare-frontend.vercel.app`.
- Build local với `API_BASE_URL=https://itss2-mvp-2.onrender.com npm run build` thành công.

## Production navigation and Supabase demo SQL (2026-12-12)

- Workspace card mở `/workspaces/:id/dashboard`; `/workspaces/:id` được thay URL sang dashboard. Sidebar giữ Team Dashboard ở đầu cho cả LEAD và MEMBER, link trỏ vào workspace đang xem.
- `cd frontend && npm run build` thành công; `vercel --prod --yes` READY tại `https://hanare-frontend.vercel.app`. Route sâu dashboard trả HTTP 200.
- `.scratch/supabase_demo_realistic.sql` là script thao tác thủ công trong Supabase SQL Editor, không phải Flyway migration. Quyết định MVP: reset riêng Hanare Demo và 4 workspace fixture có tên xác định, dựng 8 task/2 checkpoint OPEN/3 support post/2 ledger, giữ các workspace khác. Trigger append-only của ledger được tạm tắt trong transaction quản trị và bật lại trước COMMIT.
- Đã chạy script hai lần liên tiếp trên bản sao PostgreSQL local: cả hai lần COMMIT thành công; kết quả có 8 task, 2 checkpoint OPEN, 3 support post, 2 ledger và 0 workspace fixture theo danh sách.
- Sau khi Supabase SQL Editor báo không giữ được TEMP TABLE qua các câu lệnh, script được chuyển thành một câu lệnh `DO $$ ... $$` dùng mảng UUID trong PL/pgSQL, không có `BEGIN`/`COMMIT` ngoài. Đã chạy lại hai lần liên tiếp trên bản sao PostgreSQL local: cả hai lần trả `DO`, dữ liệu đúng số lượng trên và trigger ledger được bật lại.

## Phase 4 · Quyết định MVP cho đặc tả Slack (2026-12-13)

- Dành V21 cho schema Slack Bot. Production migrations kết thúc ở V19, còn dev/test đã nạp V20 từ db/phase3. Cấu hình bot theo Workspace độc lập với webhook nhắc 6h của V11.
- Dùng script Supabase một khối DO để nạp “Hanare Demo - Slack Alert”. Hai kỳ OPEN tường minh với lịch tuần để trống cho phép diễn lại cảnh quá hạn. Bài SUBMITTED dùng kỳ CLOSED riêng để nghiệm thu theo luồng thật. Form TL tạo/sửa nhanh chỉ thao tác fixture của Workspace demo.
- Manual forceResend là lựa chọn từng lần bấm, vẫn kiểm tra quyền, điều kiện gửi và ghi audit riêng. Scheduler luôn dùng khóa chuẩn. Sự kiện nghiệp vụ gửi best effort sau commit; khi chưa biết Slack đã nhận hay chưa, lưu UNKNOWN để tránh phát lại tự động.

## Phase 4 · Chặng 1 kiểm chứng local (2026-12-13)

- Đã tạo Flyway V21, các lớp Slack Bot, API settings/test/scan, scheduler quét hạn, hooks sau commit, card Members và API/form nhập fixture demo. Script `.scratch/supabase_demo_slack_alert.sql` chạy hai lần liên tiếp trên PostgreSQL local và cho 3 checkpoint, 5 task, 1 submission. Trên bản sao local sau đó, test quét với HTTP stub cho 5 đích: 1 DM và 4 bản kênh. Lượt thường thứ hai cho 5 bản trùng; một lượt Demo gửi thêm 5 bản.
- Backend `MAVEN_USER_HOME=.m2 ./mvnw -Dmaven.repo.local=.m2 test`: 83/83 test qua (mock Slack HTTP, scan/dedup/force, business event sau commit). Frontend `npm run build && npm test`: build qua, 10/10 test qua. Playwright full suite: 38 passed, 18 skipped, 0 failed; Phase 4 riêng 8/8 qua trên desktop/mobile, gồm quyền TL/Member ở bốn API, kiểm tra fixture xung đột và deep link task. Ảnh Members TL/Member cùng form giờ ở `.scratch/screenshots-phase4/`. Script SQL chạy hai lần liên tiếp trên PostgreSQL local; V21 không sửa migration cũ.
- Chặng 1 dùng mock HTTP, chưa gửi Slack thật hay chạy Supabase production. Các tiêu chí triển khai và kiểm chứng local trong 8 ticket đã tick; riêng biên bản test thật ở ticket 08 vẫn chờ token và kênh Slack của người dùng, không đánh dấu như kết quả mock. Chưa commit hoặc deploy.

## Tuần 6 · Tiến độ thực hiện (2026-12-18)

- **A01: đang thực hiện.** V22 bổ sung cột ảnh, định danh nhóm và mã lượt; vai trò NOLOGIN chuyên biệt chỉ xóa được sổ điểm gắn với nhóm mẫu. Hàm V23 thuộc vai trò này và không cấp EXECUTE cho PUBLIC. Tài khoản Flyway hạn chế có ADMIN nhưng không có SET hoặc INHERIT thường trực; tài khoản ứng dụng phải tách riêng. Đã kiểm tra cục bộ cả hai loại tài khoản; chưa xác minh lịch sử và quyền trên Supabase đích, nên chưa coi A01 hoàn thành.
- **A02: đang thực hiện.** V23, tệp nạp, tệp đối soát và hướng dẫn đã tạo. Chạy hai lần trên PostgreSQL cục bộ được 5 người, 10 việc, quỹ 100%, 6 việc xong, 6 bút toán, 60% xác nhận, 2 việc tuần này và 2 việc cũ trễ; kết quả từng người khớp yêu cầu. Đã thử đặt lại sau khi có đề nghị, đồng thuận, bàn giao, sự kiện đổi hạn và thông báo, đồng thời giữ cấu hình Slack. Đã chuẩn bị ảnh mẫu PNG cục bộ và chạy lại hai lần SQL seed trên bản sao kiểm thử: 5 người, 10 việc, 100% quỹ, 60% xác nhận, 0 bài hỗ trợ, đúng từng người. Chưa tải ảnh hoặc đối soát API đặt lại trên dự án Supabase đích.
- **B01: đang thực hiện.** V24 lưu mã đã dùng, phiên ngắn hạn và khóa yêu cầu độc lập với dữ liệu lượt; API session/reset gọi cùng hàm V23, mặc định tắt và từ chối chọn nhóm. Đã thử hai yêu cầu reset cùng khóa, mã một lần, phiên hết hạn và chế độ tắt. Đã kiểm thử đồng thời với thao tác đăng, nhận, duyệt cục bộ; chưa kiểm tra trên triển khai.
- **B02: đang thực hiện.** API trả năm tài khoản đúng thứ tự, quyền đặt lại của phiên và JWT có mã lượt; các tuyến của phiên mẫu được giới hạn ở nhóm mẫu và các thao tác trình diễn. Kiểm thử ba danh tính, từ chối nhóm khác và cấu hình, JWT cũ sau reset, và JWT thường. Chưa có ảnh mẫu Storage thật; luồng chính đã kiểm tra sau B03–B09.
- **B03: đang thực hiện.** Dashboard nhóm mẫu trả tuần, lượt, mức nhóm và năm thẻ cho cả hai vai; số việc theo người đang phụ trách, ranh giới kỳ, chuỗi kỳ thiếu liên tiếp và ba màu đã được kiểm thử. `canReview` và hàng đợi dùng chung điều kiện; đã thử số của Lan sau duyệt. Đã kiểm tra tổng quan trong luồng nộp và nhận việc; API nhóm mẫu từ chối thành viên đọc chi tiết và lịch sử hạn của người khác, còn trưởng nhóm và người phụ trách đọc được. Chưa đối soát trên bản triển khai.
- **B04: đang thực hiện.** V25 lưu danh tính ảnh theo việc, người nộp và lượt. Đã có tải PNG/JPEG tối đa 5 MiB, đọc ảnh có kiểm tra quyền, nộp ghi chú tùy chọn, từ chối ảnh giả/sai chủ/URL lạ và chống lặp. Kiểm thử local cùng Storage HTTP giả đã thử lỗi và hoàn tác; API ảnh mới bắt buộc trường ảnh và từ chối trường liên kết cũ, trong khi đường liên kết cũ vẫn được kiểm thử riêng. Chưa kiểm chứng Storage thật hoặc ảnh mẫu được cấu hình.
- **B05: đang thực hiện.** API duyệt theo mã việc ánh xạ `APPROVED` sang `ACCEPTED`; nhóm mẫu được duyệt trong kỳ mở và ghi điểm việc gốc, nhóm thường vẫn chờ kỳ đóng. Đã thử hai yêu cầu đồng thời, lỗi ghi sổ hoàn tác, trả sửa/nộp lại và bài nộp sai việc; Lan lên 20%, nhóm 70%. Đã thử duyệt việc hỗ trợ qua API và giao diện; chưa thử trên triển khai thật.
- **B06: đang thực hiện.** Nam có thể đăng việc đang phụ trách; Minh có thể đăng việc trễ của Hải, giữ hạn gốc và đặt hạn xử lý đến cuối kỳ. Đã thử phân quyền, dữ liệu riêng, trạng thái không hợp lệ và hai yêu cầu cạnh tranh. Đã kiểm thử tiếp nhận việc trên API và giao diện; chưa đối soát trên triển khai thật.
- **B07: đang thực hiện.** Webhook theo biến môi trường gửi sau commit, có liên kết đúng bài và chống lặp ngay cả khi bỏ qua hoặc lỗi; thiếu cấu hình là `SKIPPED`, HTTP lỗi và kết quả không rõ được lưu riêng. Máy chủ giả nhận hai tin, không nhận tin khi hoàn tác; kiểm thử timeout xác nhận trạng thái `UNKNOWN` và không tự gửi lại. Chưa cấu hình hoặc gửi Slack thật theo yêu cầu người dùng.
- **B08: đang thực hiện.** API nhận ngay khóa theo nhóm và lượt, ghi đề nghị được chọn cùng bàn giao, giữ việc gốc và không xóa điểm cũ. Đã thử hai người nhận cạnh tranh, chặn tự nhận/trưởng nhóm, nhận việc trễ với báo cáo cũ giữ nguyên, và nhận/nộp/duyệt sau B05. Đã kiểm thử giao diện trên hai kích thước và cạnh tranh nhận việc với reset cục bộ.
- **B09: đang thực hiện.** `confirmedPoints` lấy từ sổ điểm, `pendingPoints` dùng cùng nguồn với `potentialRemaining`; lịch sử nhóm mẫu có việc chưa xong, trạng thái việc, sự kiện nhận/chuyển và ghi điểm. Kiểm thử API đi qua các cặp 10/10 → 20/0 → 20/10 → 30/0 của Lan; Nam giữ 10%, tổng nhóm 80%. Đã kiểm tra hiển thị C06 trong luồng chính trên hai kích thước.
- **C01: đang thực hiện.** Màn đăng nhập hiển thị năm tài khoản mẫu, cấp quyền và đặt lại; phiên mẫu, nhóm và lượt lưu theo cửa sổ. Các màn hình dùng `SessionService`; liên kết hỗ trợ hợp lệ được giữ khi vào nhanh. Playwright đã mở ba trang cùng ngữ cảnh, tải lại, đăng xuất và vào lại độc lập, đặt lại và chuyển lượt cũ về đăng nhập trên hai kích thước.
- **C02: đang thực hiện.** Tổng quan nhóm mẫu có vòng trạng thái, Tuần 6/10 và năm thẻ tóm tắt cho cả hai vai; trưởng nhóm lọc được Hải. Playwright kiểm tra dữ liệu ban đầu và cập nhật sau nộp/duyệt trên desktop và điện thoại; đã lưu ảnh trong `.scratch/screenshots-week6/`. Các luồng hỗ trợ C04–C05 và màn Thành viên cho cả hai vai đã được diễn tập cục bộ.
- **C03: đang thực hiện.** Lan chọn ảnh, xem trước và nộp ghi chú tùy chọn; Minh xem ảnh qua API có quyền và duyệt ngay. Playwright đi hết nhánh duyệt trên desktop và điện thoại. Nhánh trả sửa, nộp lại, tải lại ảnh phía Minh và giữ ghi chú khi tải ảnh lỗi đã đạt trên máy tính và điện thoại; ảnh mẫu Storage thật chưa được cấu hình.
- **C04: đang thực hiện.** Nam xác nhận hoặc hủy yêu cầu không nhập lý do; Minh đăng việc trễ của Hải với hạn xử lý cuối kỳ. Playwright đạt trên máy tính và điện thoại, không gửi Slack thật. Chưa đối soát liên kết thật trên Slack.
- **C05: đang thực hiện.** Thẻ +10%, chi tiết và nhận trực tiếp đã được kiểm thử máy tính và điện thoại; việc chuyển sang Lan và biến mất khỏi danh sách Nam. Đã thử nhận việc Hải, liên kết lượt cũ sau đặt lại và hai người cùng nhận một việc trên cả hai kích thước; một người thắng và người còn lại thấy thông báo đã có người nhận; liên kết trực tiếp không tự mở lại ngăn cũ sau xung đột.
- **C06: đang thực hiện.** Hai thẻ và lịch sử theo việc đã hiển thị trên máy tính và điện thoại; sau nhận Lan có 10% xác nhận và +20% chờ trong lượt chưa duyệt việc riêng, Nam giữ 10%. Chuỗi 20/+10 → 30/0 và tự làm mới khi chuyển cửa sổ đã đạt ở API và trên giao diện hai kích thước; lịch sử được gom theo việc trước khi phân trang.
- **D01: đang thực hiện.** `./mvnw test` trên PostgreSQL cục bộ đạt 107/107; có kiểm thử migration mới/cũ, reset, cạnh tranh từng loại thao tác và webhook giả, gồm timeout không tự gửi lại. Đã bổ sung kiểm thử reset đồng thời với đăng, nhận và duyệt, lặp ba lượt trên PostgreSQL cục bộ; sau mỗi lượt dữ liệu đầu kỳ đủ 10 việc, 6 bút toán, 60%, không còn bài hay bàn giao cũ.
- **D02: đang thực hiện.** Kịch bản ba cửa sổ đi hết hai lần nộp/duyệt, hai bài hỗ trợ, nhận việc, 20%/+10% → 30%/0% và đặt lại lần cuối trên cả máy tính và điện thoại. Có ảnh tại `.scratch/screenshots-week6/`. Nhánh trả sửa và nhận việc Hải cũng đạt trên cả hai kích thước; luồng chính đã chạy hai lần trên mỗi kích thước bằng nút đặt lại; đã kiểm tra nhãn tiếng Việt, tràn ngang tại các màn chính và ảnh minh chứng; còn cần đối chiếu toàn bộ ảnh với mẫu.
- **D03: chưa nghiệm thu.** Checkout liên kết dự án Vercel `hanare-frontend`, đã xác nhận tên, thiết lập build và sự tồn tại của `API_BASE_URL` bằng lệnh chỉ đọc. Alias production `https://hanare-frontend.vercel.app` công khai cấu hình backend `https://itss2-mvp-2.onrender.com`; `GET /api/health` hết thời gian chờ sau 25, 50 và lần kiểm tra lại 30 giây. Chưa xác minh được dự án Supabase hay quyền quản trị dịch vụ backend; chưa phát hành và theo yêu cầu không gửi Slack thật. Chưa triển khai hay đối soát dữ liệu Supabase, phiên bản Render/Vercel hoặc Slack thật.
- PostgreSQL 16 cục bộ: `cd backend && ./mvnw test` đạt 107/107, 0 lỗi, 0 bỏ qua; gồm Storage và Slack giả, API nộp ảnh, duyệt, đăng và nhận hỗ trợ, và luồng điểm. Kiểm thử migration trước đó đạt 2/2 khi Flyway dùng tài khoản không phải superuser. Các tình huống D01 dành riêng cho những ticket chưa triển khai chưa được kiểm chứng.
- Sau khi hoàn thiện giao diện cục bộ, `cd frontend && npm run build` thành công, `npm test` đạt 13/13; Playwright riêng `week6-dashboard.spec.ts` đạt 2/2 và `week6-evidence.spec.ts` đạt trên từng kích thước desktop và điện thoại. Lượt Playwright toàn bộ mới nhất trên bản sao PostgreSQL có fixture Slack giả: 52 đạt, 0 lỗi, 18 bỏ qua do các bài đó yêu cầu dữ liệu riêng. Trước đó đã chạy riêng 18 bài có ghi dữ liệu, mỗi bài một bản sao sạch: 16 đạt ngay; hai bài sửa kế hoạch đạt lại sau khi sửa hộp thoại. Nhánh trả sửa/nhận việc Hải và liên kết lượt cũ đạt trên cả hai kích thước.
- Supabase CLI liệt kê một dự án đang `INACTIVE`, chưa liên kết với checkout; đã kiểm tra lại trạng thái chỉ đọc; chưa đủ bằng chứng xác định đây là đích trình diễn hoặc kiểm tra lịch sử Flyway trên đích.
- Slack hiện có sử dụng `SLACK_ENABLED`, `SLACK_BOT_TOKEN`, `APP_BASE_URL` và `SLACK_WEBHOOK_<UUID_NHÓM_VIẾT_HOA_KHÔNG_GẠCH>`; luồng webhook cho bài hỗ trợ của B07 đã kiểm thử với máy chủ giả; chưa gửi Slack thật. Không ghi giá trị bí mật.
- Hướng dẫn nạp và đối soát ở `docs/DEMO_TUAN_6.md`. Không dùng các script demo cũ thay thế vì khác dữ liệu và cơ chế bảo vệ yêu cầu.

### Các quyết định tự chủ

- Thêm cột ảnh độc lập, giữ cột liên kết cũ để không phá dữ liệu và API hiện hữu.
- Trigger sổ điểm kiểm tra đồng thời vai trò NOLOGIN chuyên biệt và quan hệ của bút toán đến việc trong đúng nhóm mẫu; không dựa vào cờ phiên và không tắt trigger toàn bảng.
- Tách tài khoản Flyway có đặc quyền khỏi tài khoản ứng dụng; production kiểm tra và từ chối kết nối ứng dụng có quyền thay đổi cấu trúc hoặc nhập vai đặt lại. Tài khoản Flyway dùng `DB_MIGRATION_USERNAME` và `DB_MIGRATION_PASSWORD`.
- Dùng tài khoản mẫu với địa chỉ `.invalid` cố định và không đặt mật khẩu, tránh thay đổi hoặc dùng chung tài khoản thật; luồng vào nhanh sẽ do B02 kiểm soát.
- Mã trình diễn dài tối thiểu 32 ký tự, chỉ dùng một lần; token ngẫu nhiên riêng tồn tại 30 phút. Bảng khóa yêu cầu lưu ngoài dữ liệu lượt để thử lại không tạo lượt mới.
- JWT chọn nhanh mang mã lượt và chỉ được gọi danh sách tuyến trình diễn; sau khi reset, JWT của lượt cũ bị từ chối. Địa chỉ ảnh mẫu cấu hình bằng `DEMO_EVIDENCE_IMAGE_URL` và để trống cho đến khi Storage sẵn sàng.
- Ngưỡng màu và thẻ mới được áp dụng cho nhóm mẫu; các nhóm thường giữ nguyên hành vi hiện hữu trong khi các thay đổi giao diện và luồng Tuần 6 còn đang hoàn thiện.
- Ảnh tải lên dùng bucket Storage riêng tư và được backend kiểm tra quyền khi đọc; dev/test lưu nội dung ảnh trong PostgreSQL nếu chưa cấu hình Storage để kiểm thử offline. Chưa tự động dọn đối tượng Storage còn sót sau reset hoặc lỗi mạng; cần bổ sung cơ chế dọn trước nghiệm thu triển khai.
- Quy tắc duyệt kỳ đang mở và ghi điểm việc gốc chỉ bật theo UUID nhóm mẫu; nhóm thường tiếp tục yêu cầu kỳ đã đóng và quy tắc bàn giao hiện có.
- Tin mở bài hỗ trợ dùng webhook riêng theo nhóm, không qua bot cá nhân; không tự gửi lại khi kết quả không rõ. Địa chỉ webhook không được ghi vào nhật ký.
- Nhận trực tiếp chỉ áp dụng cho nhóm mẫu; người nhận được lưu là người xác nhận bàn giao, không tạo đồng thuận giả và không thay đổi quy trình đồng thuận của nhóm thường.
- Quyền đặt lại được cấp bằng mã một lần trong mục thu gọn ở màn đăng nhập; token đặt lại và phiên mẫu lưu trong `sessionStorage` để các cửa sổ không ghi đè nhau.
- Dashboard mẫu làm mới khi cửa sổ lấy lại tiêu điểm và định kỳ hai giây khi hiển thị, để phản ánh bài nộp hoặc duyệt từ cửa sổ khác.
- Kiểm thử trên cụm PostgreSQL tạm, riêng biệt để tránh sửa dữ liệu phát triển sẵn có.

- Với nhóm mẫu, dùng trạng thái bài hỗ trợ hiện có để khóa nút đăng lại và chuyển thẳng sang việc vừa nhận; thao tác cũ của nhóm thường được giữ nguyên.

- Các bài Playwright ghi dữ liệu cũ được chạy từng bài với một bản sao PostgreSQL cục bộ riêng để tránh fixture chồng lấn; bản sao chỉ được xóa nếu chính script tạo thành công.

- Làm mới đóng góp khi cửa sổ hiện và gom lịch sử toàn bộ theo việc trước phân trang để cùng một việc không xuất hiện hai lần ở hai trang. Liên kết bài của lượt đã đặt lại báo hết hiệu lực thay vì mở bài khác.

- Nút chọn ảnh dùng nhãn và trạng thái bằng tiếng Việt, đồng thời giữ input tệp có thể truy cập và kiểm thử tự động.

- Ở nhóm mẫu, mục Thành viên chỉ đọc danh sách năm người; ẩn lời mời và cài đặt Slack vốn ngoài quyền của phiên mẫu. Mã lỗi nội bộ được đổi sang thông báo tiếng Việt.

- Bản dựng Vercel dừng khi thiếu `API_BASE_URL` thay vì tạo bản dựng trỏ tới địa chỉ giả; biến chỉ chứa origin HTTPS backend.

- Nút đóng ngăn và các hộp thoại trong nhóm mẫu dùng nhãn truy cập tiếng Việt; các nhóm thường giữ nguyên thành phần hiện hữu.

- Chọn ảnh giao diện dùng dữ liệu mẫu làm ảnh minh chứng cố định `scripts/demo-evidence/lan.png`; ảnh cần được tải lên bucket công khai riêng của đúng dự án trình diễn trước khi cấu hình URL.

- Kiểm thử thêm cạnh tranh hai cửa sổ và đăng xuất/đăng nhập lại trong phiên mẫu trên cả máy tính lẫn điện thoại, mỗi lượt dùng PostgreSQL cục bộ.

- Khi nhận từ liên kết trực tiếp gặp xung đột, bỏ tham số bài cũ trước khi tải lại danh sách để ngăn đã đóng không tự mở lại.

- Quyền đọc chi tiết và lịch sử hạn của nhóm mẫu chỉ dành cho trưởng nhóm hoặc người đang phụ trách; danh sách và chi tiết bài hỗ trợ công khai tiếp tục dùng API khu hỗ trợ. Nhóm thường giữ hành vi cũ.

- API nộp ảnh mới yêu cầu `evidenceImageUrl` để không bỏ qua kiểm tra nguồn; API nộp liên kết cũ vẫn hoạt động cho các luồng cũ.


## Bắt đầu cải thiện UI và dữ liệu minh họa

Đợt đầu ưu tiên khung điều hướng và trang chọn workspace. Dữ liệu minh họa được đặt trong Flyway location tùy chọn `db/demo`, tạo một workspace riêng cho tài khoản được chỉ định; 20 task chia đều 100% ngân sách, giao cho tài khoản thành viên riêng và có lịch sử nộp/nghiệm thu mẫu tương ứng. Kế hoạch, cách bật và các hạng mục tiếp theo nằm trong `docs/KE_HOACH_UI_DU_LIEU.md`.

## Giao diện theo kích thước màn hình

- Tên hiển thị, biểu tượng trên trình duyệt và các màn hình frontend dùng TeamPace. Các khóa phiên đăng nhập và tên dự án trong cấu hình build được giữ nguyên để tương thích với bản đang chạy.
- Thanh điều hướng mặc định chiếm 19% chiều rộng màn hình trên máy tính, trong khoảng 244–288 px. Chữ menu từ 16 đến 18 px tùy độ rộng thực tế. Dưới 1024 px, menu mở theo nhu cầu và chừa chỗ bên cạnh để chạm đóng.
- Trên máy tính, kéo cạnh phải hoặc dùng phím mũi tên trái và phải để điều chỉnh. Chiều rộng từ 232 đến 384 px và tối đa 31% màn hình. Trình duyệt giữ độ rộng đã lưu trong giới hạn mới. Nhấp đúp hoặc nhấn Enter để trở về mặc định.
- Chữ chính 16–17 px, chú thích 14–15 px và nhãn trạng thái 13 px. Thanh trên máy tính cao 62–68 px. Các bảng tự sắp lại cột khi chiều rộng còn lại sau thanh điều hướng không đủ.
- Nền xám sáng được phủ các lớp màu xanh da trời và tím nhạt. Các bảng, thẻ và biểu mẫu dùng nền trắng để giữ độ tương phản. Biểu mẫu đăng nhập được căn giữa, rộng tối đa 540 px khi hiển thị một cột. Ô nhập và nút đăng nhập cao 46–52 px tùy màn hình. Mục “Vào bản mẫu” của nhóm chỉ hiện khi backend trả về tài khoản trình diễn. Đã gỡ chế độ dùng thử cục bộ và dữ liệu giả khỏi ứng dụng.
- Tổng quan Tuần 6 chỉ hiện nhãn tuần khi API trả đủ hai số. Năm thành viên nằm cùng hàng khi vùng nội dung rộng từ 830 px. Dưới 600 px, mỗi người hiện trên một hàng có số việc còn lại bên phải.
- Trên Dashboard, số công việc và báo cáo còn thiếu nằm ở đầu danh sách ưu tiên. Màn hình laptop thấp có khoảng cách dọc gọn hơn. Trên điện thoại, mỗi hàng công việc chia thành nhiều dòng và biểu mẫu tạo việc xếp một cột.

## Dữ liệu môn học và kịch bản thuyết trình trên Supabase

- `backend/src/main/resources/db/teampace_courses/R__teampace_courses.sql` nằm ngoài đường dẫn Flyway mặc định. Trong SQL Editor, điền email TeamPace đã đăng ký vào bản sao của file. Mỗi tài khoản chính có bốn nhóm riêng, hai vai trò trưởng nhóm và hai vai trò thành viên. Khóa nhóm phụ thuộc tài khoản chính và môn nên lần chạy sau giữ nguyên dữ liệu. Có thể chọn thêm một tài khoản đã đăng ký để trải nghiệm vai còn lại. Các nhân vật bổ sung không có mật khẩu.
- Bốn thành viên thực hiện công việc chia đều quỹ gốc 100% của từng môn. Mỗi nhóm có một lần bàn giao đã duyệt, một bài mở và một kết quả chờ duyệt. Chỉ ghi điểm hỗ trợ sau khi duyệt. Các kỳ báo cáo dùng múi giờ Việt Nam.
- `scripts/supabase_teampace_thuyet_trinh.sql` gọi hàm của V23 cho nhóm Tuần 6 và yêu cầu bật cờ rõ ràng trước khi thay thế phiên đã có. Hạn nộp của Lan là cuối ngày chạy file, lịch báo cáo vẫn theo chu kỳ bảy ngày. Giữ nguyên tên việc để khớp luồng giao diện, bổ sung nội dung và đầu ra. Quy trình nhờ giúp, nhận việc và duyệt diễn ra trên ứng dụng. Hướng dẫn kết nối ảnh và Slack nằm trong `docs/DEMO_TUAN_6.md`.
- Đã chạy hai file bằng JDBC trên PostgreSQL 16.15 cục bộ với Flyway đến V26, kiểm tra nạp lại, cấu hình hai tài khoản, bảo vệ phiên demo và giữ 48 việc môn học khi đặt lại. Chưa ghi dữ liệu lên Supabase.

## Chạy localhost sau khi clone

- Quyết định: profile `dev` dùng PostgreSQL cục bộ theo Docker Compose; môi trường mặc định phải cung cấp `DB_URL` và `DB_USERNAME` rõ ràng để không vô tình kết nối Supabase. `npm start` tự ghi cấu hình API, mặc định là backend local. Hướng dẫn README nêu cách bật và seed Demo cục bộ, không gửi Slack.

## Tiến độ chung và cảnh báo trên Dashboard

- Tất cả thành viên cùng nhóm, kể cả trưởng nhóm, xem được tiến độ chung, tình trạng nhóm và thẻ tiến độ từng người. Hàng đợi cá nhân, minh chứng, quyền lọc việc của người khác, duyệt kết quả và đăng thay vẫn theo phân quyền hiện có. Không trả thêm nội dung riêng của việc trong thẻ tiến độ.
- Thẻ có viền đỏ khi bỏ lỡ ít nhất hai kỳ báo cáo đã chốt liên tiếp. Giữ ngưỡng cảnh báo theo số việc quá hạn của dự án, từ hai việc với nhóm mẫu Tuần 6 và từ ba việc với nhóm thường. Khi chỉ một người báo động, nhóm hiện “Hơi chậm”. Truy vấn tính cả nhóm trong một lượt, có xét kỳ đang xem.
- Dashboard tự làm mới khi quay lại tab và trong lúc tab hiển thị, mỗi 2 giây với bản mẫu và 15 giây với nhóm thường. Số tuần lấy từ các kỳ báo cáo, chỉ hiện tổng số tuần nếu có dữ liệu. Bài nhờ giúp xuất hiện trong chuông TeamPace. Các sự kiện demo không yêu cầu Slack.
- Đã kiểm tra trên PostgreSQL 16 cục bộ. 111 bài backend, 13 bài frontend, 8 bài giao diện và 4 lượt kiểm thử Dashboard cùng luồng ba tài khoản trên Chrome desktop và mobile đều đạt. Đã đối chiếu tài khoản thường với vai trò thành viên và trưởng nhóm, và kiểm tra viền đỏ trên màn hình Minh, Lan, Nam. Không triển khai lên môi trường dùng chung.
# Tối ưu thời gian tải workspace

- Tải hồ sơ và danh sách workspace đồng thời; tải thành viên và thông báo đồng thời sau khi xác định workspace. Hai cặp yêu cầu độc lập, không đổi quyền hoặc dữ liệu.
- Giữ nguyên nhịp cập nhật thông báo và cơ chế xử lý lỗi. Tối ưu này giảm thời gian chờ các lượt mạng tuần tự, nhưng không ngăn Render Free ngủ khi không sử dụng.


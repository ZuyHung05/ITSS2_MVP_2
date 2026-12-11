# Phase 2 — báo cáo triển khai

**Trạng thái:** các luồng chức năng, hợp đồng HTTP và gate kiểm thử Phase 2 đã qua. Controller gọi service giao dịch; service và worker Phase 2 truy cập dữ liệu qua JPA repository.

## Quyết định MVP đã chốt

- **1B:** TL không nhận task và không nộp báo cáo cá nhân trong Workspace mà họ là LEAD. Quyền xét theo từng Workspace; dữ liệu TL legacy vẫn đọc được.
- **2A:** tiến độ chung = số task `DONE` / số task kế hoạch `APPROVED`, mỗi task trọng số bằng nhau. `SUBMITTED` không tính DONE; mẫu số 0 hiển thị `0/0 · Chưa có task được duyệt`.
- **3:** màu card Member: đỏ khi có từ 3 task quá hạn, vàng khi có 1–2 task quá hạn hoặc help/cần sửa, xanh khi đủ dữ liệu và không có dấu hiệu trên, trung tính khi chưa có task approved. Thiếu report là badge riêng.
- **4A:** Phase 2 có đăng `support_post` OPEN từ Dashboard và nghiệm thu Helper đã bàn giao kèm +P_t theo ledger; offer/chọn Helper/handoff mới và My Contributions ở phase sau.
- V1–V4 bất biến. Seed V2 là dữ liệu legacy và không dùng làm oracle tính kỳ tuần; các snapshot thiếu ở lịch sử giữ NULL.

## Đã triển khai

- Flyway V5–V12: lịch checkpoint, outbox/idempotency, lịch sử kế hoạch và hạn, snapshot submission/report, hạn sau review, trường Help riêng tư, cấu hình Slack theo Workspace và cờ nhận diện checkpoint đóng bù muộn. V1–V4 không thay đổi.
- API checkpoint schedule/current, scheduler reminder 6 giờ và close, báo cáo tuần, Module/Task kế hoạch, submission bất biến, review TL, follow-up deadline, đề xuất đổi deadline và sửa kế hoạch đủ 6 trường, Help riêng tư, support post OPEN và Dashboard tổng hợp. In-app notification được ghi cùng transaction cho các sự kiện nghiệp vụ chính. Slack worker dùng fake adapter ở dev/test; kênh thật đọc webhook từ biến môi trường `SLACK_WEBHOOK_<WORKSPACE_UUID_KHÔNG_DẤU_GẠCH>`.
- My Tasks Angular: bảng task, modal tạo task và báo cáo tuần, Drawer chỉnh sửa/nộp kết quả/Help/đề xuất hạn/kế hoạch. Drawer `SUBMITTED` và `DONE` chỉ đọc; không render input, textarea hay nút Nộp/Cần giúp đỡ/Đổi deadline/Đề xuất kế hoạch.
- Team Dashboard Angular: KPI, card rủi ro, hàng đợi task, modal duyệt kế hoạch, nghiệm thu, đăng support post, chốt hạn xử lý tiếp, Help riêng tư và lịch Checkpoint; bố cục trắng xanh theo hai mẫu UI.

## Kiểm chứng

- Backend chạy trên PostgreSQL local bằng `MAVEN_USER_HOME=.m2 ./mvnw -Dmaven.repo.local=.m2 test`: **55/55 test đạt**. Hibernate `validate`, Flyway V5–V12 và fixture `R__phase2_test_fixture.sql` chạy trên DB local; đã kiểm tra DB mới và nâng DB tạm còn seed V1–V4 lên V5–V12 mà không sửa V1–V4. Fixture W2100 dùng Clock cố định cho biên tuần và đóng kỳ; W2200 có KPI 2 DONE/4 approved, pending 1, Member card xanh dù thiếu report. Test bao phủ concurrent close/report, hai review đối nghịch, snapshot legacy `legacyIncomplete`, Helper, Help riêng tư, review muộn, đóng bù, HTTP contract và JPA repository.
- `npm run build && npm test`: build đạt, **10/10 unit test đạt**. `npx playwright test`: **28/28 bài mặc định đạt** trên desktop 1440×900 và mobile 390×844; 14 bài mutation được tách khỏi DB mặc định. Chạy các bài mutation theo từng file/project với DB PostgreSQL tạm: `phase2-review-actions` **5/5 desktop, 5/5 mobile**, `phase2-network-retry` **1/1 desktop, 1/1 mobile**, `phase2-races` **1/1 desktop, 1/1 mobile**. Các DB tạm được xóa sau mỗi lượt; tách fixture vì các bài này cố ý đổi cùng seed task/checkpoint.
- Ảnh thật trong `.scratch/screenshots-phase2/{desktop,mobile}/` (mỗi thư mục 14 ảnh): `my-tasks.png`, `drawer-qua-han.png`, `drawer-can-sua.png`, `drawer-submitted.png`, `drawer-done.png`, `bao-cao-checkpoint.png`, `team-dashboard-tl.png`, `team-dashboard-member.png`, `team-dashboard-kpi-50.png`, `duyet-ke-hoach.png`, `nghiem-thu.png`, `lich-checkpoint.png`, `my-tasks-empty.png`, `my-tasks-error.png`. Viewport chụp là 1440×900 và 390×844; ảnh `fullPage` có chiều cao lớn hơn viewport khi nội dung dài.

## Sai khác và giới hạn

- **§9.3 phân lớp BE:** controller Phase 2 gọi service có transaction; service và worker Phase 2 dùng JPA repository. Các truy vấn snapshot/phân kỳ phức tạp đi qua `Phase2JpaRepository` dùng `EntityManager` native query; Dashboard, Help và Notification có projection/record có kiểu. Một số response cũ vẫn được dựng dưới dạng `Map` ở service trước khi trả JSON; có thể chuyển tiếp sang response record chuyên biệt khi mở rộng API.
- **§9.3 HTTP contract:** POST tạo mới trả 201, action trả 200; các danh sách Phase 2 dùng `{items,total,page,size}`, lỗi dùng `{code,detail,fieldErrors}`; `Idempotency-Key` được kiểm cho mutation POST và replay giữ body/status. MockMvc và Playwright đã kiểm tra các đường chính.
- Ảnh Drawer mobile trước đây chụp giữa hiệu ứng trượt; Playwright nay đợi panel vào đúng viewport và kiểm tra bounding box trước khi chụp. Ảnh `drawer-*.png` đã được chụp lại.
- Fake Slack adapter đã được test FAILED → retry và UNKNOWN không tự retry. Gửi Slack thật cần cấu hình webhook theo Workspace bằng biến môi trường; chưa có kiểm chứng end-to-end với kênh thật. Dashboard phân trang task ở FE 10 dòng/trang.
- **86/86 acceptance criteria trong tám ticket đã có bằng chứng chức năng/test**. Native query được giữ trong tầng repository để bảo toàn SQL snapshot và khóa trên PostgreSQL; không còn `JdbcTemplate` trong service/controller/worker Phase 2.

## FE review 2 follow-up

Đã sửa FE2-001 đến FE2-007 theo `.scratch/FE_REVIEW_PHASE2.md`. Ảnh Desktop/Mobile trong `.scratch/screenshots-phase2/` được tạo lại; modal chờ animation và backdrop trước khi chụp. KPI Dashboard ghi phạm vi Workspace, hàng đợi của Member ghi phạm vi cá nhân.

# Phase 3 — Solution 2

**Hoàn thành 7 ticket theo DAG, 65/65 Acceptance Criteria đã tick.** Các gate sản phẩm G1/G2/G3 được giữ đúng phạm vi MVP bên dưới.

## Phạm vi và quyết định MVP

- Support Workspace dùng `support_post`, `support_offer`, `task_handoff` và `point_ledger` đã có. Không sửa migration V1–V12 hoặc seed V2. V13, V15, V17, V19 là schema nối tiếp; V14, V16, V18, V20 là fixture dev/test Flyway. V2 giữ nguyên task ID, P_t và ledger +10.
- Đăng bài chỉ với task APPROVED, chưa SUBMITTED/DONE và P_t dương. Scope công khai chụp title, description, expected output, start/deadline, difficulty, P_t và task version. Thay đổi version đơn thuần không vô hiệu hóa offer khi các trường scope giữ nguyên. Khi thay nội dung, TL refresh revision; offer và consent cũ không còn hiệu lực. Help/private reason không đi vào DTO hay notification S2.
- Member tự gửi/rút offer. TL đề xuất Helper, người đang phụ trách xác nhận đúng phương án, rồi TL bàn giao cùng task ID. Không tự chuyển khi mất liên lạc (G2). Bàn giao không đổi ledger; Helper nộp trong My Tasks và TL dùng review Solution 1. Chỉ ACCEPTED ghi +P_t một lần cho người hoàn thành hiện hành, không trừ điểm người gốc.
- Chỉ TL đọc danh sách ứng viên. Người đang phụ trách thấy duy nhất đề xuất TL đã chọn trong detail để xác nhận; Member khác chỉ thấy offer của chính mình.
- TL có thể hủy bài OPEN; ASSIGNED chỉ mở lại khi người hiện tại consent và task chưa SUBMITTED/DONE/ghi điểm. Vòng mới giữ lịch sử, không dùng offer/consent cũ. Người gốc muốn nhận lại phải tự đề nghị như một Helper.
- Deadline cũ thuộc checkpoint CLOSED cần TL chốt follow-up ở Solution 1 trước khi làm mới phạm vi. Với kỳ OPEN, hạn mới chỉ có hiệu lực khi handoff; `deadline_at` gốc giữ nguyên, `task_deadline_event` ghi `HANDOFF` và liên kết handoff. Lý do hủy/mở lại nằm trong audit riêng, không đưa ra scope công khai.
- G1 vẫn mở: allocator P_t/quỹ cho Workspace mới chưa được PO quyết định. Task P_t=0 bị chặn đăng/bàn giao có điểm. `confirmedPoints` chỉ lấy SUM ledger hỗ trợ; ordinary DONE chưa có dòng điểm, không được bịa. Baseline 100/N là snapshot fixture có nguồn cho W2000 (N=5, 20%); Workspace thiếu snapshot hiển thị chưa có dữ liệu. G3: chỉ nhận deadline thuộc checkpoint OPEN đã cấu hình; không tự suy hạn dự án.
- UI dùng canvas #f5f7fa, card #fff, viền #e8e8e8, primary #108ee9, badge pastel và modal NG-ZORRO/CDK global Phase 2. Drawer 500px/full mobile. Notification mở đúng post qua deep link; Support Workspace cũng nhận `taskId` để mở đúng Drawer từ My Tasks. Esc trong modal giữ Drawer, Esc trong Drawer đóng Drawer.
- Danh sách Support trả trạng thái offer của chính Member và cờ scope cũ; detail trả người gốc/người hiện tại cùng các hành động hợp lệ. FE gửi version và deadline khi consent, bàn giao và mở lại. Deadline được so sánh ở độ chính xác millisecond tương ứng với JSON trình duyệt, tránh 409 sai do microsecond của PostgreSQL.

## Kiểm chứng

- Backend PostgreSQL local, Hibernate validate: `cd backend && MAVEN_USER_HOME=.m2 ./mvnw -Dmaven.repo.local=.m2 test` — **80/80 pass** (gồm nâng Flyway V12→V20 trên schema riêng, race submit/handoff và fault injection sau đổi assignee/sau insert ledger).
- Frontend: `cd frontend && npm run build && npm test` — build pass, **10/10 pass**. Đã chạy lại sau chỉnh sửa cuối.
- Playwright mặc định: `cd frontend && npx playwright test` — **30 pass, 18 skipped** theo cờ mutation; các bài read/screenshot desktop/mobile chạy thật. Đã chạy lại sau chỉnh sửa cuối.
- Playwright mutation Phase 3 trên PostgreSQL local `hanare_phase3_test`, reset DB trước từng viewport, `PHASE3_MUTATION_E2E=1`: **2/2 desktop, 2/2 mobile pass**. Bao gồm offer→proposal→consent→handoff→submit→close checkpoint→review→ledger và reopen→return original→cancel. Đã chạy lại sau chỉnh sửa cuối.
- Playwright mutation Phase 2 regression trên DB `_test`, reset theo từng file vì các bài dùng chung submission/task seed: **7/7 desktop, 7/7 mobile pass** (`phase2-network-retry`, `phase2-races`, `phase2-review-actions`).

Tổng Playwright: **48/48 bài đã thực thi pass**; 18 bài bị skip trong lượt mặc định đều được chạy riêng trên DB `_test` với đúng cờ mutation và reset fixture.

## Ảnh thực tế

`.scratch/screenshots-phase3/desktop/` (1440×900) và `.scratch/screenshots-phase3/mobile/` (390×844), mỗi bên 38 PNG, cùng bộ tên:

- Support: `support-list-tl`, `support-detail-tl`, `offers-tl`, `support-list-member`, `support-detail-member`, `support-empty-tl`, `support-error-tl`, `refresh-scope-modal-tl`, `refresh-scope-tl`, `offer-pending-member`, `helper-proposed-tl`, `cancelled-support-tl`.
- Bàn giao/mở lại: `handoff-consent-member`, `handoff-consent`, `handoff-confirm-tl`, `handoff-modal`, `handoff-assigned-tl`, `reopen-consent-member`, `reopen-modal-tl`, `return-consent-member`, `returned-original-tl`.
- My Tasks/review: `helper-my-tasks-member`, `helper-my-tasks`, `helper-task-member`, `helper-submitted-member`, `helper-submitted`, `helper-review-tl`, `helper-review`.
- Contributions/ledger: `contributions-tl`, `contributions-member`, `contributions-pending-offer`, `contributions-pending`, `contributions-error-tl`, `contributions-original-member`, `contributions-confirmed`, `contributions-history`, `point-ledger-member`, `point-ledger-tl`.

Ảnh đã kiểm đúng kích thước PNG. Bài Playwright kiểm không tràn ngang và modal có nền trắng opacity 1, mask .55, focus/Esc/backdrop.

## Khắc phục FE review FE3-001…FE3-007

- Modal làm mới phạm vi có nhãn trên textarea full-width, padding/border/min-height; nút footer của modal căn phải và giữ màu Primary/Danger của NG-ZORRO. Hộp lỗi có nút Thử lại cách thông báo 12px.
- Trạng thái offer đang chờ là hộp thông tin xanh; cảnh báo scope cũ chỉ xuất hiện khi bài OPEN. Trạng thái/độ khó/loại lịch sử hiển thị nhãn tiếng Việt bằng badge pastel, các badge và nút trong dòng ứng viên có khoảng cách.
- Bài chụp ảnh đợi skeleton biến mất và dữ liệu hiển thị. Đã chụp lại cả 76 PNG ở hai viewport; xóa hai ảnh `handoff-modal-tl.png` tồn dư. Kiểm tra toàn bộ PNG đúng kích thước; ảnh cũ nhất trong bộ hiện tại được tạo sau lượt sửa FE.
- Kiểm chứng sau sửa: `cd frontend && npm run build && npm test && npx playwright test` pass (10/10 unit; 30 Playwright chạy, 18 bài mutation có cờ riêng). Luồng mutation Phase 3 chạy riêng trên PostgreSQL `_test`: 2/2 desktop và 2/2 mobile pass.

## Giới hạn chưa đóng

- Chưa có công thức allocator G1, ngoại lệ ép chuyển G2 hoặc hạn cuối dự án G3; đây là quyết định sản phẩm còn mở theo đặc tả. Chưa triển khai điểm ordinary DONE.
- Kiểm thử đã bao phủ race đề xuất 2 ứng viên, bàn giao với submit/close/report, reopen với submit, lỗi sau đổi assignee, lỗi sau INSERT ledger và trả task về người gốc rồi nghiệm thu. Số học A=4/B=3 trong đặc tả được giữ bằng bất biến: bàn giao không ghi ledger; ACCEPTED chỉ ghi một +P_t cho người hoàn thành. Không thêm cơ chế chấm điểm ngoài Point Ledger.

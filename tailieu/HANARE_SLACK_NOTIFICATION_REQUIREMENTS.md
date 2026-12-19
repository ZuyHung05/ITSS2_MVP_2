# HANARE — Yêu cầu Tính năng Thông báo tự động qua Slack (Phase 4)

## 1. Mục tiêu
Tích hợp kênh thông báo **Slack** cho hệ thống HANARE để thành viên và Team Leader (TL) nhận cảnh báo kịp thời về phản hồi công việc (feedback), task quá hạn, hạn checkpoint và luồng hỗ trợ mà không phải mở web kiểm tra liên tục.

## 2. Nguyên tắc kỹ thuật bắt buộc
1. **Không làm lỗi nghiệp vụ chính (Non-blocking & Fault-tolerant):** Việc gửi Slack phải chạy bất đồng bộ hoặc bọc `try/catch` độc lập. Nếu thiếu token, sai cấu hình hoặc Slack lỗi mạng, API nghiệp vụ gốc (duyệt task, nộp bài, tạo checkpoint...) vẫn phải thành công bình thường.
2. **Không sửa Flyway migration cũ:** DB đã deploy trên Supabase; mọi thay đổi bảng/cột chỉ được tạo file migration mới (`V...__add_slack_notifications.sql`).
3. **Bảo mật cấu hình:** Tuyệt đối không hardcode hay commit `SLACK_BOT_TOKEN` vào Git. Đọc token từ biến môi trường (`SLACK_BOT_TOKEN`, `SLACK_ENABLED`).
4. **Chống gửi trùng (Idempotency):** Các thông báo theo lịch (quá hạn, sắp đến hạn checkpoint) phải ghi log đối chiếu để không gửi lặp lại cùng một cảnh báo cho cùng một sự kiện.
5. **Tương thích tài khoản demo (`@hanare.local`):** Không phụ thuộc cứng vào tra cứu email thật trên Slack. Cho phép gắn `slack_user_id` cho từng thành viên trong Workspace; nếu chưa gắn thì tự động fallback gửi vào kênh chung (`slack_channel_id`) kèm tên người nhận.

## 3. Danh sách sự kiện cần gửi thông báo

### Nhóm A — Sự kiện tức thời (Event-driven)
| Mã sự kiện | Khi nào kích hoạt | Người nhận | Nội dung chính |
| :--- | :--- | :--- | :--- |
| `TASK_REVIEW_FEEDBACK` | TL nghiệm thu task (`FIX_REQUIRED` hoặc `ACCEPTED`) | Người đang phụ trách task (Member / Helper) | Tên task, trạng thái kết quả, nội dung feedback của TL, link mở nhanh task trên web. |
| `TASK_SUBMITTED` | Member / Helper nộp kết quả task (`SUBMITTED`) | Team Leader (TL) | Tên người nộp, tên task, link mở nhanh để TL duyệt. |
| `SUPPORT_HANDOFF` | Có đề nghị hỗ trợ mới hoặc TL xác nhận bàn giao task | TL (khi có offer) / Helper (khi được xác nhận) | Tên task, tên thành viên liên quan, trạng thái bàn giao, link mở Support Workspace. |

### Nhóm B — Sự kiện theo hạn chót (Scheduled + Manual Trigger để Demo)
| Mã sự kiện | Điều kiện kích hoạt | Người nhận | Nội dung chính |
| :--- | :--- | :--- | :--- |
| `TASK_OVERDUE` | Task chưa hoàn thành và đã vượt quá deadline | Người phụ trách task (DM) + Kênh chung Workspace (nếu có) | Tên task, hạn chót đã qua, người phụ trách, link xử lý. |
| `CHECKPOINT_DUE_SOON` | Checkpoint đang mở sắp đến hạn trong vòng **24 giờ** tới | Kênh chung Workspace | Tên checkpoint, thời gian còn lại, số task chưa hoàn thành. |
| `CHECKPOINT_OVERDUE` | Checkpoint còn `OPEN`, đã qua giờ chốt và còn ít nhất 1 task chưa hoàn thành trong kỳ | Kênh chung Workspace | Kỳ checkpoint, giờ chốt, đã trễ bao lâu, số task còn tồn đọng và link Dashboard. |

> **Lưu ý đặc biệt cho môi trường Demo (Render Free tier):**
> Ngoài `@Scheduled` chạy định kỳ (ví dụ mỗi 15–30 phút), bắt buộc cung cấp thêm **1 API/nút cho TL kích hoạt quét hạn chót thủ công** (`POST /api/workspaces/{workspaceId}/notifications/check-deadlines`) để có thể demo ngay lập tức tính năng báo quá hạn và sắp đến hạn checkpoint mà không cần chờ lịch chạy.

## 4. Thiết kế dữ liệu & Backend (Spring Boot MVC)
Tuân thủ đúng kiến trúc 3-layer hiện có (`controller/`, `service/`, `repository/`, `entity/`, `dto/`):
1. **Cấu hình theo Workspace:** Bổ sung cột trên `workspace` (hoặc bảng `workspace_notification_settings`):
   - `slack_enabled` (boolean, mặc định `false`)
   - `slack_channel_id` (varchar, nullable — ID kênh Slack chung của nhóm, ví dụ `C0123456789`)
2. **Liên kết Slack theo thành viên:** Bổ sung cột `slack_user_id` (varchar, nullable — ví dụ `U0123456789`) trên bảng `users` hoặc `workspace_member` để định tuyến DM trực tiếp.
3. **Bảng `notification_logs`:** Lưu lịch sử gửi gồm `id`, `workspace_id`, `recipient_user_id`, `event_type`, `dedup_key` (unique có điều kiện để chống spam cho `TASK_OVERDUE`, `CHECKPOINT_DUE_SOON` và `CHECKPOINT_OVERDUE`), `target_channel`, `status` (`SENT` / `FAILED` / `SKIPPED`, thêm `PENDING` khi đang gửi và `UNKNOWN` khi chưa xác định Slack đã nhận), `error_message`, `created_at`.
4. **Quy tắc định tuyến (Routing):**
   - Nếu `slack_enabled = false` hoặc chưa cấu hình `SLACK_BOT_TOKEN` → bỏ qua an toàn (`SKIPPED`), không báo lỗi.
   - Gửi cá nhân: Nếu người nhận có `slack_user_id` → gọi Slack API `chat.postMessage` tới `slack_user_id` (DM). Nếu không có → gửi vào `slack_channel_id` của Workspace (kèm tên người nhận).
   - Gửi toàn nhóm (Checkpoint): Gửi vào `slack_channel_id` của Workspace.
5. **API mới (chỉ TL của Workspace được gọi các API cấu hình/test):**
   - `GET /api/workspaces/{workspaceId}/notifications/settings` — lấy cấu hình Slack + danh sách `slack_user_id` thành viên + 20 log gửi gần nhất.
   - `PUT /api/workspaces/{workspaceId}/notifications/settings` — bật/tắt Slack, cập nhật `slack_channel_id` và `slack_user_id` của các thành viên.
   - `POST /api/workspaces/{workspaceId}/notifications/test` — bắn ngay 1 tin nhắn thử nghiệm vào kênh chung (hoặc DM) để xác nhận kết nối.
   - `POST /api/workspaces/{workspaceId}/notifications/check-deadlines` — quét ngay cả ba sự kiện nhóm B trong Workspace đang chọn. Body tùy chọn `{"forceResend":true}`; thiếu body, thiếu cờ hoặc `false` đều chống trùng. Trả số lượt gửi thành công, trùng, bỏ qua và lỗi theo đích gửi.

## 5. Thiết kế giao diện Frontend (Angular + NG-ZORRO)
Giữ đúng phong cách **Trắng–Xanh (90-10)**, nền `#f5f7fa`, card trắng `#ffffff`, điểm nhấn `#108ee9`, responsive Desktop & Mobile:
- Đặt thêm 1 thẻ (Card) **"Cấu hình Thông báo Slack"** trong màn **Members / Cài đặt Workspace** (chỉ hiển thị cho **TL** — không thêm mục mới phá vỡ 5 mục Sidebar hiện tại):
  1. Công tắc bật/tắt thông báo Slack + ô nhập `Slack Channel ID`.
  2. Cột/ô chỉnh sửa nhanh `Slack User ID` cho từng thành viên trong danh sách để hỗ trợ DM trực tiếp.
  3. 2 nút thao tác rõ ràng: **"Gửi tin nhắn test"** và **"Quét & gửi cảnh báo hạn chót ngay"**, có thông báo kết quả (toast/alert) rõ ràng.
  4. Cạnh nút quét có checkbox **“Bỏ qua chống trùng (Chế độ Demo)”**, mặc định bỏ chọn. Chỉ lần bấm quét thủ công của TL mới dùng giá trị này. Mỗi lần TL chủ động gửi lại đều có log nhận diện chế độ Demo. Scheduler luôn dùng chống trùng.
  5. Bảng gọn hiển thị lịch sử gửi thông báo gần đây (Trạng thái dùng badge pastel: `Đã gửi`, `Thất bại`, `Bỏ qua`).

## 6. Kịch bản demo trực tiếp cho khách hàng

Nạp Workspace **Hanare Demo - Slack Alert** bằng một script độc lập chạy trong Supabase SQL Editor, tham khảo `.scratch/supabase_demo_realistic.sql`. Script gồm một câu lệnh `DO $$ ... END $$;`, dùng chung một mốc `now()` và chạy lại được. Chỉ thao tác trên dữ liệu demo chuyên biệt. Cấp sẵn một TL và hai Member có thể đăng nhập. Thiết lập ID Slack thật trong Members sau khi seed.

| Dữ liệu lúc nạp | Thao tác và kết quả khách nhìn thấy |
| --- | --- |
| Một checkpoint `OPEN` còn 4 giờ, 2 task chưa hoàn thành | Quét thấy `CHECKPOINT_DUE_SOON` trong kênh chung, có thời gian còn lại và số 2. |
| Một checkpoint `OPEN` quá hạn 3 giờ, 2 task chưa hoàn thành | Quét thấy `CHECKPOINT_OVERDUE` trong kênh chung, có thời gian trễ và số 2. Kịch bản vẫn quét lại được sau một nhịp scheduler. |
| Hai task đã quá hạn trong kỳ trễ, thuộc hai Member khác nhau | A có Slack User ID nhận DM và nhóm có bản tin. B để trống ID, kênh nhóm nhận một bản fallback ghi tên B. |
| Một task `APPROVED/SUBMITTED` có lần nộp mới nhất ở kỳ đã chốt | TL mở Nghiệm thu, chọn `ACCEPTED` hoặc `FIX_REQUIRED` (nhập nhận xét và hạn xử lý mới). Người phụ trách nhận `TASK_REVIEW_FEEDBACK`. |
| Một task `APPROVED/IN_PROGRESS` thuộc Member, hạn trong kỳ đang mở | Member nộp kết quả và link minh chứng. TL nhận `TASK_SUBMITTED`. |

Trong UI tạo/sửa Checkpoint và Task của Workspace demo, TL có thể chọn ngày **và giờ/phút**, hoặc chọn nhanh hạn sau vài giờ. Dữ liệu nhập nhanh dành cho buổi demo phải tách khỏi quyền quản lý task và lịch tuần ở Workspace nghiệp vụ. Cùng một cảnh còn đủ điều kiện, hai lần quét bình thường chỉ gửi một lượt. Hai lần TL chủ động chọn chế độ Demo đều gửi được, không cần xóa DB. Cờ này chỉ bỏ qua chống trùng, vẫn kiểm tra quyền TL, trạng thái nghiệp vụ, cấu hình Slack và đích gửi.

## 7. Tiêu chí nghiệm thu (Acceptance Criteria)
- [ ] Gửi được tin nhắn Slack thật (qua `chat.postMessage`) khi cung cấp `SLACK_BOT_TOKEN` hợp lệ; khi không có token thì app vẫn chạy ổn định, không vỡ bất kỳ test Phase 1–3 nào.
- [ ] Unit test & Integration test (mock HTTP client của Slack) phủ đủ: `TASK_REVIEW_FEEDBACK`, `TASK_SUBMITTED`, `SUPPORT_HANDOFF`, `TASK_OVERDUE`, `CHECKPOINT_DUE_SOON`, `CHECKPOINT_OVERDUE`, cơ chế fallback từ DM sang Channel, cơ chế chống gửi trùng `dedup_key`, và phân quyền chỉ TL mới sửa/test được cấu hình.
- [ ] Backend test (`./mvnw test`) và Frontend build/test (`npm run build && npm test`) pass 100%.
- [ ] Seed tại thời điểm trình diễn tạo đúng hai kỳ cảnh báo, hai task quá hạn, một bài duyệt được và một task nộp được theo luồng thật.
- [ ] Quét thường, quét lại, hai lần `forceResend=true` rồi chạy scheduler cho kết quả đúng theo từng đích gửi. Kỳ đã đóng hoặc hết tồn đọng không phát `CHECKPOINT_OVERDUE`.
- [ ] Playwright desktop/mobile kiểm tra nhập và sửa hạn trong vài giờ, checkbox mặc định, phân quyền TL và kết quả quét trên màn Members.

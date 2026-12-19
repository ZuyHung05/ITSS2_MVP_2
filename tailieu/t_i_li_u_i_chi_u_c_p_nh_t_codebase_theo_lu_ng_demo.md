# HANARE — Tài Liệu Đối Chiếu Codebase & Cập Nhật Theo Luồng Demo

> **Mục đích tài liệu:** Cung cấp cho AI Agent / Codex để đọc toàn bộ codebase hiện tại (FE + BE), đối chiếu với yêu cầu thực tế của buổi Demo cuối kỳ, sau đó tự động chia các ticket nhỏ (BE & FE) và cập nhật dần từ code cũ sang code mới.  
> **Ngôn ngữ bắt buộc:** Toàn bộ tài liệu, comment nghiệp vụ và **nhãn hiển thị trên giao diện (UI) đều giữ nguyên sử dụng Tiếng Việt** ngắn gọn, dễ quan sát.

---

## 1. Chỉ Dẫn Thực Thi Dành Cho Codex

Khi nhận tài liệu này, hãy thực hiện theo đúng 4 bước sau:

1. **Quét và đọc codebase hiện tại:** Kiểm tra cấu trúc thư mục, schema database, các API hiện có ở Backend và các màn hình/component hiện có ở Frontend.
2. **Đối chiếu Gap (Code cũ vs Yêu cầu Demo mới):** Lập danh sách rõ ràng những gì *đã có và dùng lại được*, những gì *cần chỉnh sửa (Delta)* và những gì *cần bổ sung mới*. **Không đập đi xây lại toàn bộ**; ưu tiên tận dụng tối đa code và kiến trúc sẵn có.
3. **Chia nhỏ thành các Ticket độc lập:** Chia thành các ticket BE và FE nhỏ, rõ đầu vào/đầu ra, đảm bảo mỗi ticket chạy được độc lập và không phá vỡ các luồng nền tảng đang chạy ổn.
4. **Ưu tiên chức năng & độ rõ ràng thị giác trước:** Làm chạy mượt 100% luồng nghiệp vụ và dữ liệu seed Demo trước; phần làm đẹp UI chi tiết sẽ tinh chỉnh dần ở các bước sau.

---

## 2. Nguyên Tắc Thiết Kế Giao Diện Cho Demo (Ít Chữ — Nhìn 1 Giây Hiểu Ngay)

Mục tiêu của giao diện Demo là giúp người xem ngồi từ xa vẫn nắm ngay được trạng thái nhóm và ý nghĩa chức năng mà không phải đọc nhiều chữ:

* **Tối giản chữ trên màn hình:** Không hiển thị các đoạn văn mô tả dài trên Dashboard và danh sách thẻ. Thay thế bằng **con số lớn**, **nhãn trạng thái ngắn (1–4 từ tiếng Việt)** và **màu sắc trực quan**.
* **Hệ thống màu sắc nhất quán toàn ứng dụng:**
  * **Xanh lá (Ổn định / Đúng tiến độ / Đã xong):** Chữ `#15803D`, nền pastel `#DCFCE7`, viền `#22C55E`.
  * **Vàng cam (Cần chú ý / Hơi chậm / Còn việc):** Chữ `#B45309`, nền pastel `#FEF3C7`, viền `#F59E0B`.
  * **Đỏ (Nguy cơ / Chậm nhiều / Quá hạn / Báo động đỏ):** Chữ `#B91C1C`, nền pastel `#FEE2E2`, viền `#EF4444`.
  * **Xanh dương / Tím nhạt (Điểm đóng góp `+10%` / Chờ duyệt):** Làm nổi bật riêng để mắt người xem bắt ngay con số `%` điểm ở Solution 2.
* **Bố cục thoáng rộng:** Ưu tiên lưới 2–3 thẻ hoặc danh sách 1 cột rõ ràng, số liệu chính dùng font lớn (`24px–36px`), tối đa 3–4 thông tin trên mỗi thẻ.

---

## 3. Các Điểm Thay Đổi Bắt Buộc So Với Code / Đặc Tả Cũ (Delta)

Hãy đối chiếu kỹ 5 thay đổi này với codebase cũ để cập nhật cho khớp kịch bản Demo:

1. **Dashboard bỏ `%` tiến độ phức tạp:** Thay bằng **1 biểu tượng vòng tròn / cục pin trạng thái chung 3 mức** (`Đúng tiến độ` / `Hơi chậm` / `Rất chậm`) kết hợp với **số lượng task tuần này còn lại** và **số lượng task tồn đọng (quá hạn)** của từng thành viên.
2. **Nộp kết quả hỗ trợ Ảnh bằng chứng:** Khi thành viên nộp task, cho phép chọn/tải ảnh kết quả kèm xem trước (preview). Khi Trưởng nhóm (TL) duyệt, hiển thị trực tiếp ảnh kết quả đó ngay trong popup duyệt.
3. **Member tự bấm `Cần giúp đỡ` → đẩy thẳng lên Workspace hỗ trợ:** Bỏ bước chờ TL xác nhận trung gian đối với luồng thành viên chủ động báo khó để Demo gọn trong 1 cú click. Hệ thống tự động **ẩn lý do cá nhân**, chỉ công khai thông tin task + `%` điểm lên Workspace chung và **gửi thông báo Slack** ngay lập tức.
4. **Member tự nguyện nhận task → nhận việc ngay:** Khi thành viên khác bấm `Nhận hỗ trợ`, hệ thống chuyển ngay người phụ trách hiện tại của **chính task gốc** sang người nhận và đưa vào `Việc của tôi` (không cần bước quay lại máy TL duyệt chọn người giúp), nhưng **chưa cộng điểm ngay** — gắn nhãn `Chờ duyệt — chưa tính điểm`.
5. **Điểm `%` dùng số nguyên tròn & có API Reset Demo:** Toàn bộ điểm task dùng số tròn đẹp (ví dụ `10%`, tuyệt đối không để số lẻ như `3.33%`). Bắt buộc bổ sung nút/API **Reset dữ liệu Demo** để đưa database về nguyên trạng khởi điểm Tuần 6 chỉ bằng 1 click giữa các lần chạy thử.

---

## 4. Dữ Liệu Seed Chuẩn Cho Kịch Bản Demo (Tuần 6 / 10)

Khởi tạo sẵn 1 dự án nhóm kéo dài **10 tuần** (hiện tại đang ở **Tuần 6**, checkpoint tuần 6 đang mở), gồm **5 thành viên**, tổng quỹ điểm cố định **100%** (phân công gốc **20% / người**):

| Thành viên | Vai trò | Trạng thái đầu Demo | Đã hoàn thành (`DONE`) | Task tuần 6 (chưa nộp) | Task tồn đọng (quá hạn) | Quỹ gốc |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: |
| **Minh** | `TL` | **Xanh** (`Còn 0`) | 2 task (`20%`) | 0 | 0 | **20%** |
| **Lan** | `MEMBER` | **Vàng nhạt** (`Còn 1`) | 1 task (`10%`) | **1 task (`10%`)** — dùng để nộp kèm ảnh | 0 | **20%** |
| **Hoàng** | `MEMBER` | **Xanh** (`Còn 0`) | 2 task (`20%`) | 0 | 0 | **20%** |
| **Nam** | `MEMBER` | **Vàng** (`Còn 1`) | 1 task (`10%`) | **1 task (`10%`)** — dùng để bấm `Cần giúp đỡ` | 0 | **20%** |
| **Hải** | `MEMBER` | **Đỏ (Báo động đỏ)** | 0 (`0%`) | 0 | **2 task (`10%` + `10%`)** — bỏ lỡ 2 checkpoint | **20%** |
| **TỔNG** | 5 người | **Nhóm: `Hơi chậm` (Vàng)** | **60% đã xác nhận** | **20%** | **20%** | **100%** |

*Quy tắc bất biến về điểm:* Tổng quỹ điểm toàn dự án luôn bằng **100%**. Khi Lan nộp và được TL duyệt task tuần 6, Lan đạt `20%` (`Còn 0`). Khi Lan nhận thêm task `10%` của Nam, điểm đã xác nhận vẫn là `20%` và hiển thị `+10%` ở mục `Chờ duyệt`. Chỉ khi TL duyệt `DONE`, Lan mới lên `30%` và Nam giữ `10%`.

---

## 5. Đặc Tả Chi Tiết 6 Luồng Demo (FE + Cơ Chế BE)

### Luồng 1: Màn hình Chọn tài khoản nhanh (Quick Login)
* **Mục tiêu:** Mở sẵn màn hình hiển thị đủ 5 thành viên (**Minh - TL, Lan, Hoàng, Nam, Hải**) để giới thiệu bối cảnh và bấm vào thẳng tài khoản mà không cần gõ mật khẩu.
* **FE:** Lưới 5 thẻ đơn giản (Tên + Vai trò `Trưởng nhóm` / `Thành viên` + nút vào nhanh) và 1 nút nhỏ `Reset Demo` ở góc dưới.
* **BE:** Endpoint đăng nhập nhanh theo tài khoản demo (hỗ trợ mở song song 3 cửa sổ trình duyệt độc lập cho **Minh**, **Lan**, **Nam**) + API `POST /api/demo/reset` chạy lại dữ liệu seed chuẩn ở Mục 4.

### Luồng 2: Team Dashboard (Solution 1 — Giải quyết cảm xúc lo lắng)
* **Mục tiêu:** Mở vào nhìn 1 giây biết ngay tiến độ chung cả nhóm và tình trạng từng người mà không phải nhắn tin dò hỏi.
* **FE:**
  * **Phần trên cùng (Trạng thái cả nhóm):** 1 biểu tượng **vòng tròn tiến độ / cục pin** cỡ lớn với 3 mức màu rõ rệt: `Đúng tiến độ` (Xanh), `Hơi chậm` (Vàng — trạng thái đầu Demo), `Rất chậm` (Đỏ).
  * **Phần bên dưới (Danh sách 5 thành viên):** Mỗi thẻ chỉ hiển thị 4 thông tin: Tên + Màu trạng thái (`Xanh / Vàng / Đỏ`) + **Số lớn `Còn lại tuần này`** + **Nhãn `Tồn đọng / Quá hạn`** nếu > 0 (riêng Hải nền đỏ pastel + nhãn `Bỏ lỡ 2 kỳ • Trễ 2 task`).
* **BE:** API `GET /api/workspaces/{id}/dashboard` tính toán tự động trạng thái tổng (`ON_TRACK` / `SLIGHT_DELAY` / `CRITICAL`) và số lượng task còn lại / quá hạn của từng thành viên từ database. **Chỉ task đã ở trạng thái `DONE` (được TL duyệt) mới giảm số task còn lại.**

### Luồng 3: Nộp minh chứng bằng ảnh → TL duyệt → Dashboard nhảy `1 → 0`
* **Bước 3A — Vai Lan:**
  * **FE:** Từ Dashboard hoặc danh sách việc tuần này, bấm vào **1 task còn lại** mở popup nộp bài gồm: Tên task, ô tải/chọn **hình ảnh kết quả** (hiện ảnh xem trước ngay), ghi chú ngắn (tùy chọn) và nút `Nộp kết quả`.
  * **BE:** API `POST /api/tasks/{taskId}/submit` lưu ảnh (`evidence_image_url`), đổi trạng thái task sang `SUBMITTED`. Số task còn lại của Lan trên Dashboard **vẫn giữ nguyên là `1`** (kèm nhãn `Chờ duyệt`).
* **Bước 3B — Vai TL Minh:**
  * **FE:** Mở hàng đợi duyệt (hoặc bấm vào thẻ của Lan có nhãn `Chờ duyệt`) → popup Review hiển thị **ảnh kết quả cỡ lớn** + 2 nút `Duyệt (Đạt)` (Xanh) và `Trả lại (Cần sửa)` (Đỏ).
  * **BE:** API `POST /api/tasks/{taskId}/review` (`decision = APPROVED`): trong 1 transaction, cập nhật `status = DONE`, cộng điểm xác nhận `+10%` cho Lan (ràng buộc chống cộng trùng theo `task_id`), cập nhật số task còn lại của Lan về **`0`**.
  * **Hiệu ứng FE:** Quay lại Dashboard thấy ngay thẻ của Lan nhảy từ **`1 → 0`** và chuyển sang màu **Xanh lá**.

### Luồng 4: Đẩy Task lên Workspace Hỗ Trợ + Thông Báo Slack (Solution 2)
* **Nhánh 4A — Nam tự bấm `Cần giúp đỡ`:**
  * **FE:** Tại `Việc của tôi` của Nam, mỗi task chưa `DONE` có nút `Cần giúp đỡ` màu vàng cam. Bấm vào hiện hộp xác nhận ngắn (Tên task, Deadline, Điểm `10%`, chú thích *không công khai lý do cá nhân*) → bấm xác nhận.
  * **BE:** API `POST /api/tasks/{taskId}/help-request` (cho phép người phụ trách gọi): kiểm tra task chưa `DONE` và chưa có yêu cầu `OPEN` → tạo bản ghi hỗ trợ `OPEN` gắn với `task_id` gốc → **bắn Slack Webhook** tới kênh nhóm gồm: Tên task, Deadline, Điểm `+10%` và link mở Workspace.
* **Nhánh 4B — TL Minh đẩy task của Hải (báo động đỏ):**
  * **FE:** Trên Dashboard TL, bấm vào thẻ **Đỏ** của Hải → danh sách task ưu tiên **task quá hạn lên đầu (nền đỏ pastel + nhãn `Quá hạn`)**, task `DONE` ở cuối. Mỗi task quá hạn có nút `Đưa lên Workspace`.
  * **BE:** API `POST /api/tasks/{taskId}/publish-support` (kiểm tra quyền `TL`): tạo bản ghi hỗ trợ `OPEN` cho task của Hải với mức điểm cố định `10%` → **bắn Slack Webhook** thông báo cho cả nhóm.

### Luồng 5: Slack → Support Workspace → Xem `+10%` Điểm & Tự Nguyện Nhận
* **Slack:** Hiển thị rõ tin nhắn thông báo mới nhất của Nam và Hải kèm tên task, deadline và `+10%`.
* **FE Support Workspace (Vai Lan):**
  * **Danh sách:** Dạng lưới thẻ gọn, mỗi thẻ chỉ hiển thị: Tên task · Độ khó (nhãn màu) · Deadline · **Nhãn điểm `+10%` cỡ lớn** · Trạng thái `Đang cần hỗ trợ`.
  * **Chi tiết Task:** Khi bấm vào 1 task, hiển thị: Nội dung / Đầu ra cần làm · Deadline · **Khung nổi bật `+10% điểm đóng góp` kèm chú thích nhỏ `(Cộng sau khi TL duyệt)`** · Nút chính `Nhận hỗ trợ`.
* **BE:** API `POST /api/support-requests/{requestId}/claim` (dùng transaction + lock bản ghi task để tránh 2 người nhận trùng):
  1. Đổi `current_assignee_id` của **chính task gốc** sang Lan (giữ nguyên `task_id` và `original_assignee_id`, không nhân bản task).
  2. Chuyển yêu cầu hỗ trợ sang `CLAIMED`.
  3. Đưa task vào `Việc của tôi` của Lan kèm nhãn `Task hỗ trợ`.
  4. **Chưa cộng vào điểm đã xác nhận của Lan**; chỉ hiển thị `+10%` ở mục điểm chờ duyệt.

### Luồng 6: Màn hình Điểm Đóng Góp (`Đóng góp của tôi`)
* **FE:** Hiển thị 2 con số lớn ở trên cùng: **`Điểm đã xác nhận` (`20%`)** và **`Điểm chờ duyệt` (`+10%`)**. Bên dưới là danh sách lịch sử ngắn gọn (các task đã hoàn thành + task mới nhận hỗ trợ mang nhãn `Chờ duyệt — chưa tính điểm`).
* **BE:** API `GET /api/workspaces/{id}/contributions/me` trả về điểm đã xác nhận từ sổ điểm (`point_ledger`) và tổng điểm `P_t` của các task đang làm / chờ duyệt.

---

## 6. Khung Gợi Ý Chia Ticket Cho Codex

Codex hãy đối chiếu với codebase hiện có, bỏ qua các phần đã đáp ứng và tạo ticket thực thi cho các phần còn thiếu/cần sửa theo khung dưới đây:

### Nhóm Backend (BE)
* **`BE-01` — Dữ liệu Seed Tuần 6/10 & API Reset Demo:** Tạo/cập nhật seed đúng 5 thành viên (Minh, Lan, Hoàng, Nam, Hải) với quỹ tròn `100%` (mỗi task `10%`) và endpoint `POST /api/demo/reset`.
* **`BE-02` — API Team Dashboard:** Trả về `teamHealth` 3 mức (`ON_TRACK` / `SLIGHT_DELAY` / `CRITICAL`) cùng `thisWeekRemaining`, `overdueCount`, `missedCheckpoints` cho từng thành viên (chỉ tính giảm khi task `DONE`).
* **`BE-03` — Nộp ảnh bằng chứng & Duyệt nguyên tử:** Hỗ trợ upload/lưu `evidence_image_url` ở API nộp task; cập nhật API TL duyệt `APPROVED` đổi `status = DONE`, ghi điểm vào ledger (chống cộng trùng) và cập nhật lại số task còn lại.
* **`BE-04` — Đẩy Task lên Support Workspace & Slack Webhook:** Hoàn thiện API cho Member tự bấm `Cần giúp đỡ` (`help-request`) và TL đẩy task quá hạn (`publish-support`); không lộ ghi chú riêng tư; tích hợp gửi thông báo qua Slack Webhook.
* **`BE-05` — Tự nguyện nhận Task & API Điểm đóng góp:** Hoàn thiện API `claim` (chuyển người phụ trách trên chính task gốc, có lock chống trùng, chưa cộng điểm ngay) và API `contributions/me` tách rõ `Điểm đã xác nhận` vs `Điểm chờ duyệt`.

### Nhóm Frontend (FE)
* **`FE-01` — Màn hình Chọn vai nhanh (Quick Login) & Nút Reset Demo:** Hiển thị 5 thẻ thành viên tiếng Việt, bấm vào mở thẳng Dashboard, hỗ trợ chạy song song 3 cửa sổ.
* **`FE-02` — Team Dashboard tối giản chữ:** Vòng tròn/pin trạng thái 3 mức ở đầu trang + 5 thẻ thành viên với màu Xanh/Vàng/Đỏ, số `Còn lại` lớn và nhãn `Tồn đọng/Quá hạn`.
* **`FE-03` — Popup Nộp ảnh & Popup TL Duyệt ảnh:** Cho phép Lan tải/xem trước ảnh và nộp; cho phép TL Minh xem ảnh lớn và bấm `Duyệt`, quay lại Dashboard thấy số của Lan nhảy `1 → 0` ngay lập tức.
* **`FE-04` — Luồng bấm `Cần giúp đỡ` (Nam) & Quản lý task báo động đỏ (TL Minh):** Nút `Cần giúp đỡ` 1 click đẩy thẳng Workspace cho Nam; danh sách task của Hải trong Dashboard TL đưa task quá hạn (đỏ pastel) lên đầu kèm nút `Đưa lên Workspace`.
* **`FE-05` — Support Workspace & Chi tiết Task (`+10%`):** Lưới thẻ gọn nổi bật `+10%`, màn hình chi tiết hiển thị rõ phạm vi, deadline, `+10% (Cộng sau khi TL duyệt)` và nút `Nhận hỗ trợ`.
* **`FE-06` — Màn hình `Đóng góp của tôi`:** Hiển thị 2 thẻ số lớn (`Điểm đã xác nhận` và `Điểm chờ duyệt`) cùng lịch sử ngắn gọn.
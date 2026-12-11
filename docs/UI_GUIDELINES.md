# HANARE — Frontend UI/UX Design Guidelines

> **Đối tượng áp dụng:** Frontend Developers, QA & AI Reviewers.  
> **Phong cách chuẩn:** **Trắng – Xanh dương `#108ee9` chuẩn Ant Design (NG-ZORRO)** tiết chế màu sắc, thoáng mắt, cân đối bố cục và **không rập khuôn kiểu CRUD hành chính cũ**.  
> **Nguồn nghiệp vụ đối chiếu:** [`docs/requirements/01_workspace_supabase.md`](./requirements/01_workspace_supabase.md), [`docs/requirements/02_solution1_core.md`](./requirements/02_solution1_core.md), [`docs/requirements/03_solution2_core.md`](./requirements/03_solution2_core.md).  
> **Mẫu tham chiếu thị giác:** [`docs/ui-reference/team-dashboard-tl.html`](./ui-reference/team-dashboard-tl.html), [`docs/ui-reference/my-tasks-drawer.html`](./ui-reference/my-tasks-drawer.html).

---

## 1. Triết lý thiết kế: Tiết chế Màu sắc & Cân đối Bố cục

HANARE áp dụng ngôn ngữ thiết kế **Ant Design / NG-ZORRO thực tế**: bề mặt trắng sạch, đường viền rõ ràng, khoảng thở đều tay, và tiết chế tối đa mảng màu lớn để người dùng quét dữ liệu dài giờ không bị mỏi mắt.

### 1.1. Tông màu chủ đạo (Trắng – Xanh dương `#108ee9`)

| Thành phần | Mã màu / Token chuẩn | Quy cách sử dụng |
|---|---|---|
| **Nền trang (Canvas)** | `#f5f7fa` (`bg-[#f5f7fa]`) | Nền tổng thể phía sau mọi card, bảng và vùng nội dung chính. |
| **Bề mặt nội dung (Surface)** | `#ffffff` (`bg-white`) + viền mảnh `#e8e8e8` (`border-[#e8e8e8]`) | Toàn bộ Card KPI, Thẻ Member, Bảng dữ liệu, Sidebar, Modal, Slide-over Drawer. |
| **Xanh dương chủ đạo (Primary)** | `#108ee9` (hover `#36a3f7`, active `#0b75c4`, nền nhạt `#edf7ff`, viền nhạt `#91d5ff`) | Nút `Primary`, tag vai trò (`TL` / `Member`), thẻ Member đang chọn (viền `#108ee9`), mục Sidebar đang active, link, tiêu đề nhóm và viền focus ô nhập liệu. |
| **Chữ phân cấp** | Chính `#262626` · Phụ `#595959` · Mờ/DONE `#8c8c8c` | Tương phản chuẩn WCAG AA trên nền trắng; luôn dùng `tabular-nums` cho ngày giờ, deadline, `%` tiến độ và điểm `P_t`. |

### 1.2. Quy tắc Tiết chế màu (Chống đau mắt)

- **CẤM đổ nền pastel kín cả thẻ Member** hay đổ nền màu đậm kín cả mảng lớn trên Dashboard.
- **Thẻ Member luôn dùng nền trắng sạch `#ffffff`** viền `#e8e8e8`, chỉ dùng **thanh viền trái `3px`** (`border-l-[3px]`) kết hợp **chấm tròn trạng thái nhỏ (`6px–8px`)** màu đỏ/vàng/xanh và nhãn chữ gọn để báo mức độ rủi ro.
- **Thẻ Member đang được chọn (Active):** Dùng viền xanh dương `#108ee9` (`border-[#108ee9] ring-1 ring-[#108ee9]/20`) trên nền trắng/xanh siêu nhạt `#f7fbff`.
- **Hàng trong bảng task:** Giữ nền trắng `#ffffff` làm chủ đạo; với task `Quá hạn` hoặc `Cần hỗ trợ`, chỉ nhấn bằng **vạch trái `3px`** / **chấm tròn nhỏ** + **tên task đỏ pastel** (cho task quá hạn ở góc nhìn TL) và **Badge pastel gọn** — không đổ mảng nền màu đậm lên toàn bộ hàng bảng.

### 1.3. Quy tắc Cân đối bố cục & KHÔNG rập khuôn CRUD

- **Không trên chật dưới trống:** Giữ nhịp padding/margin thoáng đồng đều (`space-y-5`, card padding `16px–20px`, table container rộng rãi có thanh phân trang gọn ở đáy).
- **Gộp Tiến độ chung thành 1 thanh KPI gọn:** Trên `Team Dashboard`, toàn bộ phần Tiến độ chung gộp vào **1 thanh card trắng duy nhất** gồm Progress bar bên trái + **3 số liệu chính** (`Quá hạn`, `Cần hỗ trợ`, `Chờ TL duyệt`) tách cột gọn bên phải.
- **CẤM** biến mọi màn hình thành khối form tìm kiếm 6 ô kiểu ERP/CRUD hành chính cũ. Chỉ dùng **1 dòng filter ngang gọn (2–3 lọc thiết yếu)** ở màn cần lọc như `My Tasks` hoặc `Members`.
- **Quy tắc 3 giây đầu (3-Second Visual Hierarchy):** Trong 3 giây đầu phải nhận diện ngay: *(1) Đang ở màn hình & kỳ checkpoint nào*, *(2) Tiến độ nhóm & thành viên/task rủi ro cao nhất*, *(3) Hành động chính cần bấm*. Không mascot, không biểu đồ thừa.

---

## 2. Hệ thống Nút bấm, Bảng gọn & Modal 2 cột (Ant Design / NG-ZORRO)

### 2.1. Phân cấp nút bấm (Bo góc nhẹ `4px–6px`)

| Loại nút | Styling chuẩn | Khi nào dùng |
|---|---|---|
| **Primary** | `bg-[#108ee9] hover:bg-[#36a3f7] text-white border border-transparent rounded-[4px]` | Hành động chính duy nhất mỗi vùng: `Nghiệm thu`, `Báo cáo Checkpoint tuần`, `Nộp kết quả`, `Nộp lại kết quả`, `Gửi TL duyệt`, `Xác nhận đăng`. |
| **Default (Phụ)** | `bg-white hover:border-[#108ee9] hover:text-[#108ee9] text-[#262626] border border-[#d9d9d9] rounded-[4px]` | Hành động phụ: `+ Tạo task`, `Duyệt kế hoạch`, `Lưu nháp`, `Hủy`. |
| **Danger** | `bg-white hover:bg-rose-50 text-rose-600 border border-rose-300 rounded-[4px]` | Thao tác hủy lời mời, từ chối, trả lại yêu cầu sửa. |
| **Warning / Help** | `bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-[4px]` | Nút `Cần giúp đỡ` (gửi riêng TL) bên trong Drawer. |
| **ONLY_ICON (Trong bảng)** | `w-7 h-7 rounded-[4px] text-[#595959] hover:text-[#108ee9] hover:bg-[#edf7ff]` kèm tooltip rõ ràng | Thao tác nhanh trên từng dòng bảng (căn giữa/phải gọn, giống chuẩn nút icon NG-ZORRO). |

### 2.2. Chuẩn Bảng có viền gọn (`size: small`) & Làm sạch cột Thao tác

- **Cấu trúc bảng:** Khung nền trắng `#ffffff`, viền `#e8e8e8`, bo góc `6px`, header `#fafafa` (`12px font-semibold text-[#595959]`, viền dưới `#e8e8e8`), kẻ dòng mảnh `#f0f0f0`, padding gọn `py-2.5 px-4`, hover dòng `hover:bg-[#f7fbff]`.
- **Thanh phân trang gọn ở đáy bảng:** Luôn đặt thanh footer bảng gồm tổng số bản ghi (`Hiển thị 1–6 / 6 task`) bên trái + bộ chọn kích thước trang gọn (`10 / trang`) và nút số trang vuông `28px×28px` (trang active viền & chữ `#108ee9`) bên phải.
- **Làm sạch cột Thao tác trên `Team Dashboard (TL)`:**
  - **CẤM lặp nút chữ `"Đưa lên Workspace"` ở mọi dòng** gây nặng và rối cột phải.
  - Dòng trạng thái **`Chờ TL duyệt` (`SUBMITTED`)**: hiển thị nút Primary xanh dương gọn **`Nghiệm thu`** (kèm icon mắt xem nhanh nếu cần).
  - Các dòng khác: chỉ dùng **nút icon gọn (`ONLY_ICON`) kèm tooltip**:
    - Icon **con mắt**: tooltip `"Xem chi tiết"` (mọi dòng).
    - Icon **đẩy lên / chia sẻ** *(chỉ trên task chưa `DONE` và không phải `SUBMITTED`)*: tooltip `"Đưa lên Support Workspace"`.
- **Thống nhất cột Thao tác trên bảng `My Tasks`:**
  - Cuối mỗi dòng chỉ dùng **1 icon con mắt (`Xem chi tiết`)** kèm tooltip `"Xem chi tiết / Nộp kết quả"`. **CẤM** dùng nhiều loại icon khác nhau hoặc nút/nhãn `"Đang mở"`.

### 2.3. Chuẩn Form & Modal 2 cột thoáng

Áp dụng cho Modal tạo/sửa task (`M1`), tạo Workspace (`W1`), xác nhận `Đưa lên Workspace`:
- Modal nền trắng `#ffffff`, bo góc `6px`, viền `#e8e8e8`, rộng `600px–680px` trên desktop, chia **2 cột thoáng** với gutter `16px–20px` (`grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4`) cho các trường ngắn (Module, Độ khó, Ngày bắt đầu, Deadline) và full-width (`sm:col-span-2`) cho Tên task, Mô tả, Tiêu chí nghiệm thu.
- **Trường bắt buộc:** Dấu `*` đỏ (`text-rose-500`) ngay cạnh nhãn field.
- **Lỗi validation inline:** Hiển thị ngay dưới ô nhập lỗi bằng `text-xs text-rose-600` + viền `border-rose-400`; không xóa dữ liệu đang nhập khi báo lỗi.

---

## 3. Nguyên tắc Progressive Disclosure (Chống rối chữ)

Đây là nguyên tắc **bắt buộc cao nhất** nhằm đảm bảo mọi danh sách luôn sạch và quét được trong 3 giây.

### 3.1. Giới hạn hiển thị trên danh sách (Tối đa 4–5 thông tin/dòng)

Trên mọi màn hình danh sách (**Team Dashboard**, **Member Task List**, **My Tasks**, **Support Workspace**), mỗi dòng/card task chỉ chứa **tối đa 4–5 thông tin gọn**:

| # | Trường thông tin | Quy cách hiển thị |
|---|---|---|
| 1 | **Tên task** | 1 dòng duy nhất (`truncate` khi vượt độ rộng). Cho phép gắn tối đa 1 tag siêu ngắn (`Nhận làm thay`) với task chuyển từ Solution 2. |
| 2 | **Badge độ khó** | 1 tag vuông bo nhẹ `4px`: `HARD`, `MEDIUM`, hoặc `EASY` theo bảng màu pastel. |
| 3 | **Badge trạng thái** | 1 tag ngắn (`Quá hạn`, `Cần hỗ trợ`, `Cần sửa`, `Chờ TL duyệt`, `Đang làm`, `DONE`, `Đang tìm người`…). Ngoại lệ duy nhất có 2 tag: task **vừa Quá hạn vừa Cần hỗ trợ**. |
| 4 | **Deadline** *(hoặc + `P_t` ở Support Workspace)* | Gọn dạng `12/12 · 23:59` hoặc `Trễ 2d`. Ở **Support Workspace**, hiển thị thêm chip `P_t: +10%`. |
| 5 | **Thao tác gọn** | Trên `Team Dashboard (TL)`: nút `Nghiệm thu` cho dòng `Chờ TL duyệt`; các dòng khác chỉ dùng cụm icon gọn kèm tooltip (`Xem chi tiết`, `Đưa lên Workspace`). Trên `My Tasks`: thống nhất 1 icon con mắt kèm tooltip `"Xem chi tiết / Nộp kết quả"`. Trên `Support Workspace`: nút `Xem & Hỗ trợ`. |

### 3.2. Danh sách CẤM hiển thị trực tiếp trên dòng/card

Tuyệt đối **KHÔNG** đổ các nội dung sau ra danh sách/bảng:
- Mô tả công việc dài (`description`) — danh sách dạng bảng/hàng là `0` dòng mô tả; card (nếu dùng) **tuyệt đối không quá 2 dòng phụ**.
- Tiêu chí nghiệm thu / Đầu ra mong đợi (`acceptance_criteria`).
- Link minh chứng, lịch sử các lần nộp bài cũ.
- Comment/nhận xét trả lại của TL (`review_comment`).
- Ghi chú khó khăn riêng tư (`private_reason`).

### 3.3. Đích đến bắt buộc: Slide-over Drawer & Modal

- **Slide-over Drawer (mặc định ĐÓNG, trượt từ cạnh phải khi mở):**
  - **Trạng thái mặc định:** Khi vào màn `My Tasks` (hoặc `Team Dashboard`), **Slide-over Drawer luôn ĐÓNG** để bảng hiển thị trọn vẹn **full-width**, không bóp hẹp hay cắt ngắn tên task.
  - **Cơ chế mở & đóng:** Khi bấm vào **icon con mắt** hoặc bấm trực tiếp vào **dòng task**, Drawer trượt ra từ cạnh phải (rộng `480px–500px` trên desktop, full-width trên mobile) kèm **lớp nền mờ nhẹ (`bg-black/25` overlay)**; bấm dấu `×`, bấm ra ngoài lớp phủ hoặc nhấn `Esc` để đóng lại.
  - **Nội dung trong Drawer:** Mô tả, tiêu chí nghiệm thu, nhận xét trả lại của TL, ghi chú khó khăn riêng (`Riêng tư · Chỉ TL thấy`), lịch sử nộp/bàn giao S2, form nộp minh chứng `M3`, nút `Cần giúp đỡ` gửi riêng TL, nút nghiệm thu của TL.
- **Modal** (2 cột thoáng hoặc hộp thoại xác nhận): Dùng cho *Tạo/Sửa task (`M1`)*, *Xác nhận `Đưa lên Workspace`*, *Báo cáo Checkpoint tuần*, *Mời thành viên*.

---

## 4. Thay câu chữ dài bằng Badge & Icon ngắn gọn

Mọi trạng thái dùng nhãn **1–3 từ**, kèm icon outline mảnh `14px–16px` (`stroke-width: 1.75`) để dễ quét và không phụ thuộc hoàn toàn vào màu sắc.

| Câu chữ dài (CẤM dùng trên danh sách) | Nhãn / Badge chuẩn (BẮT BUỘC dùng) |
|---|---|
| "Task đã quá deadline 2 ngày mà chưa có kết quả đạt yêu cầu" | Badge `Quá hạn` + `Trễ 2d` |
| "Thành viên đã bấm yêu cầu hỗ trợ riêng cho Trưởng nhóm" | Badge `Cần hỗ trợ` |
| "Đã nộp kết quả/minh chứng và đang chờ Trưởng nhóm nghiệm thu" | Badge `Chờ TL duyệt` |
| "Trưởng nhóm yêu cầu chỉnh sửa lại kết quả chưa đạt" | Badge `Cần sửa` |
| "Kế hoạch task mới tạo đang chờ Trưởng nhóm phê duyệt" | Badge `Chờ duyệt KH` |
| "Đã được Trưởng nhóm kiểm tra và nghiệm thu hoàn thành" | Badge `DONE` |
| "Task nhận làm thay từ Support Workspace của Solution 2" | Tag `Nhận làm thay` *(trong Drawer ghi rõ `Chưa tính điểm · Chờ TL duyệt`)* |
| "Thành viên chưa nộp báo cáo kỳ checkpoint tuần này" | Badge `Thiếu báo cáo` *(tách biệt với kết luận chưa làm task)* |
| "Nhận việc hỗ trợ ngay lập tức" *(SAI NGHIỆP VỤ)* | Nút `Mình có thể hỗ trợ` / `Gửi đề nghị` |

---

## 5. Hệ thống Màu sắc Pastel Nghiệp vụ (Khóa cứng)

Giữ nguyên 100% bảng màu Pastel nghiệp vụ của HANARE cho **Badge độ khó, Badge trạng thái, tên task quá hạn và chỉ báo (viền trái 3px / chấm tròn) trên thẻ Member** — phối tiết chế trên nền trắng `#ffffff` và màu xanh dương `#108ee9`:

### 5.1. Bảng màu Pastel bắt buộc

| Nhóm ngữ nghĩa | Áp dụng cho | Tailwind Classes bắt buộc |
|---|---|---|
| **Đỏ pastel** | Badge độ khó `HARD` · Badge `Quá hạn` · Tên task quá hạn ở góc nhìn TL (`text-rose-700`) · Viền trái 3px / chấm tròn trên thẻ Member **Nguy cơ cao** | `bg-rose-50 text-rose-700 border-rose-200` *(chỉ báo thẻ Member: `border-l-rose-500` + chấm `bg-rose-500` trên nền `#ffffff`)* |
| **Vàng pastel** | Badge độ khó `MEDIUM` · Badge `Cần hỗ trợ` · Badge `Cần sửa` · Viền trái 3px / chấm tròn trên thẻ Member **Cần chú ý** | `bg-amber-50 text-amber-700 border-amber-200` *(chỉ báo thẻ Member: `border-l-amber-500` + chấm `bg-amber-500` trên nền `#ffffff`)* |
| **Xanh pastel** | Badge độ khó `EASY` · Badge `DONE` (đã TL nghiệm thu) · Viền trái 3px / chấm tròn trên thẻ Member **Ổn định** | `bg-emerald-50 text-emerald-700 border-emerald-200` *(chỉ báo thẻ Member: `border-l-emerald-500` + chấm `bg-emerald-500` trên nền `#ffffff`)* |

### 5.2. Màu bổ trợ Ant Design & Trung tính

| Nhóm ngữ nghĩa | Áp dụng cho | Styling chuẩn |
|---|---|---|
| **Xanh dương `#108ee9`** | Tag vai trò (`TL`, `Member`), badge `Chờ TL duyệt` (`SUBMITTED`), `Đang tìm người` (`OPEN`) | `bg-[#edf7ff] text-[#108ee9] border-[#91d5ff]` |
| **Tím pastel** | Tag `Nhận làm thay` (task bàn giao từ Solution 2) | `bg-violet-50 text-violet-700 border-violet-200` |
| **Xám trung tính** | `Đang làm` (`IN_PROGRESS`), `Chưa bắt đầu` (`TODO`), `Nháp` (`DRAFT`) | `bg-slate-100 text-slate-600 border-slate-200` |

### 5.3. Quy tắc xung đột & Thứ tự sắp xếp bắt buộc

1. **Task vừa Quá hạn vừa Cần giúp đỡ:** Ưu tiên **Đỏ pastel** (tên task `text-rose-700`, vạch nhấn trái đỏ, badge đỏ `Quá hạn`) + gắn thêm đúng **1 badge vàng pastel `Cần hỗ trợ`** trên **cùng 1 dòng duy nhất**. **CẤM lặp dòng** cho cùng `task_id`.
2. **Task `SUBMITTED` đúng hạn đang chờ TL duyệt:** Giữ nhãn `Chờ TL duyệt` xanh dương `#108ee9`, **CẤM tô đỏ** chỉ vì TL chưa kịp duyệt.
3. **Thứ tự ưu tiên mặc định:** `Quá hạn` (+ `Quá hạn & Cần hỗ trợ`) trên cùng → `Cần hỗ trợ` / `Cần sửa` / Tồn đọng kỳ trước → `Chờ TL duyệt` → `Đang làm` → `DONE` luôn đẩy xuống cuối và làm dịu màu chữ.

---

## 6. Cấu trúc Sidebar 5 mục & Cấm màn hình thừa

Sidebar trắng `#ffffff` viền phải `#e8e8e8`, rộng `236px` trên desktop (thu gọn thành Top Header + Mobile Drawer ở `390×844`). Mục đang chọn dùng nền xanh siêu nhạt `#edf7ff`, chữ `#108ee9` và vạch dọc xanh `#108ee9` dày `3px`.

| # | Mục Sidebar | Route đề xuất | Bố cục ưu tiên & Nội dung |
|---|---|---|---|
| 1 | **Team Dashboard** | `/dashboard` | *Bố cục hiện đại, tiết chế màu:* 1 thanh KPI tiến độ chung + Lưới thẻ Member nền trắng có vạch trái 3px (xanh/vàng/đỏ, riêng TL) + Bảng task ưu tiên có phân trang gọn và cột thao tác sạch (nút `Nghiệm thu` cho `SUBMITTED`, nút icon kèm tooltip cho các dòng còn lại). |
| 2 | **My Tasks** | `/my-tasks` | *1 dòng filter ngang gọn + Bảng có viền `size: small` full-width:* Toàn bộ task đang phụ trách (gồm task `Nhận làm thay` S2), cột Thao tác thống nhất 1 icon con mắt, Drawer mặc định đóng (mở kèm overlay khi click), Modal 2 cột `+ Tạo task`, nút `Báo cáo Checkpoint tuần`. |
| 3 | **Support Workspace** | `/support-workspace` | *Bố cục thoáng + 1 dòng filter gọn:* Danh sách task công khai TL đăng tìm người hỗ trợ (độ khó, deadline, `P_t` cố định). Member gửi/rút đề nghị `Mình có thể hỗ trợ`; TL chọn 1 Helper bàn giao trong Drawer. |
| 4 | **My Contributions** | `/contributions` | Thanh tổng hợp quỹ điểm 100%, phần ban đầu `100/N`, điểm đã TL xác nhận, task đang làm thay (`Chưa tính điểm — chờ nghiệm thu`) và bảng lịch sử gọn chuyển đi / nhận thêm. Không bảng xếp hạng. |
| 5 | **Members** | `/members` | *Bảng có viền `size: small`:* Danh sách thành viên & module phụ trách; riêng TL có ô mời email + nút `Gửi lời mời` và bảng lời mời (`PENDING`, `ACCEPTED`, `DECLINED`, `EXPIRED`). |

**CẤM TẠO MÀN HÌNH THỪA:**
- **CẤM** tạo màn hình riêng cho Helper (`My Support Work`, `Helper Tasks`). Task bàn giao từ Solution 2 hiển thị trực tiếp trong **My Tasks** và **Checkpoint tuần** của Helper với cùng `task_id`.
- **CẤM** tạo màn hình nghiệm thu riêng cho Solution 2. TL nghiệm thu chung trong hàng đợi review của Solution 1 trên **Team Dashboard**, phân biệt bằng tag `Nhận làm thay`.

---

## 7. UI State Matrix (Ma trận hiển thị theo trạng thái trong Slide-over Drawer)

Khi Member mở **Slide-over Drawer** của một task (từ `My Tasks` hoặc `Team Dashboard`), toàn bộ vùng nộp kết quả và các nút hành động **BẮT BUỘC** render đúng theo trạng thái hiện tại của task — tuyệt đối không hiển thị form nhập hay nút nộp bài trên các task đã nộp chờ duyệt hoặc đã hoàn thành:

| Trạng thái task | Nhận xét lỗi của TL | Vùng kết quả & minh chứng | Nút chính (Footer) | Nút `Cần giúp đỡ` | Link `Đề xuất đổi deadline` |
|---|---|---|---|---|---|
| **`APPROVED` / `IN_PROGRESS` / `Cần hỗ trợ` / `Quá hạn`** | Ẩn *(trừ khi xem lịch sử kỳ cũ)* | **Form nhập (Editable):** Mô tả kết quả + Link minh chứng | **HIỆN** — `Nộp kết quả` (Primary `#108ee9`) | **HIỆN** (vàng pastel, gửi riêng TL) | **HIỆN** |
| **`FIX_REQUIRED` (`Cần sửa`)** | **HIỆN nổi bật** (hộp vàng pastel ghi rõ người nhận xét, thời điểm, nội dung lỗi) | **Form nộp bản sửa (Editable):** Mô tả bản sửa + Link minh chứng mới | **HIỆN** — `Nộp lại kết quả` (Primary `#108ee9`) | **HIỆN** (vàng pastel, gửi riêng TL) | **HIỆN** |
| **`SUBMITTED` (`Chờ TL duyệt`)** | Ẩn | **Chỉ đọc (Read-only):** Khóa hoàn toàn input; hiển thị mô tả & link minh chứng đã nộp + banner xanh dương **"Đang chờ TL nghiệm thu, chưa tính điểm"** | **ẨN** *(ẩn cả thanh footer nộp)* | **ẨN** | **ẨN** |
| **`DONE` (`Đã nghiệm thu`)** | Ẩn | **Chỉ đọc (Read-only):** Hiển thị minh chứng đã duyệt, thông tin nghiệm thu (người duyệt TL, thời điểm duyệt đạt) và điểm **`P_t` đã ghi nhận** (nhấn xanh pastel) | **ẨN toàn bộ** nút chỉnh sửa / nộp | **ẨN** | **ẨN** |

> **Quy tắc cứng (Blocker nếu vi phạm):**
> - Ở trạng thái `SUBMITTED` và `DONE`, **KHÔNG** render `<textarea>`, `<input>`, nút `Nộp kết quả`, nút `Nộp lại kết quả`, nút `Cần giúp đỡ` hay link `Đề xuất đổi deadline` (phải **ẨN hẳn** khỏi DOM để tránh gây hiểu nhầm).
> - Khi task `SUBMITTED` đang chờ duyệt, nếu TL nghiệm thu trả lại `FIX_REQUIRED`, Drawer mới tự động mở lại form nộp bản sửa kèm nhận xét lỗi của TL.

---

## 8. Ràng buộc Nghiệp vụ, Trạng thái & Responsive

1. **Tiến độ minh bạch (`Nộp ≠ DONE`):** Thanh tiến độ chung chỉ tính task đã TL nghiệm thu `DONE`. Task `SUBMITTED` hiển thị tách biệt là `Chờ TL duyệt`.
2. **Tách `Thiếu báo cáo` khỏi `Chậm tiến độ`:** Badge `Thiếu báo cáo` hiển thị độc lập với số task quá hạn.
3. **Nút/Icon `Đưa lên Workspace`:** Chỉ hiện cho TL trên task chưa `DONE` và chưa ở trạng thái `SUBMITTED` (nếu `SUBMITTED`, hiển thị nút Primary `Nghiệm thu`).
4. **Quyền riêng tư:** Nội dung `private_reason` của nút `Cần giúp đỡ` chỉ hiện trong Drawer với chính Member gửi và TL (`Riêng tư · Chỉ TL thấy`), không lộ ra Dashboard công khai hay Support Workspace.
5. **Điểm Solution 2:** Bàn giao task cho Helper không thay đổi điểm đã xác nhận của người gốc lẫn Helper (tuyệt đối không tạo khoản trừ `-P_t` vào điểm cũ). Chỉ ghi `+P_t` cho Helper sau khi TL nghiệm thu `DONE`.
6. **Empty / Loading / Error states:**
   - Empty state gọn (icon + 1 câu ngắn + CTA phù hợp; không hiện `100% DONE` khi `0/0`).
   - Skeleton giữ nguyên kích thước bảng/card khi loading.
   - Lỗi form inline dưới ô nhập; lỗi API hiển thị alert gọn kèm nút `Thử lại`, không xóa dữ liệu đang nhập; nút thao tác chống double-click khi đang submit.
7. **Responsive (`1440×900` & `390×844`):** Không tràn ngang (`horizontal overflow`), bảng trên mobile tự chuyển sang chế độ 2 tầng gọn mà không làm vỡ viewport, Drawer mở full-width gọn gàng.

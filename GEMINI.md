# HANARE — Frontend Review Rubric

> **Tài liệu chuẩn đối chiếu bắt buộc:** [`docs/UI_GUIDELINES.md`](./docs/UI_GUIDELINES.md), [`docs/ui-reference/`](./docs/ui-reference/), và toàn bộ đặc tả trong [`docs/requirements/`](./docs/requirements/).  
> **Nguyên tắc biên giới:** Chỉ đánh giá dựa trên `docs/UI_GUIDELINES.md` và `docs/requirements/`. **Không tự bịa thêm yêu cầu nghiệp vụ** không có trong tài liệu.

---

## 1. Phạm vi & Công cụ Review

- Review giao diện Angular + NG-ZORRO tại đúng **2 viewport bắt buộc**:
  - **Desktop:** `1440×900`
  - **Mobile:** `390×844`
- Dùng **Playwright Test** trong `frontend/e2e/` để chụp ảnh lặp lại được vào `.scratch/screenshots/`, và dùng **Playwright MCP** cho các lượt kiểm tra tương tác tập trung (mở Drawer/Modal, **bắt buộc click mở Drawer của ít nhất 1 task `SUBMITTED` và 1 task `DONE`**, submit form, kiểm tra validation, lỗi mạng, console error).
- Lưu toàn bộ báo cáo lỗi vào `.scratch/FE_REVIEW.md`.

---

## 2. Bộ tiêu chí kiểm tra bắt buộc (Review Checklist)

Khi kiểm tra từng ảnh trong `.scratch/screenshots/` (cả `1440×900` lẫn `390×844`) và khi chạy tương tác, reviewer **BẮT BUỘC** rà soát đủ 7 nhóm tiêu chí sau:

### 2.1. Mật độ chữ & Progressive Disclosure (Ưu tiên cao nhất)
- [ ] **CẤM** mọi card hoặc dòng task có **> 2 dòng mô tả** (lý tưởng trên danh sách dạng hàng là `0` dòng mô tả).
- [ ] Mỗi dòng/card trên danh sách (`Team Dashboard`, `My Tasks`, `Support Workspace`) chỉ chứa tối đa **4–5 thông tin gọn**: Tên task, Badge độ khó, Badge trạng thái, Deadline *(hoặc + `P_t` ở Support Workspace)*, và 1 nút hành động chính.
- [ ] **CẤM** đổ mô tả dài, tiêu chí nghiệm thu, danh sách minh chứng, comment của TL hoặc lý do khó khăn riêng ra danh sách — tất cả phải nằm trong **Slide-over Drawer** hoặc **Modal**.
- [ ] Không dùng câu chữ dài dòng thay cho Badge/Icon ngắn gọn.

### 2.2. Phân cấp thị giác 3 giây đầu (3-Second Visual Hierarchy)
- [ ] Nhìn vào ảnh trong 3 giây đầu phải nhận diện ngay: (1) Đang ở màn hình/kỳ checkpoint nào, (2) Tiến độ nhóm hoặc nhóm task rủi ro nhất (`Quá hạn`, `Cần hỗ trợ`), (3) Nút hành động chính.
- [ ] Thứ tự sắp xếp đúng đặc tả: `Quá hạn` trên cùng → `Cần hỗ trợ` / `Cần sửa` ở nhóm ưu tiên → `Chờ TL duyệt` / `Đang làm` → `DONE` đẩy xuống cuối và dịu màu hơn.
- [ ] Giữ phong cách tối giản kiểu Linear/Notion (nền trung tính, viền mảnh, không banner/mascot/biểu đồ rối mắt).

### 2.3. Đúng bảng màu Pastel khóa chuẩn
- [ ] **HARD / Quá hạn / Member nguy cơ cao:** Đỏ pastel (`bg-rose-50 text-rose-700 border-rose-200`). Tên task quá hạn ở góc nhìn TL dùng đỏ pastel.
- [ ] **MEDIUM / Cần hỗ trợ / Member cần chú ý:** Vàng pastel (`bg-amber-50 text-amber-700 border-amber-200`).
- [ ] **EASY / DONE / Member ổn định:** Xanh pastel (`bg-emerald-50 text-emerald-700 border-emerald-200`).
- [ ] **Xung đột Quá hạn + Cần hỗ trợ:** Ưu tiên **đỏ pastel** + gắn thêm đúng **1 badge vàng `Cần hỗ trợ`** trên cùng 1 dòng; **CẤM lặp dòng** cho cùng `task_id`.
- [ ] **Không tô đỏ sai:** Task `SUBMITTED` đúng hạn đang chờ TL duyệt phải có nhãn riêng (VD `Chờ TL duyệt`), tuyệt đối không bị tô đỏ.
- [ ] Màu sắc luôn đi kèm nhãn chữ hoặc số task giải thích.

### 2.4. Điều hướng gọn & Không tạo màn hình thừa
- [ ] Sidebar chỉ gồm đúng **5 mục**: `Team Dashboard`, `My Tasks`, `Support Workspace`, `My Contributions`, `Members`.
- [ ] **CẤM** tạo màn hình riêng thừa cho Helper (như `My Support Work`) hoặc màn hình nghiệm thu riêng cho Solution 2. Task bàn giao S2 phải hiển thị trong `My Tasks` và hàng đợi review Solution 1 kèm nhãn `Nhận làm thay`.

### 2.5. Responsive & Layout Mobile (`390×844`)
- [ ] Không bị tràn ngang (`horizontal overflow` / thanh cuộn ngang ngoài ý muốn).
- [ ] Không đè chữ, không cắt mất badge hoặc nút hành động; nút bấm đủ diện tích chạm.
- [ ] Sidebar thu gọn đúng thành top bar + menu drawer; Slide-over Drawer mở full-width gọn gàng, không kẹt cuộn.

### 2.6. Trạng thái rỗng, lỗi, form & Browser Console
- [ ] Không thiếu **Empty state** (VD danh sách trống, chưa có task đến hạn — không hiển thị giả `100% DONE` khi `0/0`).
- [ ] Không thiếu **Error / Validation state** (lỗi form inline, lỗi API có nút thử lại và không xóa dữ liệu đang nhập).
- [ ] Nút thao tác quan trọng chống double-click khi đang gửi request.
- [ ] **0 browser console errors** và không có uncaught exception / failed asset load.

### 2.7. Đúng nghiệp vụ cốt lõi (`docs/requirements/`) & UI State Matrix
- [ ] **Kiểm tra bắt buộc bằng Playwright trên Slide-over Drawer (UI State Matrix — Blocker nếu vi phạm):**
  - Bắt buộc click mở Drawer của **ít nhất 1 task `SUBMITTED` (`Chờ TL duyệt`)**: xác nhận chế độ **Chỉ đọc (Read-only)** hiển thị mô tả & link đã nộp + thông báo `"Đang chờ TL nghiệm thu, chưa tính điểm"`; **KHÔNG còn** hiển thị form nhập (`textarea`/`input`), **KHÔNG còn** nút `Nộp kết quả`, `Cần giúp đỡ`, hay link `Đề xuất đổi deadline`.
  - Bắt buộc click mở Drawer của **ít nhất 1 task `DONE` (`Đã nghiệm thu`)**: xác nhận chế độ **Chỉ đọc (Read-only)** hiển thị minh chứng đã duyệt, thông tin nghiệm thu và điểm `P_t` đã ghi nhận; **KHÔNG còn** hiển thị form nhập hay bất kỳ nút thao tác chỉnh sửa/nộp nào.
  - Kiểm tra đúng hành vi với `APPROVED`/`Quá hạn` (hiện form nộp + `Nộp kết quả` + `Cần giúp đỡ` + `Đề xuất đổi deadline`) và `FIX_REQUIRED` (hiện hộp nhận xét lỗi của TL + form bản sửa + `Nộp lại kết quả` + `Cần giúp đỡ` + `Đề xuất đổi deadline`).
- [ ] Tiến độ nhóm không cộng gộp task `SUBMITTED` vào `DONE`.
- [ ] `Thiếu báo cáo` được tách rõ khỏi kết luận chậm tiến độ / chưa làm task.
- [ ] Nút `Đưa lên Workspace` chỉ hiện với TL trên task chưa `DONE` và chưa ở trạng thái `SUBMITTED` chờ duyệt.
- [ ] Không lộ nội dung báo khó khăn riêng (`private_reason`) ra Dashboard công khai hoặc Support Workspace.
- [ ] Solution 2: không hiển thị nút gây hiểu lầm `Nhận việc ngay`; khi vừa bàn giao không cộng/trừ điểm đã xác nhận (tuyệt đối không trừ điểm cũ của người gốc).

---

## 3. Quy định Format xuất lỗi ra `.scratch/FE_REVIEW.md`

Mọi lỗi phát hiện phải tái lập được và ghi vào `.scratch/FE_REVIEW.md` theo đúng cấu trúc 4 trường bắt buộc dưới đây (nhóm theo mức độ `Blocker` / `Major` / `Minor`):

```markdown
# FE Review Report — HANARE

- **Ngày review:** YYYY-MM-DD
- **Viewports đã kiểm tra:** `1440×900`, `390×844`
- **Tổng số lỗi:** <N> (Blocker: <x>, Major: <y>, Minor: <z>)

---

### [FE-001] <Tiêu đề lỗi ngắn gọn> (`Blocker` | `Major` | `Minor`)
- **Màn hình:** `<Tên màn hình>` (`<route>`, viewport `<1440×900 | 390×844>`)
- **Đường dẫn ảnh bằng chứng:** `.scratch/screenshots/<ten-file>.png`
- **Mô tả lỗi:** <Nêu rõ thao tác/ngữ cảnh tái lập, hành vi thực tế đang hiển thị và vi phạm mục nào trong `docs/UI_GUIDELINES.md` hoặc `docs/requirements/`.>
- **Tiêu chí sửa đạt:** <Điều kiện cụ thể, kiểm chứng được trực tiếp trên ảnh chụp lại hoặc Playwright test để đóng lỗi.>
```

> **Quy tắc chốt lượt review:** Nếu không có lỗi `Blocker` hay `Major` và toàn bộ tiêu chí mục 2 đều đạt ở cả `1440×900` và `390×844`, ghi rõ `PASS` kèm danh sách đường dẫn ảnh đã đối chiếu trong `.scratch/FE_REVIEW.md`.

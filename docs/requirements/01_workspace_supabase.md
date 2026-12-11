# HANARE — Workspace, Member Invitation & Supabase Database

> **Loại tài liệu:** Yêu cầu chức năng và nghiệp vụ cho Developer (MVP).  
> **Người phụ trách:** Thành viên phát triển nền tảng chung cho Solution 1 và Solution 2.  
> **Phạm vi:** (1) Tạo Workspace và mời thành viên qua email; (2) Thiết lập Supabase PostgreSQL và dữ liệu kiểm thử.  
> **Nguyên tắc:** Chỉ quy định các thành phần FE cần thiết; Developer tự thiết kế giao diện, API và DB phù hợp. Giữ Backend **Java/Spring Boot** kết nối PostgreSQL trên Supabase theo kiến trúc dự án hiện tại.

## 1. Overview

HANARE cần một **Workspace (không gian làm việc nhóm)** để các sinh viên cùng quản lý project. Một người tạo Workspace sẽ mặc định trở thành **Trưởng nhóm (TL)** và có thể mời người khác bằng email. Người được mời **chủ động chấp nhận** trước khi tham gia với quyền **Member**.

Dữ liệu Workspace, thành viên, task, checkpoint, hỗ trợ và điểm đóng góp được lưu trong **Supabase PostgreSQL**. Developer phải chuẩn bị dữ liệu giả lập có thể dùng lại nhằm kiểm thử đầy đủ Solution 1 và Solution 2; không chỉ thêm vài dòng dữ liệu cho giao diện.

> **Phân biệt:** Workspace HANARE là dữ liệu thuộc ứng dụng, **không phải** Supabase Organization/Project hay quyền truy cập Supabase Dashboard. Không được mời sinh viên vào quyền quản trị Supabase chỉ để họ tham gia Workspace HANARE.

## 2. Luồng chung

1. Người dùng đăng nhập/đăng ký HANARE → chọn **Tạo Workspace** hoặc xem Workspace mình đã tham gia.
2. Người dùng nhập thông tin Workspace → hệ thống tạo Workspace và gán người tạo làm **TL** trong cùng thao tác.
3. TL nhập email thành viên → hệ thống tạo lời mời `PENDING` và gửi email chứa đường dẫn chấp nhận.
4. Người được mời mở liên kết → đăng nhập/đăng ký nếu cần → xem đúng Workspace/người mời → chọn **Chấp nhận** hoặc **Từ chối**.
5. Nếu chấp nhận hợp lệ, hệ thống thêm người đó vào Workspace với vai trò `MEMBER`; họ có thể sử dụng Solution 1/2 theo quyền.
6. Developer tạo và áp dụng cấu trúc DB trên Supabase, thêm **seed data** để kiểm tra các luồng nghiệp vụ có người dùng, task, checkpoint, helper và điểm thật sự liên kết với nhau.

## 3. Vai trò và chức năng tổng quát

| Vai trò | Chức năng |
|---|---|
| **Người dùng chưa có Workspace** | Tạo Workspace hoặc nhận/chấp nhận lời mời. |
| **TL (người tạo Workspace)** | Xem thành viên, mời qua email, xem trạng thái lời mời; quản lý Workspace trong phạm vi MVP. |
| **Member** | Chấp nhận lời mời, vào đúng Workspace và dùng các chức năng được phân quyền của Solution 1/2. |
| **Developer phụ trách DB** | Cấu hình Supabase, schema/migration, kết nối BE, seed dữ liệu, kiểm tra tính toàn vẹn và hướng dẫn chạy test. |

## 4. Task 1 — Workspace & Invitation

### W1. Workspace List / Create — Danh sách và tạo Workspace

**Mục đích:** Người dùng có không gian nhóm riêng để bắt đầu project.

**FE bắt buộc:** Hiển thị danh sách Workspace đã tham gia; có hành động **Tạo Workspace**. Form tối thiểu có **tên Workspace/project**, có thể bổ sung deadline chung và lịch checkpoint để phù hợp Solution 1.

**Nghiệp vụ:**
- Khi tạo thành công, lưu Workspace và membership `LEAD` của người tạo **nguyên tử**; không tạo Workspace không có TL.
- Người tạo trở thành TL **chỉ trong Workspace đó**; người dùng có thể có vai trò khác ở Workspace khác.
- Chỉ thành viên của Workspace được truy cập dữ liệu nội bộ; Workspace khác không được xem chéo task/điểm.
- Nếu dữ liệu chưa hợp lệ hoặc tạo thất bại, không tạo bản ghi nửa chừng.

**FE còn lại:** Dev tự thiết kế danh sách, form, thông báo lỗi/thành công và điều hướng.

### W2. Invite Member — TL gửi lời mời qua email

**Mục đích:** TL thêm đúng người vào nhóm bằng sự đồng ý của người được mời, tương tự trải nghiệm nhận lời mời dự án/repository.

**FE bắt buộc:** Trong Workspace, TL có mục **Thành viên / Mời thành viên**, ô nhập email, nút **Gửi lời mời** và danh sách thành viên/lời mời đang chờ.

**Nghiệp vụ:**
1. Chỉ TL được gửi lời mời cho Workspace mình quản lý.
2. Nhập email hợp lệ → tạo lời mời gắn `workspace_id`, email, người mời, token/link và trạng thái `PENDING`.
3. Gửi email chứa link dẫn về HANARE. Lời mời gửi thành công **chưa đồng nghĩa** người nhận đã tham gia.
4. Không tạo nhiều membership hoặc lời mời còn hiệu lực trùng cho cùng email/Workspace; xử lý rõ trường hợp đã là Member.
5. Có thể **gửi lại/hủy** lời mời chưa được chấp nhận (nếu khả thi trong MVP); link cũ bị thu hồi không được dùng lại.

**Ghi chú triển khai:** Có thể sử dụng Supabase Auth cho phần tạo tài khoản/email invite hoặc dùng hệ thống auth hiện tại kết hợp email service. Dù chọn cách nào, **lời mời tham gia Workspace vẫn phải được xác minh ở backend HANARE**; không dùng lời mời vào Supabase Dashboard. Để gửi email thực tế tới người ngoài nhóm quản trị Supabase, cần cấu hình email/SMTP phù hợp; không mặc định dịch vụ SMTP thử nghiệm gửi được tới mọi địa chỉ.

### W3. Accept Invitation — Nhận và chấp nhận lời mời

**Mục đích:** Người được mời quyết định có tham gia Workspace hay không.

**FE bắt buộc:** Trang/link lời mời có tên Workspace, người mời và hai lựa chọn **Chấp nhận / Từ chối**; nếu chưa đăng nhập thì hướng dẫn đăng nhập hoặc tạo tài khoản trước.

**Nghiệp vụ:**
1. Backend xác minh token còn hiệu lực, chưa bị hủy/sử dụng và thuộc đúng Workspace.
2. Tài khoản chấp nhận phải khớp **email được mời**; nếu đăng nhập sai email, không thêm vào nhóm.
3. `Chấp nhận` → thêm membership `MEMBER`, chuyển invite `ACCEPTED` trong transaction; điều hướng vào Workspace.
4. `Từ chối` → invite `DECLINED`; không tạo membership.
5. Link hết hạn/hủy/đã dùng hoặc gửi hai yêu cầu cùng lúc → hiển thị lỗi thích hợp, **không tạo Member trùng**.

**FE còn lại:** Dev tự thiết kế UI, thông báo và trải nghiệm trên desktop/mobile.

## 5. Task 2 — Supabase Database & Test Data

### D1. Cấu hình DB và kết nối Backend

**Mục đích:** Có một nguồn dữ liệu thống nhất phục vụ toàn bộ HANARE.

**Yêu cầu:**
- Tạo Supabase Project phục vụ **môi trường phát triển/test**, dùng PostgreSQL để lưu dữ liệu.
- Kết nối **Spring Boot Backend** tới Supabase PostgreSQL bằng cấu hình môi trường; **không** đưa DB password, service-role/secret key lên React hoặc Git.
- Đối chiếu schema/migration hiện có của repository trước khi chỉnh sửa. Không tự xóa bảng/dữ liệu cũ; cập nhật DB bằng **migration có version** (ưu tiên tiếp tục Flyway nếu dự án đang dùng).
- Thiết kế/đồng bộ các quan hệ tối thiểu: `users`, `workspaces/projects`, `workspace_members/project_members`, `workspace_invitations`, task/kế hoạch, checkpoint/báo cáo/minh chứng/review, yêu cầu hỗ trợ/Helper, quỹ và ghi nhận điểm theo tài liệu Solution 1/2.
- Ràng buộc FK/unique, kiểm tra cùng Workspace và quyền thao tác ở backend. Thống nhất một tên thực thể với code hiện có: nếu bảng `projects` đã đại diện nhóm thì **không** tạo thêm `workspaces` trùng nghĩa.

### D2. Tạo dữ liệu giả lập (seed data) cho Solution 1 và 2

**Mục đích:** Developer khác có thể chạy lại cùng bộ dữ liệu để kiểm tra FE, BE và các edge case.

**Bộ dữ liệu mẫu tối thiểu:**

| Nhóm dữ liệu | Tình huống phải có |
|---|---|
| Workspace / thành viên | 1 Workspace có 1 TL và 4–5 Member; thêm Workspace khác để kiểm tra phân quyền; lời mời `PENDING`, `ACCEPTED`, `DECLINED`/hết hạn. |
| Lập kế hoạch (S1) | Task `DRAFT`, `PENDING_APPROVAL`, `APPROVED`, bị yêu cầu sửa; ba mức khó `EASY/MEDIUM/HARD`; đề xuất đổi deadline chưa duyệt. |
| Checkpoint (S1) | Có kỳ đang mở/đã đóng; người báo cáo đủ, thiếu báo cáo; task hoàn thành đúng hạn, chưa nộp, đã nộp chờ TL, bị TL trả lại để sửa. |
| Dashboard (S1) | Task quá hạn, task cần trợ giúp, task `DONE`, task tồn đọng chuyển kỳ; danh sách cần ưu tiên đúng thứ tự. |
| Workspace hỗ trợ (S2) | Task được TL đăng `OPEN`; có nhiều người tự nguyện đề nghị; 1 người được chọn; task chuyển vào My Tasks của Helper, không tạo bản sao. |
| Nghiệm thu và điểm (S2) | Helper chưa nộp, đã nộp chờ duyệt, được yêu cầu sửa, được chấp nhận; chỉ sau nghiệm thu mới ghi toàn bộ `P_t` cho Helper, không cộng trùng. |

**Yêu cầu cho seed:**
- Có script/tệp seed chạy lại được, định danh và liên kết nhất quán; tránh dữ liệu chỉ được nhập thủ công bằng Dashboard Supabase.
- Ghi rõ cách reset và nạp dữ liệu **chỉ trong môi trường test**. Tuyệt đối không thực hiện thao tác reset/xóa hàng loạt trên DB đang sử dụng thật.
- Dữ liệu email/user phục vụ test là dữ liệu giả; nếu dùng Supabase Auth, phải tạo tài khoản test qua cơ chế phù hợp, không giả mạo `auth.users` bằng INSERT tùy tiện.
- Có thể cung cấp tài khoản test/role và cách truy cập **không kèm mật khẩu thật trong Git**.

## 6. Business Rules và yêu cầu phi chức năng tối thiểu

- **BR01:** Mỗi Workspace đang hoạt động có TL; người tạo mặc định là TL.
- **BR02:** Chỉ TL mời thành viên; lời mời không cấp quyền trước khi chấp nhận.
- **BR03:** Mỗi người tối đa một membership đang hoạt động trong cùng Workspace; token một lần dùng, có hạn và có thể thu hồi.
- **BR04:** Không truy cập chéo Workspace dù biết ID hoặc URL; backend luôn kiểm tra quyền.
- **BR05:** Supabase lưu dữ liệu dùng chung; Solution 1/2 dùng **cùng task ID**, checkpoint và lịch sử nghiệm thu, không nhân bản task khi chuyển Helper.
- **BR06:** Việc tạo/chấp nhận lời mời, bàn giao task và ghi điểm phải chống request trùng; đảm bảo dữ liệu nhất quán.
- **NFR:** Mật khẩu/token/secrets không nằm trong FE/Git; thông tin người dùng và lời mời không lộ cho người ngoài; có lỗi rõ ràng khi mất mạng/email không gửi được; các script migration/seed có thể chạy lại an toàn trên test.

## 7. Acceptance Criteria — Yêu cầu nghiệm thu

- [ ] Tạo Workspace thành công → người tạo có quyền `LEAD`, không có Workspace thiếu TL.
- [ ] TL mời email hợp lệ → người nhận nhận được link; người nhận chưa chấp nhận thì chưa xuất hiện là Member chính thức.
- [ ] Người được mời đăng nhập đúng email, chấp nhận → vào được Workspace với quyền `MEMBER`.
- [ ] Email khác, link hết hạn/hủy, từ chối hoặc click hai lần → không tạo membership sai/trùng.
- [ ] Member không thể mời người khác nếu chưa được cấp quyền; người ngoài Workspace không xem/sửa dữ liệu của nhóm.
- [ ] Backend Spring Boot đọc/ghi được Supabase PostgreSQL; credentials không xuất hiện trong FE/repository.
- [ ] Có migration và hướng dẫn setup DB; seed chạy được trong test và có thể lặp lại từ trạng thái sạch.
- [ ] Seed đủ các tình huống trọng yếu của Solution 1/2; FE hiển thị đúng dữ liệu, API và quan hệ không lỗi.
- [ ] Chuyển Helper không tạo thêm task, ghi điểm chỉ sau TL nghiệm thu, tổng điểm không vượt quỹ đã chốt.

## 8. Bàn giao cho nhóm phát triển

Developer cần bàn giao: **mã nguồn chức năng Workspace/Invite**, schema và migration, script seed, file `.env.example` (không chứa secret thật), hướng dẫn cấu hình Supabase và chạy test, cùng một checklist kết quả các kịch bản nghiệm thu.

**Điểm cần thống nhất trước khi code:** Dự án dùng **Supabase Auth** hay **hệ thống đăng nhập hiện tại**? Đây là lựa chọn kỹ thuật của nhóm; chức năng mời tham gia Workspace phải có hành vi như trên trong cả hai phương án.

# Kế hoạch cải thiện giao diện và dữ liệu Hanare

## Phạm vi và nguyên tắc

Giữ nguyên nghiệp vụ nghiệm thu, ngân sách điểm và cấu trúc năm mục điều hướng. Giao diện tuân thủ `UI_GUIDELINES.md` và hai bản tham chiếu trong `ui-reference/`. Dữ liệu minh họa chỉ nằm trong workspace riêng; không đặt lại nhóm đang dùng.

## Các bước

1. **Nền tảng điều hướng và chọn nhóm:** làm rõ workspace hiện tại, mục đang chọn, trạng thái rỗng và thao tác chính; hỗ trợ bàn phím và màn hình nhỏ. Đã bắt đầu trong đợt này.
2. **Dữ liệu minh họa:** tạo workspace tùy chọn với bốn module và 20 công việc có hạn, độ khó và trạng thái khác nhau; giữ tổng điểm 100%. Dùng hai tài khoản đã đăng ký làm TL và thành viên phụ trách. Có dữ liệu đã nộp, chờ duyệt, cần sửa và đã nghiệm thu cùng lịch sử tương ứng; kịch bản hỗ trợ và nhiều thành viên sẽ bổ sung tiếp.
3. **Các luồng chính:** rà soát dashboard, việc của tôi và ngăn chi tiết theo các trạng thái loading, lỗi, rỗng và responsive; sau đó cải thiện khu hỗ trợ, đóng góp và thành viên.
4. **Kiểm chứng:** build và unit test frontend, kiểm thử backend trên PostgreSQL, rồi chạy Playwright trên desktop/mobile và so sánh với hai bản tham chiếu. Không xem trạng thái đã nộp là hoàn thành.

## Tạo workspace dữ liệu mẫu (chỉ môi trường phát triển)

Migration `backend/src/main/resources/db/demo/R__optional_showcase_workspace.sql` không nằm trong Flyway locations mặc định. Đăng ký hai tài khoản bình thường và lấy UUID của hai tài khoản từ bảng `users` trên cơ sở dữ liệu **phát triển**. Trước khi chạy backend, cấu hình Flyway bao gồm location thông thường và location demo; nếu dùng profile `dev`, bao gồm cả các location phase hiện có. Ví dụ PowerShell:

```powershell
$env:SPRING_FLYWAY_LOCATIONS = 'classpath:db/migration,classpath:db/phase1,classpath:db/phase2,classpath:db/phase3,classpath:db/demo'
$env:SPRING_FLYWAY_PLACEHOLDERS_DEMOOWNERID = '<UUID-tai-khoan-truong-nhom>'
$env:SPRING_FLYWAY_PLACEHOLDERS_DEMOMEMBERID = '<UUID-tai-khoan-thanh-vien>'
```

Sau đó khởi động backend với profile `dev`, đăng nhập bằng một trong hai tài khoản và chọn **Dự án mẫu · Trải nghiệm sản phẩm**. Migration repeatable dùng mã workspace cố định để tránh tạo trùng khi chạy lại. Giữ nguyên ba biến Flyway trên cho các lần khởi động sau của cơ sở dữ liệu phát triển này để Flyway tiếp tục nhận diện migration; không đổi UUID của hai tài khoản sau khi đã tạo. Không áp dụng location demo vào cơ sở dữ liệu thật. Các task hoàn thành có lịch sử nộp và nghiệm thu mẫu; thời hạn được tính tại thời điểm migration chạy. Điểm được xử lý theo nghiệp vụ hiện hành, không tạo khoản điểm hỗ trợ giả.

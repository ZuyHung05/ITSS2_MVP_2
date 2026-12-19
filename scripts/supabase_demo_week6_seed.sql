-- Chỉ chạy sau khi Flyway đã áp dụng thành công đến V23.
-- Tài khoản gọi phải được cấp quyền EXECUTE riêng; hàm không cấp PUBLIC.
SELECT * FROM hanare_demo.reset_week6();

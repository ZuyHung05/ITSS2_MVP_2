# Dữ liệu mẫu Tuần 6

Trạng thái: đang triển khai. SQL, API, giao diện và các luồng đầu cuối đã được kiểm thử cục bộ; dữ liệu chưa được nạp hoặc đối soát trên Supabase của bản trình diễn và chưa nghiệm thu trên môi trường triển khai. Xem kết quả và các giới hạn cụ thể trong `REPORT.md`.

## Chuẩn bị cơ sở dữ liệu

- Dùng PostgreSQL 16 trở lên. Flyway phải chạy từ `backend/src/main/resources/db/migration`, lần lượt đến V26; không chạy các migration mẫu `db/phase3` trên môi trường triển khai. Giữ `ddl-auto: validate`.
- Dùng tài khoản Flyway riêng qua `DB_MIGRATION_USERNAME` và `DB_MIGRATION_PASSWORD`. Tài khoản đó phải có quyền tạo vai trò và sở hữu các bảng Flyway tạo. Tài khoản ứng dụng qua `DB_USERNAME` và `DB_PASSWORD` không được sở hữu `task`, `point_ledger`, `workspace`, không phải superuser, không có `CREATEROLE`, và không thuộc vai trò `hanare_week6_reset`. Ứng dụng sẽ từ chối khởi động trên cấu hình production nếu điều kiện này không thỏa.
- Vai trò `hanare_week6_reset` không đăng nhập. Trên PostgreSQL 16+, tài khoản Flyway không phải superuser có quyền quản trị vai trò này để gán chủ hàm, nhưng không tự thừa kế hoặc `SET ROLE` sau migration. Không cấp quyền đó cho tài khoản ứng dụng.
- Cấu hình quyền đọc/ghi nghiệp vụ và quyền đọc/ghi các bảng `week6_demo_used_code`, `week6_demo_session`, `week6_demo_reset_request` cho tài khoản ứng dụng theo chính sách môi trường. Hàm reset không cấp quyền cho `PUBLIC`. Người quản trị cần cấp riêng `USAGE` trên schema `hanare_demo` và `EXECUTE` trên hàm `hanare_demo.reset_week6()` cho đúng tài khoản backend. Quyền `EXECUTE` phải do chủ hàm `hanare_week6_reset` hoặc quản trị viên đủ quyền cấp; không cấp quyền xóa sổ điểm hay thành viên vai trò reset cho tài khoản backend.

### Nâng cơ sở dữ liệu có lịch sử V14 dev và V15

Một database cũ đã áp dụng `V14__phase3_dev_fixture.sql` cần cho Flyway nhìn thấy đúng file đó để xác thực checksum, nhưng không được chạy tiếp các fixture dev V16/V18/V20. Với database đã xác nhận có V14 và V15 thành công, thiết lập riêng cho backend biến `SPRING_FLYWAY_LOCATIONS=classpath:db/migration,classpath:db/compat-v14` và triển khai phiên bản chứa thư mục tương thích. Giữ cấu hình này cho những lần khởi động sau để Flyway tiếp tục xác thực V14. Không bật profile dev/test và không dùng tùy chọn bỏ qua lỗi checksum. Trên database mới không có V14, không dùng location tương thích này vì nó là fixture dev.

Trước khi áp dụng, sao lưu database, xác nhận checksum V14 của đích khớp file trong repository và kiểm tra tài khoản migration có quyền cần thiết. Không sửa bảng `flyway_schema_history` bằng tay. Flyway sẽ dừng nếu lịch sử không khớp hoặc không đủ quyền; đọc lỗi trước khi tiếp tục. Đường V15 lên V26 này đã được kiểm thử trên PostgreSQL cục bộ, chưa được kiểm chứng trên Supabase đích.

## Phiên đặt lại

- Đặt `DEMO_ENABLED=true` và `DEMO_SESSION_CODE` thành chuỗi ngẫu nhiên ít nhất 32 ký tự tại backend. Mã chỉ sử dụng được một lần; muốn cấp lại sau khi hết hạn phải thay mã và khởi động lại cấu hình. Không nhúng mã vào frontend hoặc ghi vào báo cáo.
- Gửi `POST /api/demo/session` với `{"code":"…"}` để nhận `sessionToken` có hiệu lực 30 phút. Giữ token trong bộ nhớ phiên trình duyệt và gửi `X-Demo-Session` cùng `Idempotency-Key` cho `POST /api/demo/reset`; không gửi mã nhóm hoặc nội dung khác. Dùng lại cùng khóa cho lần thử lại cùng thao tác; dùng khóa mới cho lần đặt lại có chủ ý tiếp theo.
- `DEMO_ENABLED=false` trả 404. Tài khoản mẫu và phiên quyền đặt lại là hai loại quyền độc lập. Trước khi dùng ngoài máy cục bộ cần hoàn thành các ticket còn lại, kiểm tra phạm vi quyền và cấp quyền SQL ở trên.
- Khi bật, `GET /api/demo/accounts` trả năm người và trường `canReset` theo `X-Demo-Session` tùy chọn. `POST /api/demo/login` nhận `accountKey` là `minh`, `lan`, `hoang`, `nam` hoặc `hai`. JWT mẫu chỉ dùng cho nhóm mẫu và bị vô hiệu sau lần đặt lại. `DEMO_EVIDENCE_IMAGE_URL` chứa URL HTTPS ảnh mẫu khi Storage đã sẵn sàng; hiện chưa có ảnh được nạp lên đích.

## Ảnh minh chứng

- Ảnh mẫu đã chuẩn bị ở [scripts/demo-evidence/lan.png](../scripts/demo-evidence/lan.png), là ảnh giao diện với dữ liệu mẫu. Trên đúng dự án trình diễn, tạo bucket công khai riêng `demo-evidence`, tải ảnh vào `week6/lan.png`, mở URL công khai HTTPS trong cửa sổ mới và kiểm tra ảnh tải được. Đặt URL chính xác vào `DEMO_EVIDENCE_IMAGE_URL` ở backend. Bucket ảnh mẫu tách biệt với bucket riêng tư chứa ảnh người dùng. Không tải ảnh lên dự án khi chưa xác định đúng đích.
- Thiết lập `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` và `SUPABASE_STORAGE_BUCKET` trên backend; dùng bucket riêng tư cho ảnh người dùng và không đưa khóa lên frontend. Ở profile `dev`/`test`, nếu thiếu cấu hình, ảnh được lưu trong PostgreSQL để chạy offline; production trả lỗi có thể thử lại khi chưa cấu hình Storage.
- `POST /api/tasks/{taskId}/evidence-image` nhận multipart `file` PNG/JPEG tối đa 5 MiB và `Idempotency-Key`. API trả đường dẫn tương đối `/api/evidence-images/{id}`; frontend phải tải đường dẫn này kèm JWT rồi hiển thị dữ liệu nhận được. Người phụ trách hiện tại và trưởng nhóm mới được đọc ảnh.
- `POST /api/tasks/{taskId}/submit` nhận `expectedVersion`, `evidenceImageUrl` và `resultText` tùy chọn. API xác thực ảnh thuộc việc và người nộp; chỉ URL ảnh mẫu được cấu hình chính xác hoặc ảnh đã tải qua API được chấp nhận. Luồng nộp liên kết cũ vẫn dùng được.
- `POST /api/tasks/{taskId}/review` nhận `submissionId`, `expectedVersion`, `decision` (`APPROVED` hoặc `FIX_REQUIRED`), `comment` và `nextDeadlineAt` tùy chọn; khi trả sửa phải có nhận xét và hạn hợp lệ. Chỉ trưởng nhóm được duyệt, và kỳ mở chỉ được duyệt ngay ở nhóm mẫu.

- Khi giao dịch tải ảnh bị hoàn tác, backend cố xóa đối tượng Storage đã tạo; khi đặt lại, bản ghi ảnh cũ bị xóa cùng việc và đường đọc cũ không còn hiệu lực. Đối tượng riêng tư còn sót sau lỗi mạng hoặc đặt lại cần được dọn theo lượt trong Storage; chưa có tác vụ tự động dọn đối tượng này.

## Diễn tập bằng thông báo trong TeamPace

Dùng ba tab riêng cho Lan, Minh và Nam. Nếu muốn bắt đầu lại, người có quyền chọn **Đặt lại bản mẫu** một lần trước khi vào nhanh. Thao tác này xóa lượt diễn tập hiện tại của nhóm mẫu và làm hết hiệu lực các phiên mẫu cũ. Không đặt lại giữa các cảnh. Bản mẫu không cần Slack.

1. **Lan** mở Tổng quan. Cả năm người đều xem được tiến độ chung và thẻ của từng người. Chỉ tuần 6/10, tiến độ 60% (6/10 việc), trạng thái **Hơi chậm**, thẻ Hải viền đỏ **Trễ báo cáo** do bỏ lỡ hai kỳ liên tiếp và Lan còn 1 việc. Hai việc trễ của Hải thuộc các kỳ trước. Trưởng nhóm có thể bấm thẻ để lọc danh sách việc.
2. **Lan** vào Việc của tôi, mở **Hoàn thiện màn hình báo cáo**, chọn ảnh PNG/JPEG rồi bấm **Nộp kết quả**. Khi chờ duyệt, số việc còn lại vẫn là 1.
3. **Minh** mở chuông thông báo và chọn kết quả mang đúng tên việc, hoặc bấm **Duyệt kết quả** trên Tổng quan. Kiểm tra ảnh và bấm **Duyệt đạt**. Quay lại Tổng quan của Lan để chỉ 0 việc còn lại, tiến độ nhóm 70%.
4. **Nam** mở **Hoàn thiện trang báo cáo**, chọn **Cần giúp đỡ** rồi **Xác nhận**. Mở **Khu hỗ trợ** để giới thiệu bài vừa đăng. **Minh** chọn thẻ Hải trên Tổng quan, bấm **Đưa lên khu hỗ trợ** ở việc **Cập nhật tài liệu hướng dẫn** và xác nhận **Đăng hỗ trợ**.
5. **Lan** mở chuông **Thông báo** rồi chọn **Hoàn thiện trang báo cáo** của Nam. Xem nội dung, đầu ra, hạn và +10% rồi bấm **Nhận hỗ trợ**. Nếu chuông chưa cập nhật, giữ tab đang mở trong khoảng 5 giây. Lý do cá nhân không xuất hiện trong thông báo.
6. **Lan** mở **Đóng góp của tôi**, chỉ một dòng đã cộng điểm và dòng việc vừa nhận có **10% chưa cộng**. Điểm đã xác nhận vẫn là 20%. Có thể dừng tại đây theo kịch bản hoặc nộp thêm ảnh cho việc của Nam và để Minh duyệt. Khi đó điểm của Lan là 30%, điểm đã có của Nam vẫn là 10%.

### Lời thoại đoạn 5

**日本語**

自分の仕事を終えたランさんに、チームペースのアプリ内で通知が届きました。ベルのアイコンを押して、ナムさんのタスクを開きます。仕事内容と締め切りが確認できます。ポイントは10％です。ランさんは「この量なら、期限までにできそうだ」と考えて、「支援する」を押します。では、この10％は、いつつくのでしょうか。

**Tiếng Việt**

Lan vừa xong việc thì nhận được thông báo ngay trong TeamPace. Lan bấm chuông để mở việc của Nam, xem nội dung, thời hạn và mức điểm 10%. Thấy khối lượng phù hợp với lịch của mình, Lan chọn “Nhận hỗ trợ”. Vậy khi nào Lan được cộng 10%?

## Nạp và đối soát trên Supabase

1. Xác định đúng dự án và kiểm tra lịch sử bằng `SELECT version, description, success FROM flyway_schema_history ORDER BY installed_rank DESC LIMIT 8;`. Nếu V21–V26 chưa thành công, chạy Flyway với tài khoản migration trước. Không sửa migration đã áp dụng.
2. Đăng nhập SQL Editor bằng tài khoản có quyền gọi hàm, dán và chạy [scripts/supabase_demo_week6_seed.sql](../scripts/supabase_demo_week6_seed.sql). Gọi lần hai để kiểm tra nạp lại. Mã nhóm ổn định; `runId`, mã việc và mã kỳ đổi theo mỗi lần.
3. Chạy [scripts/supabase_demo_week6_check.sql](../scripts/supabase_demo_week6_check.sql). Kết quả tổng phải là 5 người, 1 trưởng nhóm, 10 việc, quỹ 100%, 6 việc xong, 6 bút toán, 60% xác nhận, 0 bài hỗ trợ và 1 kỳ mở. Bảng cá nhân lần lượt là Minh 20/0/0, Lan 10/1/0, Hoàng 20/0/0, Nam 10/1/0, Hải 0/0/2 theo thứ tự điểm xác nhận / việc tuần này / việc trễ kỳ cũ; Hải có 2 báo cáo thiếu.
4. Chưa coi hoàn tất A02 cho đến khi chạy hai lần và đối soát trên đúng dự án, kiểm tra nạp lại sau phát sinh bàn giao, ảnh Storage và API đặt lại dùng cùng hàm. Không dùng script demo cũ để thay thế.

Các thao tác đặt lại chỉ hướng đến UUID nhóm mẫu trong migration, khóa theo nhóm trong giao dịch và không xóa cấu hình Slack. Khi dữ liệu có liên kết chéo không hợp lệ hoặc danh tính mẫu đã được dùng ở nhóm khác, hàm dừng và hoàn tác. Tài khoản Minh, Lan, Hoàng, Nam, Hải dùng địa chỉ `.invalid` riêng cho dữ liệu mẫu; không tạo mật khẩu đăng nhập cá nhân.

## Chuẩn bị bản triển khai và phục hồi

- Trên Render, dùng `backend/Dockerfile`, cấu hình `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `DB_MIGRATION_USERNAME`, `DB_MIGRATION_PASSWORD`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS` và `APP_BASE_URL` bằng biến môi trường của dịch vụ. `CORS_ALLOWED_ORIGINS` chứa origin HTTPS chính xác của frontend; `APP_BASE_URL` là origin đó, không có đường dẫn. Thiết lập `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET` cho bucket riêng tư. Không bật profile phát triển.
- Trên Vercel, đặt `API_BASE_URL` là origin HTTPS của backend, không kèm `/api`; dùng cấu hình `frontend/vercel.json`. Kiểm tra `GET /api/health` và tải ảnh có quyền trước khi trình diễn. Không để địa chỉ ví dụ `backend.example.com`.
- Trước buổi chạy, bật `DEMO_ENABLED`, đặt `DEMO_SESSION_CODE` mới đủ dài và cấp quyền đặt lại trên màn chọn người. Sau buổi chạy tắt chế độ mẫu; việc tắt không xóa dữ liệu. Không cần cấu hình webhook để nhận thông báo trong TeamPace.
- Trước khi phát hành, lưu mã phiên bản dịch vụ và frontend đang hoạt động cùng cấu hình biến môi trường ở hệ thống quản lý bí mật. Khi cần phục hồi, triển khai lại hai phiên bản đã lưu, kiểm tra health, đăng nhập và quyền ảnh; không tự ý đảo migration hoặc xóa dữ liệu. Nếu lỗi liên quan cấu trúc, dùng bản sao lưu PostgreSQL theo quy trình của dự án.
- Chưa có bằng chứng xác nhận đúng các dịch vụ triển khai hay chạy nghiệm thu trên đích. Chỉ đánh dấu đạt sau khi đối soát phiên bản Flyway, chạy SQL seed hai lần, thử các vai và kiểm tra đầy đủ bảng D02 trên địa chỉ HTTPS thực tế. Theo yêu cầu hiện tại, không gửi Slack thật.

Để chạy các bài Tuần 6 trên đích HTTPS khi đã được xác định, đặt `PLAYWRIGHT_BASE_URL` là origin giao diện và `PLAYWRIGHT_API_BASE_URL` là origin backend. Đặt `DEMO_SESSION_CODE` trong môi trường chạy kiểm thử; không đưa mã vào log hoặc tệp báo cáo. Các bài có thao tác đặt lại phải chạy tuần tự vì dùng chung nhóm mẫu. Không chạy bộ fixture Phase 2/3 ghi dữ liệu lên bản triển khai; script kiểm thử fixture cũ chỉ chấp nhận bản sao PostgreSQL cục bộ.

Kiểm thử trình duyệt cục bộ dùng PostgreSQL riêng đã áp dụng Flyway với profile `dev`; bộ Phase 4 cũ còn cần fixture `.scratch/supabase_demo_slack_alert.sql` trong cơ sở dữ liệu thử nghiệm đó. Đặt `SLACK_ENABLED=false`, để trống token và mọi webhook trước khi chạy. Bộ `npx playwright test` mặc định bỏ qua các bài cũ thay đổi fixture chung; có thể chạy chúng trên PostgreSQL cục bộ tách biệt bằng `scripts/run-isolated-legacy-e2e.py` sau khi khởi tạo bản mẫu `hanare_week6_template_test`. Script tạo và xóa bản sao riêng cho từng bài, từ chối ghi đè cơ sở dữ liệu có sẵn, và không dùng Slack thật.

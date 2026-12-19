# Hanare · 20 ticket triển khai Tuần 6/10

**Chờ duyệt. Chưa triển khai.** Đọc [bảng đối chiếu và các lựa chọn đề xuất](TUAN_6_DOI_CHIEU.md) trước khi bắt đầu. Các tệp mới, câu lệnh và kết quả dưới đây là yêu cầu cho lần thực hiện sau khi duyệt.

## Thứ tự chạy

| Chặng | Thứ tự thực hiện từng ticket | Điều kiện chuyển chặng |
|---|---|---|
| A · Dữ liệu | A01 cấu trúc → A02 nạp Supabase | Nạp lại được và đối soát đúng Tuần 6 |
| B · Máy chủ và Slack | B01 đặt lại → B02 đăng nhập → B03 tổng quan → B04 ảnh → B05 duyệt → B06 đăng việc → B07 Slack → B08 nhận việc → B09 điểm | Sáu luồng chạy được qua API |
| C · Giao diện | C01 chọn vai → C02 tổng quan → C03 nộp và duyệt → C04 đăng việc → C05 nhận việc → C06 đóng góp | Ba cửa sổ hoàn thành kịch bản bằng tiếng Việt |
| D · Kiểm thử và triển khai | D01 dữ liệu và máy chủ → D02 trình duyệt → D03 triển khai | Đối soát trên bản triển khai rồi đặt lại về đầu buổi |

Mỗi ticket dưới đây ghi điều kiện phụ thuộc trực tiếp. Khi thực hiện, đi theo thứ tự bảng, từng ticket một. Tệp không được nêu nằm ngoài phạm vi dự kiến.

- **Máy chủ** tính từ `backend/src/main/java/com/hanare/`, kiểm thử từ `backend/src/test/java/com/hanare/`. **SQL** tính từ `backend/src/main/resources/db/`. **Giao diện** tính từ `frontend/src/app/`. Dấu `.*` chỉ các tệp cùng tên của thành phần. `W` viết gọn cho `/api/workspaces/{workspaceId}`.
- **Quy ước API** dùng JWT hiện có. Với đường dẫn chỉ có mã việc hoặc mã bài đăng, máy chủ tự tìm nhóm và kiểm tra quyền. Dùng `Idempotency-Key` cho thao tác ghi nghiệp vụ, cùng khóa và nội dung trả lại kết quả cũ, khác nội dung trả 409. Dữ liệu cũ hoặc xung đột trả 409, sai quyền trả 403 hoặc 404 theo quy ước hiện có. Không tin điểm hay danh tính từ giao diện.
- **Quy ước lời văn** dùng tiếng Việt cho tiêu đề, vai trò, độ khó, nút, chú thích, lỗi, nội dung thay thế ảnh và tin Slack. Không hiện tên trường hoặc mã trạng thái cho người xem. Ghi các quyết định được duyệt vào `REPORT.md` khi triển khai.

## A · Cơ sở dữ liệu và dữ liệu Supabase

### A01 · Chốt cấu trúc và giới hạn quyền đặt lại

**Phụ thuộc** — Không. **Mục tiêu** — Hỗ trợ ảnh, nhóm mẫu và đặt lại an toàn trên nền hiện tại.

**Tệp** — SQL mới `migration/V22__week6_demo_schema.sql` dự kiến sau V21. Máy chủ kiểm thử `Phase3MigrationUpgradeTest.java`, `Phase3LedgerIntegrityTest.java`. Kiểm tra `application.yml`.

**Hợp đồng dữ liệu** — Kiểm tra lịch sử Flyway và cột, khóa, hàm, trình kích hoạt trên đích. Nếu đích ở V19 thì áp dụng V21 từ mã nguồn trước. V20 thuộc bộ mẫu phát triển. Dùng mã nhóm dành riêng, mốc thời gian, số tuần 10, mã lượt mới sau mỗi lần đặt lại. Thêm `task_submission.evidence_image_url` cho phép trống, giữ `evidence_url`. Giữ kiểu số hiện tại, chỉ chấp nhận 10% cho mỗi việc mẫu. Dùng lại các bảng kỳ, báo cáo, bài đăng, bàn giao và sổ điểm.

**Nghiệm thu**

- [ ] Flyway nâng cấp được từ dữ liệu cũ và khởi tạo mới. Kiểm tra cả cấu hình triển khai và kiểm thử. Không sửa bản đã áp dụng, Hibernate vẫn `validate`.
- [ ] Chỉ thao tác đặt lại chuyên biệt có quyền xóa điểm thuộc đúng mã nhóm mẫu. Kiểm tra vai trò thực thi riêng và quan hệ từ dòng điểm đến việc. Không dùng cờ phiên do người gọi tự đặt làm căn cứ duy nhất, không tắt trình kích hoạt toàn bảng.
- [ ] Thử sửa hoặc xóa trực tiếp sổ điểm bị từ chối, kể cả với tài khoản ứng dụng. Thử ghi trùng, sai người, vượt quỹ hoặc mất trưởng nhóm đều thất bại. Dữ liệu ngoài nhóm mẫu giữ nguyên.

### A02 · Tạo và nạp dữ liệu Tuần 6 lên Supabase cho bản triển khai

**Phụ thuộc** — A01. **Mục tiêu** — Dùng cùng một nguồn dữ liệu cho trình soạn SQL của Supabase và nút đặt lại. Đây là ticket riêng chịu trách nhiệm nạp trên đích, D03 kiểm tra lại sau phát hành.

**Tệp** — SQL mới `migration/V23__week6_demo_reset.sql`, `scripts/supabase_demo_week6_seed.sql`, `scripts/supabase_demo_week6_check.sql` (thư mục `scripts/` ở gốc dự án), `docs/DEMO_TUAN_6.md`. Tham khảo hai tệp SQL trong `.scratch/`. Kiểm thử `Week6SeedTest.java`, cập nhật phiên bản đích trong `Phase3MigrationUpgradeTest.java`.

**Hợp đồng dữ liệu** — V23 định nghĩa hàm nội bộ `hanare_demo.reset_week6()` không nhận mã nhóm, không tự xóa dữ liệu khi máy chủ khởi động. Thu hồi quyền gọi công khai, cố định đường dẫn tìm đối tượng SQL. Tệp nạp là một câu gọi hàm sau khi Flyway đã tạo đủ cấu trúc. B01 gọi đúng hàm này. Trả `workspaceId, runId, week, totalWeeks, memberCount, taskCount, confirmedPoints`. Một mốc thời gian theo `Asia/Ho_Chi_Minh` cho cả lượt, 5 kỳ đã đóng, kỳ 6 đang mở và chưa hết hạn, tổng thời lượng 10 tuần. Không tạo thêm kỳ mở tương lai làm lệch truy vấn hiện tại.

| Người | Vai trò | Việc xong | Điểm đã xác nhận | Còn tuần 6 | Trễ kỳ cũ | Kỳ lỡ liên tiếp | Màu | Quỹ gốc |
|---|---|---:|---:|---:|---:|---:|---|---:|
| Minh | Trưởng nhóm | 2 | 20% | 0 | 0 | 0 | Xanh | 20% |
| Lan | Thành viên | 1 | 10% | 1 | 0 | 0 | Vàng | 20% |
| Hoàng | Thành viên | 2 | 20% | 0 | 0 | 0 | Xanh | 20% |
| Nam | Thành viên | 1 | 10% | 1 | 0 | 0 | Vàng | 20% |
| Hải | Thành viên | 0 | 0% | 0 | 2 | 2 | Đỏ | 20% |
| **Cả nhóm** | **5 người** | **6** | **60%** | **2** | **2** | | **Hơi chậm** | **100%** |

**Trình tự nạp bắt buộc**

1. Khóa theo mã nhóm trong một giao dịch, kể cả lần tạo đầu tiên. Kiểm tra mã, chủ nhóm và tài khoản mẫu, dừng nếu trùng danh tính ngoài mẫu. Giữ mã năm người và nhóm ổn định, giữ kết nối Slack. Dùng mã việc và bài đăng mới theo lượt để thao tác từ cửa sổ cũ không ghi nhầm.
2. Giới hạn mọi lệnh theo nhóm hoặc tập mã con đã xác định. Dọn thông báo trong ứng dụng, hàng chờ gửi, nhật ký gửi và khóa chống lặp của lượt cũ. Dọn `checkpoint_report_task` trước báo cáo và bài nộp, `task_deadline_event` trước duyệt, phiên bản kế hoạch và bàn giao. Dọn `point_ledger → task_review → task_submission` bằng quyền A01.
3. Gỡ `support_post.proposed_offer_id` trước khi xóa đề nghị. Dọn `support_event → task_handoff → support_consent → support_offer → support_post`, rồi yêu cầu riêng, phiên bản kế hoạch, việc, kỳ, mô-đun. Dọn phân bổ từng người trước quỹ gốc. Không xóa người dùng dùng chung, không xóa trưởng nhóm. Đối chiếu khóa ngoại thực tế trên đích trước khi chốt thứ tự.
4. Nạp nhóm, thành viên, quỹ gốc và từng phần, mô-đun, kỳ, 10 việc đã duyệt kế hoạch, mỗi người có đúng 2 việc gốc. Trình kích hoạt tự thêm Minh. Nạp đủ 6 bộ bài nộp → duyệt đạt → điểm đúng người, đúng việc. Hai việc của Minh là lịch sử mẫu có người duyệt khác Minh, ghi rõ nguồn dữ liệu mẫu, không cấp thêm quyền duyệt trực tiếp. Hải có hai báo cáo `MISSING` đúng kỳ 4 và 5 và hai việc trễ riêng biệt. Lan và Nam đang làm, chưa nộp, chưa đăng hỗ trợ.
5. Trong Supabase Storage tạo vùng ảnh mẫu `demo-evidence`, tải ảnh PNG mẫu không chứa thông tin riêng vào `week6/lan.png`, lấy liên kết HTTPS đọc được từ trình duyệt triển khai và lưu trong cấu hình mẫu. Tách ảnh mẫu cố định khỏi ảnh người dùng tải theo lượt. Không tạo trước bài nộp của Lan. Đối soát trước khi hoàn tất, sai thì hoàn tác cả giao dịch.

**Cách chạy và kiểm tra khi thực hiện ticket**

1. Trên đúng dự án Supabase của bản triển khai, mở trình soạn SQL, chạy truy vấn sau và xác nhận V21–V23 thành công theo phiên bản đã chốt. Nếu thiếu thì chạy Flyway trước.
   
   ```sql
   SELECT version, description, success
   FROM flyway_schema_history
   ORDER BY installed_rank DESC LIMIT 8;
   ```
2. Dán toàn bộ `scripts/supabase_demo_week6_seed.sql`, chạy một lần, lưu mã nhóm trả về. Nội dung gọi dự kiến là `SELECT * FROM hanare_demo.reset_week6();`. Chạy lại lần hai. Dán tệp kiểm tra. Truy vấn nhanh dưới đây dùng mã nhóm vừa nhận.
   
   ```sql
   SELECT count(*) AS so_viec, sum(t.points_percent) AS quy,
          count(*) FILTER (WHERE t.work_status = 'DONE') AS da_xong,
          count(*) FILTER (WHERE t.points_percent <> 10) AS sai_diem,
          count(l.id) AS so_but_toan, coalesce(sum(l.points_percent),0) AS da_xac_nhan
   FROM task t LEFT JOIN point_ledger l ON l.task_id = t.id
   WHERE t.workspace_id = '<UUID nhóm mẫu>'::uuid;
   ```
3. Kết quả phải là **10 / 100 / 6 / 0 / 6 / 60**. Tệp kiểm tra chi tiết phải trả đúng từng dòng bảng trên, đúng 1 trưởng nhóm, không có bài hỗ trợ hoặc bài đang chờ. Sau triển khai bấm đặt lại và so sánh cùng truy vấn.

**Nghiệm thu**

- [ ] Chạy hai lần trên PostgreSQL cục bộ và hai lần trên Supabase đích. Không lỗi khóa ngoại, mã trùng hay sai kiểu. Lưu kết quả đối soát và phiên bản đã áp dụng, không ghi bí mật.
- [ ] Chạy lại sau khi đã có bàn giao, bài nộp, trả sửa và điểm mới. Kết quả nghiệp vụ như ban đầu, nhóm khác và cấu hình gửi giữ nguyên. Mô phỏng lỗi giữa chừng trả lại toàn bộ dữ liệu trước lần chạy.
- [ ] Mở ảnh bằng cửa sổ mới trên tên miền triển khai, nhận HTTP 200, đúng kiểu ảnh, kích thước ảnh khác 0. Sau một nhịp xử lý lịch, kỳ hiện tại vẫn là 6.

## B · API máy chủ và Slack

### B01 · Đặt lại từ màn chọn tài khoản

**Phụ thuộc** — A02. **Mục tiêu** — Một lần bấm khôi phục đúng nhóm mẫu trên máy chủ triển khai.

**Tệp** — `controller/DemoController.java`, `service/DemoService.java`, `repository/DemoRepository.java`, `security/SecurityConfig.java`, `application.yml`, `docs/DEMO_TUAN_6.md`.

**Hợp đồng** — `POST /api/demo/reset` không nhận mã nhóm, trả 200 cùng kết quả A02. Đề xuất cờ máy chủ `DEMO_ENABLED` mặc định tắt. Người trình diễn dùng mã cấp một lần trước buổi chạy để lấy quyền đặt lại ngắn hạn qua `POST /api/demo/session`. Quyền này độc lập với tài khoản chọn nhanh, hết hạn phải cấp lại. Không nhúng bí mật vào bản dựng. Dùng khóa lượt đặt lại riêng, không bị xóa cùng dữ liệu nghiệp vụ.

**Nghiệm thu**

- [ ] Tắt chế độ trả 404, thiếu quyền trả 401/403, không thể chỉ định nhóm khác.
- [ ] Hai yêu cầu cùng khóa chỉ tạo một lượt. Đặt lại và nhận việc đồng thời không để lại dữ liệu nửa cũ nửa mới.
- [ ] Kết quả khớp A02, cửa sổ cũ tải lại được và thao tác với mã việc cũ bị từ chối. Đặt lại không phát tin Slack.

### B02 · Vào nhanh đúng một trong năm tài khoản

**Phụ thuộc** — A02, B01. **Mục tiêu** — Chọn vai mà không nhập mật khẩu cá nhân.

**Tệp** — `DemoController.java`, `DemoService.java`, `DemoRepository.java`, `security/SecurityConfig.java`, `service/ApiService.java`, `dto/request/DemoLoginInput.java`.

**Hợp đồng** — `GET /api/demo/accounts` trả danh sách `{accountKey,displayName,role}` và quyền đặt lại của phiên. `POST /api/demo/login {accountKey}` trả `accessToken,tokenType,expiresIn,user,workspaceId,runId`. Trả thêm địa chỉ ảnh mẫu của A02 cho phiên mẫu. Chỉ cấp phiên cho tài khoản mẫu thuộc danh sách cố định. Giới hạn phiên mẫu ở nhóm mẫu và các thao tác trình diễn, kể cả khi gọi API cũ.

**Nghiệm thu**

- [ ] Đúng thứ tự Minh, Lan, Hoàng, Nam, Hải. Chỉ Minh có vai trò trưởng nhóm.
- [ ] Ba mã đăng nhập đồng thời gọi `/api/auth/me` ra ba người đúng.
- [ ] Từ chối mã lạ, truy cập nhóm khác, thay đổi thành viên hoặc cấu hình bằng phiên mẫu. Đăng nhập thường vẫn hoạt động.

### B03 · Tính trạng thái nhóm và từng người

**Phụ thuộc** — A02, B02. **Mục tiêu** — Có số liệu đúng cho cả năm thẻ từ dữ liệu thật.

**Tệp** — `controller/TeamDashboardController.java`, `service/DashboardQueryService.java`, `repository/DashboardRepository.java`, `TeamDashboardTest.java`.

**Hợp đồng** — Mở rộng `GET W/dashboard` bằng `week,totalWeeks,teamHealth,runId` và `memberCards[].{id,name,risk,thisWeekRemaining,overdueCount,missedCheckpoints,pendingReviewCount}`. Mức nhóm `ON_TRACK / SLIGHT_DELAY / CRITICAL` lần lượt là “Đúng tiến độ / Hơi chậm / Rất chậm”. Áp dụng ngưỡng đề xuất ở bảng đối chiếu. Đếm theo người hiện tại, kế hoạch đã duyệt, hạn thuộc khoảng (mở, chốt]. Đếm việc tuần này chưa xong kể cả đã nộp. Việc tuần trước chỉ nằm ở tồn đọng. Không đánh trễ bài nộp đúng hạn chỉ vì chờ duyệt. Đếm chuỗi báo cáo thiếu từ kỳ đóng gần nhất đến kỳ đầu tiên không thiếu.

**Nghiệm thu**

- [ ] Cả hai vai trò thấy năm thẻ đúng A02, nhóm vàng. Thành viên không xem được chi tiết riêng của người khác.
- [ ] Chuyển dữ liệu thử qua đủ ba màu, kiểm tra biên kỳ, hai kỳ thiếu không liên tiếp không tính thành chuỗi hai.
- [ ] Nộp vẫn còn 1, duyệt đạt còn 0. Chọn Hải thấy cả hai việc của kỳ cũ, việc xong cuối danh sách.

### B04 · Tải và nộp ảnh minh chứng

**Phụ thuộc** — A02, B02. **Mục tiêu** — Lan chọn ảnh mẫu hoặc ảnh trên máy, nộp không cần ghi chú.

**Tệp** — `controller/TaskSubmissionController.java`, `service/TaskSubmissionService.java`, `service/EvidenceStorageService.java` mới, `repository/TaskSubmissionServiceSql.java`, `dto/request/TaskSubmissionSubmissionInput.java`, `application.yml`.

**Hợp đồng** — Đề xuất `POST /api/tasks/{taskId}/evidence-image` nhận tệp PNG/JPEG tối đa 5 MB, trả `evidenceImageUrl`. `POST /api/tasks/{taskId}/submit {expectedVersion,evidenceImageUrl,resultText?}` dùng lại dịch vụ nộp, trả `submissionId,taskId,workStatus=SUBMITTED`. Lưu đường dẫn bền vững theo lượt, việc và lần nộp, không lưu địa chỉ tạm của trình duyệt. Chuyển ghi chú trống thành chuỗi rỗng đúng ràng buộc SQL. Truy vấn bài nộp trả ảnh cho người có quyền. Giữ đường nộp bằng liên kết cũ.

**Nghiệm thu**

- [ ] Kiểm tra nội dung, dung lượng và quyền sở hữu, từ chối tệp giả, liên kết ngoài nguồn cho phép hoặc ảnh của người khác.
- [ ] Tải lỗi không chuyển trạng thái. Nộp lại sau lỗi mạng không nhân bản.
- [ ] Minh xem được ảnh sau khi tải lại trang, Lan còn 1 việc, sổ điểm chưa đổi.

### B05 · Duyệt ngay trong tuần và cộng đúng một lần

**Phụ thuộc** — B03, B04. **Mục tiêu** — Minh duyệt bài mới nhất ngay khi kỳ 6 còn mở.

**Tệp** — `controller/TaskReviewController.java`, `service/SubmissionReviewService.java`, `repository/SubmissionReviewServiceSql.java`, `repository/DashboardRepository.java`, `service/DashboardQueryService.java`, `dto/request/TaskReviewReviewInput.java`.

**Hợp đồng** — `POST /api/tasks/{taskId}/review {submissionId,expectedVersion,decision,comment?,nextDeadlineAt?}`. Ánh xạ `APPROVED → ACCEPTED`, trả `reviewId,taskId,workStatus=DONE,award=10`. `FIX_REQUIRED` cần nhận xét và hạn xử lý hợp lệ, không cộng. Hàng đợi và dòng việc dùng cùng điều kiện `canReview`. Kiểm tra người nộp, người đang làm, phiên bản, kỳ và bài mới nhất. Trong một giao dịch ghi duyệt, đổi việc, ghi sổ và đóng bài hỗ trợ phù hợp. Dùng điểm của việc gốc.

**Nghiệm thu**

- [ ] Lan từ 10% lên 20%, còn 0, nhóm từ 60% lên 70%.
- [ ] Hai lần duyệt đồng thời chỉ có một dòng điểm. Lỗi ghi điểm hoàn tác cả duyệt và đổi trạng thái.
- [ ] Trả sửa vẫn còn 1, nộp lại duyệt được. Chặn tự duyệt, duyệt bài cũ, gửi mã bài khác việc. Nhóm thường vẫn phải chờ kỳ đóng.

### B06 · Đăng việc trực tiếp từ Nam hoặc Minh

**Phụ thuộc** — B02, B03. **Mục tiêu** — Một lần xác nhận tạo một bài công khai, không lộ lý do cá nhân.

**Tệp** — `controller/TaskHelpController.java`, `controller/TaskSupportPostController.java`, `service/TaskSupportPostService.java`, `repository/TaskSupportPostServiceSql.java`, `repository/SupportPostRepository.java`.

**Hợp đồng** — `POST /api/tasks/{taskId}/help-request` dành cho người đang phụ trách, `POST /api/tasks/{taskId}/publish-support` dành cho trưởng nhóm đăng việc trễ. Nhận `{expectedVersion}`, trả 201 `{requestId,taskId,status:OPEN,pointsPercent:10,deadlineAt,targetDeadlineAt}`. Mã yêu cầu dùng chính mã bài đăng. Tạo phần công khai từ tên, phạm vi công khai, đầu ra, độ khó, hạn và điểm. Không chép lý do, ghi chú, báo cáo hoặc ảnh riêng vào dữ liệu chia sẻ. Việc Hải giữ hạn gốc và có hạn xử lý dự kiến theo lựa chọn 4.

**Nghiệm thu**

- [ ] Nam đăng việc mình, Minh đăng một việc của Hải, có đúng hai bài mở và hai sự kiện.
- [ ] Từ chối sai vai trò, việc đã xong, đang chờ duyệt hoặc trùng. Gửi đồng thời không tạo hai bài.
- [ ] Kiểm tra phản hồi danh sách, chi tiết và sự kiện bằng chuỗi riêng tư đánh dấu. Yêu cầu riêng ở nhóm thường vẫn chỉ gửi trưởng nhóm.

### B07 · Báo kênh Slack ngay khi mở bài hỗ trợ

**Phụ thuộc** — B06. **Mục tiêu** — Hai lần đăng hợp lệ sinh hai tin tiếng Việt, mỗi tin dẫn thẳng đến đúng việc.

**Tệp** — `service/SlackBusinessEvents.java`, `service/SlackDeliveryWorker.java`, `service/SlackNotificationDelivery.java`, `repository/NotificationLogRepository.java`, `service/TaskSupportPostService.java`. Rà soát câu chữ trong `SubmissionReviewService.java`, `SupportWorkspaceService.java`, `DeadlineNotificationService.java` và `WorkspaceSlackNotificationController.java`.

**Hợp đồng** — Tách phần gửi HTTP dùng chung từ bộ gửi webhook hiện có. Sau khi giao dịch thành công, gửi `SUPPORT_POST_OPENED` tới webhook của nhóm, dùng `SLACK_WEBHOOK_<UUID viết hoa bỏ dấu gạch>` và `APP_BASE_URL`. Khóa chống lặp theo nhóm, lượt, bài, vòng và đích. Ghi `notification_logs` với nguồn `EVENT`, không lưu bí mật. Không gửi thêm tin cùng sự kiện qua bot. Không chuyển bài hỗ trợ qua truy vấn chỉ dành cho nhắc kỳ.

> Cần hỗ trợ · Hoàn thiện trang báo cáo · Hạn 18/12 17:00 · +10% · Mở khu hỗ trợ

Tên và hạn lấy từ việc thật, hiển thị giờ Việt Nam. Liên kết `/support-workspace?workspaceId={id}&postId={requestId}`. Việc trễ phân biệt hạn cũ và hạn xử lý. Không hiển thị mã quyết định thô hoặc lý do cá nhân.

**Nghiệm thu**

- [ ] Máy chủ Slack giả nhận đúng hai tin cho Nam và Hải ngay sau khi ghi thành công. Gửi lại cùng yêu cầu hoặc hoàn tác không thêm tin.
- [ ] Thiếu cấu hình, lỗi HTTP và hết thời gian chờ có trạng thái riêng, không làm mất bài đăng hay tự phát lại khi chưa rõ kết quả.
- [ ] Nhắc kỳ, gửi thử, quét hạn và thông báo cá nhân cũ vẫn chạy.

### B08 · Nhận ngay việc gốc, chống nhận trùng

**Phụ thuộc** — B05, B06. **Mục tiêu** — Lan nhận việc trong một thao tác, chưa được cộng điểm.

**Tệp** — `controller/SupportWorkspaceController.java`, `service/SupportWorkspaceService.java`, `repository/SupportWorkspaceServiceSql.java`, `dto/request/SupportClaimInput.java`, `repository/TaskPlanServiceSql.java` nếu thiếu trường nhận diện.

**Hợp đồng** — `POST /api/support-requests/{requestId}/claim {expectedPostVersion,expectedTaskVersion,scopeRevision}` trả `{status:CLAIMED,taskId,currentAssigneeId,handoffId,award:null}`. Khóa nhóm, việc và bài theo thứ tự nhất quán. Kiểm tra còn mở, đúng phiên bản và phạm vi, chưa ghi điểm, người nhận là thành viên khác. Ghi đề nghị được chọn và bàn giao trong cùng giao dịch để tương thích ràng buộc và truy vấn duyệt Q10. Người xác nhận là người thực nhận, không tạo đồng thuận giả. Lưu `ASSIGNED`, quy đổi thành `CLAIMED` cho giao diện mẫu. Giữ nguyên mã việc, người gốc và điểm, chuyển việc sang đang làm. Với Hải ghi sự kiện đổi hạn khi nhận.

**Nghiệm thu**

- [ ] Hai người nhận đồng thời có một người thắng, một phản hồi 409. Không cho tự nhận, trưởng nhóm nhận hoặc nhận bài đã đóng.
- [ ] Việc Nam chuyển sang Lan, tổng vẫn 10 việc, 7 dòng điểm sau B05. Lan 20% đã xác nhận và 10% chờ, Nam vẫn 10%.
- [ ] Thử riêng việc Hải, người nhận nộp được trong kỳ mở, báo cáo cũ không đổi. Quy trình bàn giao ngoài mẫu vẫn yêu cầu đồng thuận.

### B09 · Tách điểm đã xác nhận và điểm chờ duyệt

**Phụ thuộc** — B05, B08. **Mục tiêu** — Hai số và lịch sử cùng phản ánh một nguồn dữ liệu.

**Tệp** — `controller/ContributionController.java`, `service/SupportWorkspaceService.java`, `repository/SupportWorkspaceServiceSql.java`.

**Hợp đồng** — Giữ `GET W/contributions/me` và `/history`. `confirmedPoints` từ sổ điểm. `pendingPoints` dùng lại tổng `potentialRemaining` của việc kế hoạch đã duyệt, đang phụ trách, chưa xong, gồm cả chờ nghiệm thu. Giữ trường cũ cho nơi đang dùng. Điều chỉnh phạm vi ghi nhận ở nhóm mẫu, bổ sung trạng thái hiện hành vào lịch sử, phân biệt sự kiện nhận và ghi điểm.

**Nghiệm thu**

- [ ] Lan lần lượt có cặp đã xác nhận/chờ là 10/10 → 20/0 → 20/10 → 30/0. Nộp và trả sửa không tự cộng.
- [ ] Nam từ 10/10 về 10/0 khi chuyển việc. Tổng xác nhận 60 → 70 → 70 → 80, quỹ 100%, hai việc của Hải còn 20%.
- [ ] Không dùng số thập phân hoặc cộng hai lần cùng việc.

## C · Giao diện gọn, đọc nhanh

**Áp dụng cho C01–C06** — Dùng NG-ZORRO, năm mục “Tổng quan”, “Việc của tôi”, “Khu hỗ trợ”, “Đóng góp của tôi”, “Thành viên”. Giữ hai mẫu HTML và quy tắc giao diện ở bảng đối chiếu. Nền trang `#F5F7FA`, thẻ trắng, viền `#E8E8E8`, thao tác chính `#108EE9`. Dùng số 24–36 px, nhãn 1–4 từ, lưới 2–3 cột trên máy tính và một cột trên điện thoại. Mỗi thẻ thành viên tối đa bốn nhóm thông tin. Khung chi tiết đóng mặc định, trượt từ phải, rộng 480–500 px hoặc toàn màn hình điện thoại, đóng bằng Esc, dấu × hoặc bấm nền mờ. Không mở thêm màn hình riêng cho người hỗ trợ.

| Ý nghĩa | Chữ | Nền nhãn | Viền |
|---|---|---|---|
| Xanh · Đúng tiến độ | `#15803D` | `#DCFCE7` | `#22C55E` |
| Vàng · Cần chú ý | `#B45309` | `#FEF3C7` | `#F59E0B` |
| Đỏ · Quá hạn | `#B91C1C` | `#FEE2E2` | `#EF4444` |

Dùng xanh dương hoặc tím nhạt cho điểm chờ và **+10%**. Có chữ hoặc biểu tượng đi kèm màu. Mọi thao tác có trạng thái đang xử lý, lỗi ngắn bằng tiếng Việt và cách thử lại.

### C01 · Chọn người, tách phiên và đặt lại

**Phụ thuộc** — B01, B02. **Mục tiêu** — Minh, Lan, Nam dùng ba cửa sổ cùng trình duyệt.

**Tệp** — `features/auth/login/login-page.component.*`, `shared/layout/app.component.*`, `app-page-view.ts`, `core/auth/session.service.ts`, `core/navigation/feature-routes.ts`, `core/api/auth-api.service.ts`, `core/interceptors/idempotency.interceptor.ts`. Thay chỗ tự đọc mã đăng nhập trong `team-dashboard`, `my-tasks`, `support-workspace`, `contributions`.

**Hợp đồng** — Dùng B01–B02. Phiên mẫu lưu theo cửa sổ bằng `sessionStorage`, thống nhất lấy mã qua `SessionService`. Mở tổng quan đúng nhóm hoặc quay lại liên kết nội bộ hợp lệ từ Slack. Bổ sung khóa chống lặp cho đường dẫn mới ngoài `/api/workspaces/`. Khi đổi lượt, bỏ dữ liệu cũ và tải lại.

**Nghiệm thu**

- [ ] Năm thẻ tên, vai trò, nút “Vào nhanh”. Nút “Đặt lại bản mẫu” ở góc dưới dành cho người có quyền. Một bấm hiện “Đã về tuần 6”.
- [ ] Đăng nhập, tải lại, đăng xuất ở một cửa sổ không đổi hai cửa sổ kia.
- [ ] Chế độ tắt vẫn dùng màn đăng nhập thường.

### C02 · Tổng quan nhóm trong một giây

**Phụ thuộc** — B03, B05, C01. **Mục tiêu** — Đọc ngay “Tuần 6/10”, “Hơi chậm”, người còn việc và người trễ.

**Tệp** — `features/dashboard/team-dashboard.component.*`, `dashboard-page-view.ts`, `core/models/phase2.models.ts`, `shared/utils/phase2.util.ts`.

**Hợp đồng** — Dùng B03, `canReview` từ B05. Vòng trạng thái thay tỷ lệ. Thẻ gồm tên, chỉ báo màu có nhãn, số “Còn tuần này”, tình trạng bổ sung. Tải lại sau thao tác thành công và khi cửa sổ được chọn lại. Chỉ trưởng nhóm được lọc chi tiết người khác.

**Nghiệm thu**

- [ ] Đúng 5 người và màu A02, không hiện phần trăm tiến độ. Hải hiện “Bỏ lỡ 2 kỳ · Trễ 2 việc” dù số tuần này là 0.
- [ ] Bấm Hải thấy việc trễ trước, việc xong cuối, không trùng hàng.
- [ ] Lan nộp vẫn hiện 1 và “Chờ duyệt”, Minh duyệt xong hiện 0 màu xanh, không cần tải lại thủ công.

### C03 · Chọn ảnh, nộp và duyệt trên cùng luồng

**Phụ thuộc** — B04, B05, C02. **Mục tiêu** — Lan thấy trước ảnh, Minh xem đúng ảnh lớn và duyệt ngay.

**Tệp** — `features/tasks/{my-tasks,task-drawer,task-dialogs}/`, `features/tasks/task-page-view.ts`, `features/dashboard/team-dashboard.component.ts`, `features/dashboard/dashboard-dialogs/`, `dashboard-page-view.ts`, `core/api/{tasks,dashboard}-api.service.ts`, `core/models/phase2.models.ts`.

**Hợp đồng** — Dùng B04–B05. Chọn ảnh hoặc “Dùng ảnh mẫu”, xem trước, đổi ảnh, ghi chú tùy chọn, “Nộp kết quả”. Minh xem lần nộp mới nhất, nút xanh “Duyệt đạt”, nút đỏ “Trả lại”, yêu cầu nhận xét và hạn mới khi trả sửa.

**Nghiệm thu**

- [ ] Ảnh đúng tỷ lệ, không tràn màn hình, lỗi tải có thể chọn lại mà không mất ghi chú.
- [ ] Đã nộp hoặc đã xong không còn biểu mẫu nộp. Trả lại cho phép nộp ảnh mới.
- [ ] Duyệt ngay kỳ mở được cho cả việc gốc và việc hỗ trợ, số cập nhật đúng C02.

### C04 · Nam nhờ giúp và Minh đăng việc trễ

**Phụ thuộc** — B06, B07, C02. **Mục tiêu** — Đăng đúng việc sau một lần xác nhận.

**Tệp** — `features/tasks/my-tasks/`, `features/tasks/task-drawer/`, `features/tasks/task-dialogs/`, `features/dashboard/team-dashboard.component.*`, `features/dashboard/dashboard-dialogs/`, các tệp `*-page-view.ts` liên quan.

**Hợp đồng** — Dùng B06. Nam chọn “Cần giúp đỡ” màu vàng trong chi tiết. Hộp xác nhận có tên, hạn, 10% và “Lý do được giữ riêng”. Minh chọn Hải, nút biểu tượng có chú thích “Đưa lên khu hỗ trợ”, xem rõ hạn cũ và hạn xử lý. Giao diện chỉ xác nhận kết quả đăng, không tuyên bố Slack đã nhận khi chưa có kết quả.

**Nghiệm thu**

- [ ] Không yêu cầu nhập lại mô tả hoặc lý do cá nhân.
- [ ] Sau khi đăng hiện “Đang cần hỗ trợ”, không bấm lặp. Hủy không tạo bài.
- [ ] Người khác không thấy thao tác của trưởng nhóm. Hai nhánh đều mở đúng bài qua liên kết Slack.

### C05 · Thẻ +10% và nhận hỗ trợ

**Phụ thuộc** — B08, C04. **Mục tiêu** — Lan thấy điểm và nhận ngay việc Nam.

**Tệp** — `features/support/support-workspace.component.*`, `shared/layout/support-contributions.less`, `core/api/support-api.service.ts`, `features/tasks/my-tasks/`, `features/tasks/task-drawer/`.

**Hợp đồng** — Dùng danh sách, chi tiết sẵn có và B08. Thẻ có tên, độ khó “Dễ / Vừa / Khó”, hạn, **+10%**, “Đang cần hỗ trợ”. Chi tiết có đầu ra, hạn, “+10% điểm đóng góp”, “Cộng sau khi duyệt” và “Nhận hỗ trợ”. Nhận thành công tải lại danh sách và mở đúng việc trong “Việc của tôi”.

**Nghiệm thu**

- [ ] Không có bước trưởng nhóm chọn người ở nhóm mẫu.
- [ ] Việc hiện một lần với nhãn “Việc hỗ trợ” và “Chờ duyệt — chưa tính điểm”. Nam không còn thấy việc trong danh sách đang phụ trách.
- [ ] Nếu người khác đã nhận, hiện “Đã có người nhận”, cập nhật danh sách. Liên kết của lượt cũ không mở nhầm việc.

### C06 · Hai con số đóng góp và lịch sử ngắn

**Phụ thuộc** — B09, C05. **Mục tiêu** — Phân biệt điểm đã có và điểm chưa được tính.

**Tệp** — `features/contributions/contributions.component.*`, `shared/layout/support-contributions.less`, `core/api/contributions-api.service.ts`.

**Hợp đồng** — Dùng B09. Hai thẻ “Điểm đã xác nhận” và “Điểm chờ duyệt”. Hiện dấu cộng khi điểm chờ dương. Lịch sử theo việc, phân biệt “Đã xong”, “Chuyển đi”, “Chờ duyệt — chưa tính điểm”. Không tính lại điểm từ số hàng lịch sử.

**Nghiệm thu**

- [ ] Sau khi nhận việc, Lan thấy **20%** và **+10%**. Sau duyệt thấy **30%** và **0%**.
- [ ] Nam giữ **10%**. Không có số lẻ hoặc hai dòng cùng báo cộng điểm cho một việc.
- [ ] Khi chuyển lại cửa sổ số liệu tự làm mới.

## D · Kiểm thử toàn luồng và triển khai

### D01 · Kiểm tra dữ liệu, quyền, giao dịch và Slack

**Phụ thuộc** — A01–B09, thực hiện sau C06. **Mục tiêu** — Chứng minh các ràng buộc trên PostgreSQL cục bộ và máy chủ Slack giả.

**Tệp** — `Week6SeedTest.java`, `Week6DemoFlowTest.java`, `Week6ConcurrencyTest.java`, `SlackBusinessEventTest.java`, `SlackDeliveryTest.java`, `Phase3MigrationUpgradeTest.java`, `Phase3LedgerIntegrityTest.java`, `TaskReviewTest.java`, `TeamDashboardTest.java`, hai tệp SQL A02.

**Hợp đồng kiểm tra** — Dữ liệu A02 cùng các yêu cầu và phản hồi B01–B09. Kiểm tra cả đường dẫn mới và đường dẫn cũ, các lượt đặt lại và hai cấu hình bật/tắt.

**Nghiệm thu**

- [ ] Trong `backend/` chạy `./mvnw test` với PostgreSQL cục bộ cấu hình qua biến môi trường. Không có kiểm thử lỗi. Kiểm tra nâng cấp từ bản cũ, khởi tạo sạch và bảo toàn dữ liệu nhóm khác.
- [ ] Thử đồng thời đăng, nhận, duyệt và đặt lại. Kiểm tra giao dịch bị hủy, mã phiên cũ, sai vai trò, ảnh lỗi, liên kết sai nhóm, hạn đã đóng. Không có việc nhân đôi, điểm âm, người hưởng sai hay dữ liệu nửa chừng.
- [ ] Kiểm tra riêng hai bài đăng qua webhook, khóa chống trùng, không lộ lý do và không gửi tin khi hoàn tác. Thử luồng cũ ngoài nhóm mẫu, gồm cả nhắc hạn và bàn giao có đồng thuận.

### D02 · Diễn tập sáu luồng trên máy tính và điện thoại

**Phụ thuộc** — C01–C06, D01. **Mục tiêu** — Chạy được từ đầu đến cuối bằng ba cửa sổ mà không sửa dữ liệu thủ công.

**Tệp** — `frontend/e2e/week6-demo.spec.ts`, `frontend/e2e/week6-screenshots.spec.ts`, `frontend/playwright.config.ts`, `frontend/src/app/core/interceptors/idempotency.interceptor.spec.ts`, `docs/DEMO_TUAN_6.md`.

**Hợp đồng kiểm tra** — Mở ba trang trong cùng ngữ cảnh trình duyệt để phát hiện lỗi chia sẻ phiên. Tách lượt chạy dùng chung nhóm mẫu để tránh hai bộ kiểm thử đặt lại lẫn nhau. Kiểm chứng giao diện theo các mốc sau.

| Thao tác | Kết quả bắt buộc |
|---|---|
| Đặt lại, vào Minh, Lan, Nam | Đúng 3 danh tính, 5 thẻ, nhóm “Hơi chậm”, 60% xác nhận trong dữ liệu |
| Lan nộp ảnh | Còn 1, chờ duyệt, Minh xem được ảnh |
| Minh duyệt | Lan còn 0, xanh, 20% xác nhận, nhóm 70% |
| Nam nhờ giúp, Minh đăng một việc Hải | Hai bài độc lập, hai tin mở đúng bài, không lộ lý do |
| Lan nhận việc Nam | Đúng mã việc gốc, Lan 20% và +10% chờ, Nam 10%, nhóm vẫn 70% |
| Lan nộp, Minh duyệt | Lan 30%, chờ 0%, Nam 10%, nhóm 80%, quỹ 100% |
| Đặt lại lần nữa | Đúng bảng A02, không còn bài đăng, dữ liệu cũ không ghi đè được |

**Nghiệm thu**

- [ ] Trong `frontend/` chạy lần lượt `npm run build`, `npm test`, `npx playwright test`. Ghi số bài đạt, lỗi, bỏ qua. Toàn bộ tình huống Tuần 6 phải chạy thật trên cả hai kích thước.
- [ ] Lưu ảnh 1440×900 và 390×844 cho chọn người, tổng quan, ảnh nộp và duyệt, Hải, khu hỗ trợ, việc mới nhận và hai trạng thái điểm. Không tràn ngang. Đọc được nhãn, trạng thái, số và nút chính. Không có mã tiếng Anh trên màn hình.
- [ ] Thử nhánh trả sửa rồi nộp lại và nhận việc của Hải trong lượt riêng. Chạy lại toàn bộ luồng chính lần hai chỉ bằng nút đặt lại.

### D03 · Triển khai và nghiệm thu tại địa chỉ trình diễn

**Phụ thuộc** — A02, D01, D02. **Mục tiêu** — Chạy trên Render, Vercel, Supabase và kênh Slack trình diễn đã được chỉ định.

**Tệp** — `docs/DEMO_TUAN_6.md`, `REPORT.md`. Đối chiếu `backend/Dockerfile`, `backend/src/main/resources/application.yml`, `frontend/scripts/write-api-config.mjs`, `frontend/vercel.json`. Chỉ chỉnh cấu hình còn thiếu.

**Hợp đồng vận hành** — Máy chủ dùng biến môi trường kết nối PostgreSQL, JWT, quyền trình diễn, Supabase Storage, webhook theo mã nhóm và `APP_BASE_URL`. Giao diện dùng `API_BASE_URL`. Kiểm tra nguồn được phép truy cập và quyền tải ảnh. Cấu hình webhook riêng với bot. Tệp hướng dẫn nêu cách bật/tắt chế độ, cấp quyền trước buổi chạy, nạp A02 và phục hồi phiên bản ứng dụng trước nếu lỗi.

**Nghiệm thu**

- [ ] Xác nhận đúng dự án Supabase và lịch sử Flyway theo A01–A02, kiểm tra `GET /api/health`, đăng nhập từng vai, đặt lại trên máy chủ và đối soát bằng SQL A02. Không dùng cấu hình phát triển trên bản triển khai.
- [ ] Chạy bảng D02 trên địa chỉ triển khai. Kiểm tra ảnh từ cửa sổ Minh sau tải lại, hai tin Slack thật trên kênh được phép và hai liên kết HTTPS đúng nhóm, đúng bài. Ghi riêng bằng chứng thật và kết quả mô phỏng. Thiếu kênh hoặc quyền gửi thì để mục này chưa đạt.
- [ ] Đặt lại lần cuối. Xác nhận **Tuần 6/10, 5 người, 10 việc, 100% quỹ, 60% đã xác nhận, 2 việc tuần này, 2 việc trễ, 0 bài hỗ trợ**. Ghi phiên bản, ngày chạy, kết quả, ảnh và cách khôi phục vào biên bản. Không ghi mã bí mật.

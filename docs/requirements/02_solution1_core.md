# HANARE — Solution 1: Quản lý kế hoạch và checkpoint nhóm

> **Loại tài liệu:** Yêu cầu chức năng và luồng nghiệp vụ cho Developer (MVP).  
> **Mục tiêu:** Giúp cả nhóm an tâm về tiến độ nhờ kế hoạch được xác nhận, báo cáo tập trung mỗi tuần và kết quả do TL nghiệm thu.  
> **Phạm vi:** Solution 1; chưa mô tả giao diện mascot hay tính điểm đóng góp chi tiết. **Điểm vào báo giúp đỡ** được đặt ở task Solution 1 và chuyển sang Solution 2 nếu TL quyết định công khai hỗ trợ.

## 1. Overview

HANARE dành cho nhóm sinh viên làm project. Trưởng nhóm (**TL**) phân chia các **module lớn** sau cuộc họp. Mỗi thành viên (**Member**) tự phân tích module của mình thành các task nhỏ, đề xuất kế hoạch rồi gửi TL duyệt.

Nhóm thống nhất **một checkpoint chung mỗi tuần** để tập trung báo cáo các task có deadline thuộc kỳ đó. Mỗi task vẫn có ngày bắt đầu và deadline phục vụ lập kế hoạch, nhưng **không tạo yêu cầu báo cáo bắt buộc riêng theo từng deadline**. Sau checkpoint, TL kiểm tra bằng chứng, nghiệm thu hoặc trả lại task cần sửa. Các task tồn đọng được ưu tiên ở kỳ tiếp theo, không bị mất lịch sử.

## 2. Luồng chung

1. **Họp & phân công:** TL trao đổi với nhóm, giao module lớn và người phụ trách; nhóm thống nhất ngày/giờ checkpoint hằng tuần.
2. **Member lập kế hoạch:** Member chia module thành task nhỏ; khai báo tên, mô tả, đầu ra/tiêu chí nghiệm thu, ngày bắt đầu, deadline và độ khó.
3. **TL duyệt kế hoạch:** Member gửi task → `PENDING_APPROVAL`. TL `APPROVED` hoặc trả lại kèm comment; Member sửa rồi gửi lại. Chỉ kế hoạch đã duyệt mới có hiệu lực.
4. **Thực hiện:** Member làm task, có thể gửi kết quả/minh chứng sớm; khi khó khăn thì bấm **`Cần giúp đỡ`** tại task cá nhân hoặc task checkpoint để báo riêng TL; không bị buộc cập nhật nhiều lần trong tuần.
5. **Checkpoint hằng tuần:** Trước giờ chốt **6 giờ**, hệ thống gửi thông báo chung. Member báo cáo tập trung một lần cho toàn bộ task đến hạn trong kỳ (gồm task đã gửi kết quả). Dữ liệu đã nộp sớm được điền sẵn.
6. **TL nghiệm thu:** Hết checkpoint, TL nhận thông báo/tổng hợp; xem lần lượt từng Member và task. Nghiệm thu đạt → `DONE`; chưa đạt → trả lại kèm nhận xét và deadline sửa cho kỳ tiếp theo.
7. **Theo dõi tiếp:** Dashboard và danh sách task ưu tiên việc quá hạn, chưa báo cáo, đang cần sửa; giữ nguyên dữ liệu/hạn cũ để đối chiếu. Task được TL bàn giao từ workspace Solution 2 xuất hiện như task thường trong **My Tasks và checkpoint** của Helper; không có trang thực hiện hỗ trợ riêng.

**Quy tắc kỳ:** Task có deadline thuộc khoảng `(thời điểm checkpoint trước, thời điểm checkpoint hiện tại]` được báo cáo trong kỳ hiện tại. Deadline đúng giờ chốt thuộc kỳ hiện tại.

## 3. Vai trò và chức năng tổng quát

| Vai trò | Chức năng chính |
|---|---|
| **Member** | Nhận module; tạo/chỉnh kế hoạch task; gửi TL duyệt; xem dashboard và danh sách task; nộp minh chứng/báo cáo checkpoint; sửa task bị trả lại; đề xuất đổi deadline; bấm `Cần giúp đỡ` tại task để gửi riêng TL; nhận và hoàn thành task được bàn giao từ Solution 2 qua cùng My Tasks/checkpoint. |
| **TL** | Giao module và quản lý thành viên; thiết lập lịch checkpoint đã thống nhất; duyệt/trả lại kế hoạch và yêu cầu đổi deadline; theo dõi tiến độ nhóm; sau checkpoint nghiệm thu từng task; yêu cầu sửa, chốt hạn xử lý tiếp; liên hệ thành viên thiếu cập nhật và xử lý nguy cơ. |

> TL cũng là một thành viên của nhóm. Nếu TL có task của chính mình, việc tự nghiệm thu phải được kiểm soát theo quy tắc duyệt độc lập đã nêu trong đặc tả gốc.

## 4. Các màn hình và nghiệp vụ của Member

### M1. Create Task — Tạo kế hoạch task

**Mục đích:** Chuyển module lớn được giao thành các đầu việc nhỏ, rõ phạm vi và thời gian.

**FE bắt buộc:** Form tạo task có các trường:
- **Tên task**.
- **Mô tả công việc**.
- **Đầu ra mong đợi / tiêu chí nghiệm thu**.
- **Thời gian bắt đầu**.
- **Deadline (thời gian kết thúc)**.
- **Độ khó:** `HARD` — **đỏ pastel**; `MEDIUM` — **vàng pastel**; `EASY` — **xanh pastel**.

**Nghiệp vụ:** Member có thể lưu nháp → gửi cho TL duyệt (`PENDING_APPROVAL`). TL duyệt → `APPROVED`. Nếu TL trả lại kèm comment, Member chỉnh sửa và gửi lại; task chưa được duyệt không được coi là cam kết chính thức. Ngày bắt đầu không được sau deadline. Các task thuộc đúng module/nhóm của Member.

**Phần FE còn lại:** Developer tự thiết kế cách tạo nhiều task, hiển thị nháp, validation và phản hồi lỗi sao cho thuận tiện.

### M2. Team Dashboard — Tổng quan nhóm

**Mục đích:** Mọi Member nhanh chóng biết tiến độ chung và công việc cần tập trung trong checkpoint hiện tại.

**FE bắt buộc:**
- **Khu vực đầu trang (header):** thể hiện **tiến độ chung của cả nhóm**.
- **Ngay bên dưới:** tổng hợp **các task có deadline thuộc checkpoint tuần này**.
- **Task tồn đọng checkpoint trước**, task đã bị TL trả lại do chưa đạt và task cần xử lý gấp phải **được đưa lên đầu hàng đợi, hiển thị nổi bật**. Developer tự lựa chọn cách trình bày/cảnh báo phù hợp.
- Dùng chung cho TL và Member, nhưng các hành động hiển thị tùy quyền.

**Nghiệp vụ:** Task `DONE` chỉ là task đã được nghiệm thu; `SUBMITTED` phải ghi rõ đang chờ TL. Thông tin tiến độ không được lấy lời tự khai làm kết quả đã xác nhận. Thiếu cập nhật checkpoint phải tách khỏi kết luận chậm tiến độ.

**Phần FE còn lại:** Developer tự phân tích cách tính/diễn giải tỷ lệ tiến độ để đề xuất TL chốt, lựa chọn card, filter, trạng thái, biểu đồ, màu sắc và bố cục phù hợp; không bắt buộc mascot.

### M3. Task Report / Checkpoint Popup — Báo cáo kết quả task

**Mục đích:** Cho Member nộp kết quả có căn cứ để TL nghiệm thu, nhưng chỉ cần báo cáo tập trung trong một checkpoint chung.

**FE bắt buộc:** Popup/chi tiết task hiển thị **thông tin đã tạo ở M1**; bổ sung nơi nhập **mô tả kết quả và link/minh chứng** (có thể hỗ trợ file nếu dev đề xuất) và nút **`Cần giúp đỡ`** để gửi riêng TL. Áp dụng tương tự cho task được chuyển từ Solution 2 sang Helper.

**Nghiệp vụ:**
1. Member có thể gửi kết quả ngay khi làm xong; lưu trạng thái `SUBMITTED`, **chưa phải `DONE`**.
2. Khi đến checkpoint, hệ thống gom **toàn bộ task có deadline thuộc kỳ**, kể cả task đã nộp. Task nộp sớm hiển thị sẵn kết quả để xác nhận nhanh; không yêu cầu nhập lại.
3. Member khai task đã nộp/chưa nộp, tiến độ/vướng mắc nếu chưa xong, và gửi **một báo cáo kỳ**. Báo cáo thiếu thông tin cần thiết phải hiển thị phần còn thiếu.
4. Đến giờ chốt, bản báo cáo kỳ được khóa để TL kiểm tra. Không sửa ngược dữ liệu checkpoint đã chốt.

**Thông báo:** Trước checkpoint **6 giờ**, thông báo cho tất cả thành viên đang hoạt động, **bao gồm TL**. Nhóm triển khai chọn **một kênh khả thi** (Slack/Messenger/Zalo hoặc giải pháp tương đương), đồng thời cần có thông báo trong ứng dụng để truy vết. **Không nhắc yêu cầu báo cáo riêng khi từng deadline task đến gần.**

### M4. My Tasks — Danh sách công việc và đề xuất thay đổi

**Mục đích:** Member dễ tìm việc cần làm và xem lại lịch sử task.

**FE bắt buộc:** Có trang hiển thị **toàn bộ task Member hiện phụ trách** (bao gồm task nhận làm thay từ Solution 2), mặc định ưu tiên task chưa làm, tồn đọng, cần sửa; **task hoàn thành đẩy xuống cuối**. Có thể mở chi tiết task để xem comment và minh chứng; mỗi task đang phụ trách có nút **`Cần giúp đỡ`**.

**Nghiệp vụ:** Bấm `Cần giúp đỡ` → nhập khó khăn/nguyên nhân và phần cần hỗ trợ → gửi thông báo **chỉ cho TL**. TL liên hệ xử lý riêng; nếu cần làm thay thì TL mới đăng lên workspace của Solution 2. Hành động này không tự đổi deadline, người thực hiện hoặc điểm. Member có thể đề xuất sửa deadline hoặc nội dung kế hoạch. Đề xuất chuyển sang `PENDING_APPROVAL`; **deadline/kế hoạch đã duyệt trước đó vẫn có hiệu lực** đến khi TL duyệt bản mới. Thay đổi phải lưu lịch sử, không ghi đè bản cũ.

## 5. Các màn hình và nghiệp vụ của TL

### L1. Module & Plan Review — Quản lý phân công và duyệt kế hoạch

**Mục đích:** TL kiểm soát kế hoạch do từng Member xây dựng từ module đã giao.

**FE bắt buộc:** Có khu vực quản lý thành viên/module và **hàng đợi kế hoạch `PENDING_APPROVAL`**, giúp TL xem **độ khó, thời gian, deadline, mô tả và đầu ra/tiêu chí nghiệm thu** của task; có hành động **Approve** hoặc **Comment và trả lại**.

**Nghiệp vụ:**
- `Approve` → task/phiên bản kế hoạch `APPROVED`; gửi thông báo cho Member.
- `Yêu cầu chỉnh sửa` → bắt buộc nhập nhận xét; Member sửa và gửi lại, TL kiểm tra lần nữa.
- Yêu cầu đổi deadline sau khi duyệt cũng đi qua cùng cơ chế xét duyệt; trong khi chờ, hạn cũ vẫn hiệu lực.

**Phần FE còn lại:** Dev tự thiết kế màn hình riêng hay khu vực tích hợp vào dashboard để TL duyệt nhanh, có thể lọc theo Member/trạng thái.

### L2. Team Dashboard & Checkpoint Review — Theo dõi và nghiệm thu cuối tuần

**Mục đích:** TL có cái nhìn tổng quan trước khi đi vào kiểm tra từng Member.

**FE bắt buộc:**
- Dashboard chung có phần tiến độ nhóm và các task checkpoint tuần này như M2.
- Sau giờ chốt, có **các khung theo từng Member** để TL biết người nào đã báo cáo đủ, thiếu báo cáo, có task trễ hoặc cần sửa.
- **Khung màu xanh/không màu** biểu thị tình trạng ổn định, **vàng** khi có một số task cần chú ý, **đỏ** khi nhiều task trễ hoặc nguy cơ lớn. **Developer tự phân tích và đề xuất ngưỡng cụ thể cùng UI**, sau đó TL/Product Owner chốt trước khi triển khai logic cuối cùng.
- Click vào Member để xem **tất cả task đang phụ trách và lịch sử DONE**, không chỉ task của checkpoint hiện tại; click task để xem chi tiết và minh chứng.
- **Ưu tiên hiển thị trong danh sách Member:** task quá hạn chưa có kết quả hợp lệ lên đầu, **tên task đỏ pastel**; task Member đã bấm `Cần giúp đỡ` lên nhóm ưu tiên, **vàng pastel**; task đồng thời quá hạn và cần giúp dùng nhấn đỏ + nhãn cần hỗ trợ, không xuất hiện trùng; task `DONE` ở cuối. Task `SUBMITTED` đúng hạn chờ TL duyệt có nhãn riêng, không tô đỏ chỉ vì TL chưa duyệt.
- Tại task chưa DONE đủ điều kiện, TL có nút **`Đưa lên Workspace`** hỗ trợ Solution 2, sau khi xác minh nhu cầu; không bắt buộc phải tạo màn quản lý hỗ trợ riêng.

**Nghiệp vụ:**
1. Đúng giờ checkpoint: đóng báo cáo kỳ; **gửi một thông báo tổng hợp cho TL** để kiểm tra, kể cả khi mọi người đã nộp đầy đủ.
2. TL duyệt **từng task dựa trên minh chứng** của kỳ đã chốt:
   - **Đạt:** `ACCEPTED` → task `DONE`.
   - **Chưa đạt:** `FIX_REQUIRED` hoặc `UPDATE_REQUIRED`; **bắt buộc nhập nhận xét/lỗi**; báo lại Member.
   - **Chưa nộp:** hiển thị thiếu kết quả; TL xác minh và lên kế hoạch xử lý tiếp.
3. Task cần sửa/chưa nộp: TL **chốt deadline xử lý tiếp** thuộc checkpoint sau và đưa lên đầu danh sách cần ưu tiên. Giữ **cùng task ID**, deadline gốc, lần nộp cũ và nội dung review.
4. Task Member đã nộp nhưng TL **chưa kịp duyệt** vẫn `SUBMITTED` ở hàng đợi kỳ cũ; không tự chuyển kỳ và không quy lỗi trễ cho Member do TL chậm nghiệm thu.

**Lưu ý đánh giá:** Màu chỉ là tín hiệu; phải có nhãn chữ và số task giải thích. Không coi im lặng là bằng chứng thành viên bỏ việc.

### L3. Risk Follow-up — Theo dõi thiếu báo cáo / khó khăn

**Mục đích:** Tránh bỏ quên việc tồn đọng khi một Member không cập nhật hoặc gặp trở ngại.

**Nghiệp vụ:** Hết checkpoint, TL thấy ai chưa báo cáo, liên hệ xác minh; Member có thể chủ động bấm `Cần giúp đỡ` từ My Tasks hoặc danh sách task của checkpoint để báo riêng TL bất cứ lúc nào. Nếu thành viên không liên lạc được và task có nguy cơ ảnh hưởng tiến độ, TL có thể chọn ngay task ở danh sách Member rồi bấm **`Đưa lên Workspace`** để đăng toàn bộ task chưa được nghiệm thu lên workspace hỗ trợ Solution 2 để người khác tự nguyện đề nghị nhận. **Chỉ khi TL chọn Helper và xác nhận bàn giao**, task mới chuyển sang My Tasks/checkpoint của Helper. Không tự động phân công thay hay công khai nội dung riêng tư.

**FE:** Có thể tích hợp danh sách việc cần chú ý và thao tác xử lý vào dashboard/chi tiết task; **không yêu cầu màn hình riêng**. Dev tự đề xuất phương án phù hợp.

## 6. Quy tắc bắt buộc và trường hợp biên

1. **Một checkpoint báo cáo chính thức/tuần:** Không gửi reminder bắt buộc theo từng task. Deadline riêng vẫn dùng để phân loại kỳ và đánh giá thực hiện.
2. **Nộp ≠ Hoàn thành:** Member nộp đúng hạn nhưng TL chưa duyệt phải ghi `SUBMITTED`; chỉ TL nghiệm thu mới là `DONE`.
3. **Thiếu báo cáo ≠ thiếu kết quả:** Có thể Member đã nộp minh chứng nhưng quên báo cáo tuần; không được tự kết luận task chưa làm.
4. **TL duyệt muộn:** Thời gian xét nộp đúng hạn là thời điểm bản kết quả được **chấp nhận** đã nộp, không phải thời gian TL bấm duyệt. Bản nộp bị trả lại chưa được coi là hoàn thành đạt yêu cầu.
5. **Sửa/chuyển kỳ:** Không xóa lịch sử cũ hoặc tự đổi deadline; một task không bị nhân thành nhiều task khi sửa nhiều tuần.
6. **Đề xuất thay đổi đang pending:** Không được áp dụng hạn/phạm vi mới lên dashboard trước khi được duyệt.
7. **Đúng giờ chốt:** Task deadline đúng thời điểm checkpoint thuộc kỳ này. Sau giờ chốt không sửa lại báo cáo tuần cũ.
8. **Thiếu dữ liệu:** Chưa có task đến hạn hoặc chưa đủ thông tin không được hiển thị như đã hoàn thành hết.
9. **Phân quyền:** Member không tự approve kế hoạch hay nghiệm thu task; mọi thao tác quan trọng được backend kiểm tra theo đúng nhóm/người dùng.
10. **Chống trùng:** Bấm gửi/duyệt nhiều lần, scheduler chạy lại không được tạo báo cáo, thông báo hoặc quyết định trùng.

## 7. Yêu cầu phi chức năng tối thiểu

- **Dễ dùng:** Member báo cáo tuần nhanh với dữ liệu task đã nộp được điền sẵn; responsive cho máy tính và điện thoại.
- **An toàn:** Phân quyền TL/Member ở backend; bảo vệ minh chứng, báo khó khăn riêng và dữ liệu nhóm.
- **Tin cậy:** Thông báo không gửi trùng; lỗi mạng không làm mất nội dung đang nhập; deadline/giờ chốt dùng múi giờ nhóm và giờ server.
- **Minh bạch:** Có lịch sử ai gửi, ai duyệt, khi nào, comment gì; giữ snapshot checkpoint đã chốt.

## 8. Yêu cầu nghiệm thu tối thiểu

- [ ] Member nhận module, tự tạo task đủ 6 nhóm thông tin và gửi TL; task ở `PENDING_APPROVAL`.
- [ ] TL xem được độ khó/deadline/đầu ra, approve hoặc trả lại kèm comment; Member có thể sửa gửi lại.
- [ ] Task chỉ bắt đầu có cam kết chính thức sau duyệt; yêu cầu đổi deadline chờ duyệt không làm đổi hạn đang hiệu lực.
- [ ] Dashboard tất cả thành viên thấy tiến độ nhóm và các task đến hạn checkpoint tuần; task tồn đọng/cần sửa được ưu tiên.
- [ ] Trước giờ checkpoint 6 giờ có nhắc chung; không bắt buộc báo cáo riêng theo từng deadline task.
- [ ] Member có thể nộp kết quả sớm; báo cáo checkpoint tổng hợp và điền sẵn thông tin, không nộp lại minh chứng nếu đã có.
- [ ] Hết checkpoint, TL nhận tổng hợp và xem từng Member → từng task → minh chứng. TL cũng xem được toàn bộ task Member; task quá hạn tên đỏ pastel ở đầu, task cần giúp vàng pastel ở nhóm ưu tiên, DONE ở cuối và có nút `Đưa lên Workspace` ở task hợp lệ.
- [ ] TL approve → `DONE`; trả lại → comment bắt buộc, Member thấy yêu cầu sửa.
- [ ] Task bị trả lại/chưa nộp được TL chốt deadline kỳ sau; không mất deadline cũ và lịch sử.
- [ ] Task đã nộp nhưng chưa được TL duyệt không tự chuyển kỳ hoặc bị phạt vì TL duyệt muộn.
- [ ] Tại My Tasks và task ở checkpoint có nút `Cần giúp đỡ`; Member gửi riêng TL; chỉ TL quyết định có công khai lên workspace Solution 2 hay không.
- [ ] Task đã bàn giao hợp lệ từ Solution 2 xuất hiện trong My Tasks/checkpoint của Helper và sử dụng cùng quy trình nộp/nghiệm thu Solution 1.
- [ ] Task thiếu báo cáo được tách khỏi task thiếu kết quả; quyền dữ liệu giữa các nhóm được kiểm soát.

## 9. Các điểm Developer cần đề xuất, chưa tự chốt

1. **Thiết kế UI:** Ngoài các vị trí/trường/bố cục đã ghi rõ, tự đề xuất UX phù hợp từng màn; không cần thực hiện mascot.
2. **Cách tính phần trăm tiến độ chung:** Phải ghi rõ mẫu số/tử số và cách xử lý task chưa TL duyệt để tránh báo cáo sai.
3. **Ngưỡng màu các khung Member:** Đề xuất mức xanh/vàng/đỏ kèm lý do (đặc tả UX/UI v1.2 từng có ngưỡng xanh = đủ task, vàng = trễ 1–2, đỏ = trễ ≥3 hoặc TL xác nhận rủi ro; **yêu cầu mới cho phép dev đề xuất lại, cần Product Owner duyệt**).
4. **Kênh thông báo ngoài ứng dụng:** Chọn kênh có thể triển khai thực tế; làm rõ quyền/kỹ thuật tích hợp và phương án khi gửi lỗi.
5. **Ngoại lệ mất liên lạc:** Nếu bàn giao task và quyền lợi khi người gốc hoàn toàn không phản hồi, cần Product Owner chốt quy tắc trước khi thực hiện.

> **Ưu tiên khi mâu thuẫn:** Những thay đổi do Product Owner mô tả trong cuộc trao đổi này được ghi rõ: **TL giao module lớn, Member tự chia task; nhắc checkpoint trước 6 giờ (thay 7 giờ ở v1.2); báo cáo tập trung 1 kỳ/tuần, không nhắc báo cáo theo từng deadline; FE để dev tự đề xuất trừ các yêu cầu bắt buộc trên**. Các bất biến nghiệm thu, bảo toàn lịch sử, quyền hạn và checkpoint từ đặc tả v1.2 vẫn giữ.

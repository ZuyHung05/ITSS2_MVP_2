-- 01 · TeamPace | Bốn môn học, chạy độc lập trong Supabase SQL Editor.
-- Đổi THAY_EMAIL_DANG_KY bên dưới thành email đã đăng ký ở TeamPace.
-- Tùy chọn: điền email thứ hai nếu muốn đăng nhập cả hai vai trò.
-- Không sửa file trong db/migration. Không cần chạy phần demo tuần 6 trước.
DO $courses$
DECLARE
  main_email text := 'THAY_EMAIL_DANG_KY';
  second_email text := '';
  main_user uuid;
  second_user uuid;
  group_id uuid;
  group_name text;
  people uuid[];
  names text[];
  member_id uuid;
  course int;
  part int;
  slot int;
  module_id_new uuid;
  module_titles text[];
  old_period uuid;
  open_period uuid;
  last_close timestamptz;
  next_close timestamptz;
  first_day timestamptz;
  rec record;
  task_id_new uuid;
  original_id uuid;
  responsible_id uuid;
  task_state text;
  deadline timestamptz;
  effective_due timestamptz;
  difficulty_name text;
  weight numeric;
  snapshot jsonb;
  scope_data jsonb;
  post_id_new uuid;
  offer_id_new uuid;
  consent_id_new uuid;
  handoff_id_new uuid;
  submission_id_new uuid;
  review_id_new uuid;
  revision_note text;
  report_id_new uuid;
  task_ids jsonb;
  source_name constant text := 'TEAMPACE_COURSES_V1';
BEGIN
  PERFORM set_config('search_path','pg_catalog,public,pg_temp',true);
  PERFORM set_config('TimeZone','Asia/Ho_Chi_Minh',true);
  -- Khi chạy Flyway tùy chọn, có thể truyền hai tham số phiên thay vì sửa file.
  main_email := lower(btrim(coalesce(nullif(current_setting('teampace.main_email',true),''),main_email)));
  second_email := lower(btrim(coalesce(nullif(current_setting('teampace.second_email',true),''),second_email)));
  IF to_regclass('public.workspace_point_baseline') IS NULL OR to_regclass('public.task_evidence_image') IS NULL THEN
    RAISE EXCEPTION 'Chưa có đủ bảng TeamPace. Kiểm tra Flyway đến V26 trên schema public.';
  END IF;
  SELECT id INTO main_user FROM users WHERE lower(email)=main_email AND nullif(password_hash,'') IS NOT NULL;
  IF main_user IS NULL THEN
    RAISE EXCEPTION 'Hãy thay THAY_EMAIL_DANG_KY bằng email đã đăng ký mật khẩu ở TeamPace (bảng public.users).';
  END IF;
  IF second_email<>'' THEN
    SELECT id INTO second_user FROM users WHERE lower(email)=second_email AND nullif(password_hash,'') IS NOT NULL;
    IF second_user IS NULL OR second_user=main_user THEN
      RAISE EXCEPTION 'Email thứ hai phải là một tài khoản TeamPace khác đã đăng ký, hoặc để trống.';
    END IF;
  END IF;
  IF EXISTS (SELECT 1 FROM workspace_member WHERE user_id IN (main_user,second_user)
             AND workspace_id='26000000-0000-4000-8000-000000000001') THEN
    RAISE EXCEPTION 'Tài khoản Tuần 6 chỉ dùng riêng trong nhóm trình diễn.';
  END IF;

  -- Mỗi nhóm có bốn phần việc. Người dùng chính là trưởng nhóm ở môn 1, 3,
  -- phụ trách phần đầu ở môn 2, 4. Người thứ hai (nếu có) giữ vai trò đối ứng.
  FOR course,group_name,names,module_titles,revision_note IN
    VALUES
    (1,'Lập trình mạng · Chat TCP đa phòng',
      ARRAY['Quang Duy','Ngọc Linh','Đức Anh','Hà My','Tuấn Kiệt'],
      ARRAY['Giao thức TCP','Máy chủ phòng chat','Ứng dụng máy khách','Kiểm thử tải'],
      'Khi mất mạng, cửa sổ vẫn hiện đã kết nối. Hãy thử lại với hai lần ngắt mạng liên tiếp.'),
    (2,'Công nghệ Web · Đặt phòng tự học',
      ARRAY['Khánh Vy','Anh Khoa','Phương Thảo','Bảo Long','Mai Chi'],
      ARRAY['Lịch đặt phòng','Quản lý phòng','Đặt và hủy chỗ','Trải nghiệm di động'],
      'Hai yêu cầu đồng thời vẫn đặt trùng chỗ. Hãy kiểm tra xung đột ngay trong giao dịch.'),
    (3,'Học máy · Phân loại phản hồi sinh viên',
      ARRAY['Minh Tú','Nhật Nam','Thùy Trang','Hữu Phúc','Bích Ngọc'],
      ARRAY['Tập dữ liệu','Đặc trưng văn bản','Huấn luyện','Đánh giá mô hình'],
      'Ghi lại tham số của lần huấn luyện để cả nhóm có thể chạy lại.'),
    (4,'Khai phá dữ liệu · Phân tích giỏ hàng',
      ARRAY['Gia Hân','Đình Khôi','Kim Anh','Trọng Tín','Yến Nhi'],
      ARRAY['Chuẩn hóa hóa đơn','Khám phá dữ liệu','Luật kết hợp','Trực quan hóa'],
      'Bổ sung số giao dịch thực tế hỗ trợ mỗi luật trước khi chọn luật tốt nhất.')
  LOOP
    -- UUID ổn định theo người dùng và môn, không dùng tên nhóm làm khóa.
    group_id := md5('teampace:courses:v1:'||main_user||':'||course)::uuid;
    PERFORM pg_advisory_xact_lock(hashtextextended(group_id::text,0));
    IF EXISTS (SELECT 1 FROM workspace WHERE id=group_id) THEN
      IF NOT EXISTS (SELECT 1 FROM workspace_point_baseline b WHERE b.workspace_id=group_id AND b.source=source_name)
         OR NOT EXISTS (SELECT 1 FROM workspace_member m WHERE m.workspace_id=group_id AND m.user_id=main_user)
         OR (second_user IS NOT NULL AND NOT EXISTS (SELECT 1 FROM workspace_member m WHERE m.workspace_id=group_id AND m.user_id=second_user)) THEN
        RAISE EXCEPTION 'Nhóm % đã tồn tại với thành viên khác. Không ghi đè hoặc tự thêm người.',group_name;
      END IF;
      RAISE NOTICE 'Giữ nguyên %',group_name;
      CONTINUE;
    END IF;

    -- Kỳ trước đã chốt, kỳ hiện tại có hạn trong 2–5 ngày tới, lúc 21 giờ Việt Nam.
    last_close := date_trunc('day',now()) - (2+course)*interval '1 day' + interval '21 hours';
    next_close := last_close + interval '7 days';
    first_day := last_close - interval '7 days';
    people := ARRAY[]::uuid[];
    FOR slot IN 1..5 LOOP
      member_id := CASE WHEN slot=1 THEN CASE WHEN course IN (1,3) THEN main_user ELSE second_user END
                        WHEN slot=2 THEN CASE WHEN course IN (1,3) THEN second_user ELSE main_user END END;
      IF member_id IS NULL THEN
        member_id := gen_random_uuid();
        INSERT INTO users(id,email,display_name,created_at)
        VALUES(member_id,'course-'||group_id||'-'||slot||'@teampace.invalid',names[slot],first_day);
      END IF;
      people := array_append(people,member_id);
    END LOOP;
    INSERT INTO workspace(id,name,tl_user_id,created_at,timezone_id,checkpoint_weekday,checkpoint_local_time)
      VALUES(group_id,group_name,people[1],first_day,'Asia/Ho_Chi_Minh',extract(isodow FROM next_close),time '21:00');
    -- Trigger add_workspace_lead đã thêm trưởng nhóm.
    INSERT INTO workspace_member(workspace_id,user_id,role,joined_at)
      SELECT group_id,unnest(people[2:5]),'MEMBER',first_day;
    INSERT INTO workspace_point_baseline(workspace_id,participant_count,source,captured_at)
      VALUES(group_id,4,source_name,first_day);
    INSERT INTO workspace_point_baseline_member(workspace_id,user_id,initial_share_percent)
      SELECT group_id,unnest(people[2:5]),25;
    old_period := gen_random_uuid();
    open_period := gen_random_uuid();
    INSERT INTO checkpoint(id,workspace_id,opens_at,closes_at,timezone_id,status) VALUES
      (old_period,group_id,first_day,last_close,'Asia/Ho_Chi_Minh','CLOSED'),
      (open_period,group_id,last_close,next_close,'Asia/Ho_Chi_Minh','OPEN');

    -- Mỗi dòng mô tả đầu việc và sản phẩm cần nộp, theo thứ tự trong từng phần.
    FOR rec IN
      SELECT * FROM (VALUES
        (1,1,'Định nghĩa khung tin TCP','Quy định độ dài, loại lệnh và phần nội dung UTF-8.','Tài liệu giao thức kèm ba gói tin mẫu.'),
        (1,2,'Ghép các gói tin bị chia nhỏ','Đọc đủ phần nội dung ngay cả khi gói đến trong nhiều lần.','Bộ giải mã và kiểm thử tin dài 64 KB.'),
        (1,3,'Đồng bộ trạng thái đã nhận','Gắn mã tin nhắn và xử lý xác nhận đến trễ.','Nhật ký gửi lại không trùng tin.'),
        (1,4,'Quản lý kết nối đồng thời','Tạo và giải phóng phiên khi người dùng rời phòng.','Máy chủ giữ được 20 phiên song song.'),
        (1,5,'Tách kênh theo phòng chat','Kiểm tra thành viên trước khi chuyển tiếp tin nhắn.','Bản ghi chứng minh hai phòng nhận tin độc lập.'),
        (1,6,'Khôi phục phiên sau mất mạng','Lưu phòng gần nhất và đồng bộ các tin bị bỏ lỡ.','Kịch bản kết nối lại sau 30 giây.'),
        (1,7,'Soạn bộ tin nhắn tiếng Việt','Chuẩn bị hội thoại có dấu, emoji và xuống dòng.','Tệp JSON gồm 30 mẫu tin nhắn.'),
        (1,8,'Hiển thị trạng thái kết nối','Cập nhật chỉ báo khi máy chủ ngắt hoặc khởi động lại.','Video giao diện khi ngắt và nối lại mạng.'),
        (1,9,'Lọc tin theo người gửi','Tìm nhanh trong lịch sử của phòng đang mở.','Ảnh kết quả tìm kiếm và trường hợp rỗng.'),
        (1,10,'Dựng bộ mô phỏng máy khách','Tạo nhiều phiên chat theo kịch bản định sẵn.','Công cụ chạy tải với số người tùy chọn.'),
        (1,11,'Đo độ trễ khi 100 người cùng gửi','Ghi thời gian phản hồi khi tăng từ 10 lên 100 kết nối.','Biểu đồ trung vị và phân vị 95 theo mức tải.'),
        (1,12,'Kiểm tra giải phóng kết nối','Lặp lại chu kỳ vào và thoát phòng trong 10 phút.','Bảng số kết nối và bộ nhớ trước, sau thử nghiệm.'),

        (2,1,'Phác thảo lịch phòng theo tuần','Phân biệt giờ trống, đã đặt và giờ bảo trì bằng cả màu lẫn nhãn.','Bản thiết kế lịch cho máy tính và điện thoại.'),
        (2,2,'Lọc phòng theo giờ và số ghế','Kết hợp bộ lọc khu nhà, sức chứa và khung giờ còn trống.','Màn hình lọc kèm trạng thái không tìm thấy phòng.'),
        (2,3,'Điều hướng lịch bằng bàn phím','Dùng phím mũi tên chọn khung giờ và Enter mở chi tiết.','Bản ghi thao tác không dùng chuột.'),
        (2,4,'Xây dựng danh mục phòng','Lưu tòa nhà, số ghế, máy chiếu và giờ mở cửa.','Danh sách 18 phòng tại ba khu nhà.'),
        (2,5,'Khóa lịch khi bảo trì','Ngăn đặt phòng trong khoảng thời gian sửa chữa.','API kèm ca kiểm thử ở hai đầu mốc bảo trì.'),
        (2,6,'Thống kê công suất sử dụng','Tổng hợp thời lượng đã đặt so với thời gian phòng mở cửa.','Báo cáo hàng tuần theo tòa nhà.'),
        (2,7,'Viết mẫu xác nhận đặt chỗ','Trình bày tên phòng, khung giờ và hướng dẫn nhận phòng.','Hai mẫu xác nhận đặt mới và đổi lịch.'),
        (2,8,'Ngăn đặt trùng khung giờ','Thử gửi hai yêu cầu cùng lúc cho một phòng.','Kiểm thử chỉ một yêu cầu được chấp nhận.'),
        (2,9,'Mở lại phòng khi hủy chỗ','Giải phóng lịch và cập nhật số chỗ ngay khi hủy.','Luồng hủy và đặt lại trên cùng màn hình.'),
        (2,10,'Lập danh sách thiết bị kiểm thử','Chọn kích thước phổ biến cho trình duyệt di động.','Ma trận thiết bị từ 360 đến 768 px.'),
        (2,11,'Sửa lịch bị tràn trên màn hình nhỏ','Thu gọn hàng giờ và giữ nút đặt phòng luôn nhìn thấy.','Ảnh trước và sau trên màn hình rộng 390 px.'),
        (2,12,'Kiểm tra thông báo hết phiên','Giữ lựa chọn phòng khi sinh viên cần đăng nhập lại.','Video quay lại lịch sau khi đăng nhập.'),

        (3,1,'Xây dựng bộ nhãn phản hồi','Thống nhất nhãn tích cực, trung tính và tiêu cực.','Sổ tay gán nhãn kèm 15 ví dụ giả lập.'),
        (3,2,'Rà soát các câu có nhiều ý','Đối chiếu nhãn của hai người với 50 câu còn bất đồng.','Bảng nhãn cuối cùng và giải thích ngắn.'),
        (3,3,'Chia tập huấn luyện và kiểm thử','Giữ tỷ lệ nhãn và tách riêng các câu gần trùng.','Ba tệp dữ liệu cùng báo cáo phân bố nhãn.'),
        (3,4,'Chuẩn hóa văn bản tiếng Việt','Chuẩn hóa dấu, khoảng trắng và cách viết tắt phổ biến.','Hàm tiền xử lý kèm 20 ca kiểm thử.'),
        (3,5,'Tạo đặc trưng TF-IDF','So sánh từ đơn và cụm hai từ trên cùng tập huấn luyện.','Bảng kích thước ma trận và ví dụ đặc trưng.'),
        (3,6,'Đánh giá tác động của từ phủ định','Thử giữ và bỏ các từ không, chưa, chẳng.','Biểu đồ thay đổi F1 trên nhóm câu phủ định.'),
        (3,7,'Chọn thước đo phân loại','Mô tả cách tính macro F1 với ba nhóm nhãn.','Bảng tính tay trên chín câu minh họa.'),
        (3,8,'Huấn luyện hồi quy logistic','Chạy mô hình cơ sở với tập đặc trưng đã thống nhất.','Tệp mô hình và báo cáo tham số huấn luyện.'),
        (3,9,'So sánh với SVM tuyến tính','Chọn tham số bằng tập xác thực, giữ nguyên tập kiểm thử.','Bảng macro F1 và thời gian dự đoán.'),
        (3,10,'Tạo ma trận nhầm lẫn mẫu','Kiểm tra cách trình bày nhãn thật và nhãn dự đoán.','Biểu đồ có chú giải ba nhóm phản hồi.'),
        (3,11,'Phân tích 20 câu bị gán sai','Phân nhóm lỗi do mỉa mai, phủ định hoặc thiếu ngữ cảnh.','Bảng ví dụ ẩn danh và đề xuất cải thiện.'),
        (3,12,'Chuẩn bị màn hình dự đoán','Cho phép nhập phản hồi mẫu và hiển thị nhãn dự đoán.','Bản trình diễn với sáu câu đã chuẩn bị.'),

        (4,1,'Chuẩn hóa mã sản phẩm','Gộp các mã khác nhau của cùng một mặt hàng.','Bảng ánh xạ mã cũ sang mã chuẩn.'),
        (4,2,'Tách hóa đơn trả hàng','Đối chiếu giao dịch âm với hóa đơn bán ban đầu.','Tệp hóa đơn hợp lệ và nhật ký loại trừ.'),
        (4,3,'Tạo ma trận giỏ hàng','Mã hóa sự xuất hiện của mặt hàng trong từng giao dịch.','Ma trận nhị phân và năm giỏ hàng đối chiếu.'),
        (4,4,'Khảo sát số món trong giỏ','Tính trung vị và phát hiện giao dịch có số món bất thường.','Biểu đồ phân bố kèm ghi chú ngoại lệ.'),
        (4,5,'Phân tích theo ngày trong tuần','So sánh tần suất mua hàng giữa ngày thường và cuối tuần.','Bản đồ nhiệt theo ngày và giờ.'),
        (4,6,'Tìm mặt hàng bán theo mùa','So sánh tỷ trọng từng nhóm hàng theo tháng.','Biểu đồ xu hướng của năm nhóm hàng.'),
        (4,7,'Minh họa độ hỗ trợ của tập mục','Tính số lần sữa và bánh mì xuất hiện cùng nhau.','Ví dụ tính tay trên mười hóa đơn giả lập.'),
        (4,8,'Sinh luật bằng Apriori','Thử ba ngưỡng hỗ trợ và lọc các luật có lift lớn hơn một.','Danh sách luật kèm support, confidence và lift.'),
        (4,9,'Đối chiếu kết quả FP-Growth','Giữ nguyên ngưỡng và so sánh các tập mục tìm được.','Bảng thời gian chạy và chênh lệch số tập mục.'),
        (4,10,'Thiết kế thẻ gợi ý mua kèm','Thể hiện mặt hàng gốc, mặt hàng gợi ý và độ tin cậy.','Ba thẻ mẫu trên trang giỏ hàng.'),
        (4,11,'Vẽ mạng lưới sản phẩm mua cùng','Lọc 15 luật nổi bật và chú thích độ mạnh của từng liên kết.','Sơ đồ có bộ lọc theo nhóm sản phẩm.'),
        (4,12,'Đề xuất ba gói sản phẩm','Chọn các cặp có đủ số đơn và mức tăng phù hợp.','Ba đề xuất kèm số liệu giải thích.')
      ) AS v(subject_no,n,title,details,output) WHERE v.subject_no=course ORDER BY v.n
    LOOP
      part := (rec.n-1)/3+1;
      original_id := people[part+1];
      IF rec.n%3=1 THEN
        module_id_new := gen_random_uuid();
        INSERT INTO module(id,workspace_id,title,assignee_user_id)
          VALUES(module_id_new,group_id,module_titles[part],original_id);
      END IF;
      -- Mỗi phần có 5 + 12 + 8 = 25%. Việc số 7 đã được người phụ trách phần 1 nhận giúp.
      task_id_new := gen_random_uuid();
      responsible_id := CASE WHEN rec.n=7 THEN people[2] ELSE original_id END;
      weight := CASE rec.n%3 WHEN 1 THEN 5 WHEN 2 THEN 12 ELSE 8 END;
      difficulty_name := CASE rec.n%3 WHEN 1 THEN 'EASY' WHEN 2 THEN 'HARD' ELSE 'MEDIUM' END;
      task_state := CASE
        WHEN rec.n IN (1,4,7,10) THEN 'DONE'
        WHEN rec.n=5 THEN 'SUBMITTED'
        WHEN rec.n=8 AND course IN (1,2) THEN 'FIX_REQUIRED'
        WHEN rec.n=8 OR (rec.n=2 AND course=3) OR (rec.n=6 AND course=4) THEN 'DONE'
        WHEN rec.n IN (2,11) OR (rec.n=9 AND course<>2) THEN 'IN_PROGRESS'
        ELSE 'TODO' END;
      deadline := CASE
        WHEN task_state IN ('DONE','SUBMITTED','FIX_REQUIRED') THEN last_close
        WHEN rec.n=9 AND course IN (1,3) THEN now()-interval '1 day'
        WHEN rec.n=2 THEN next_close-interval '1 day'
        WHEN rec.n=11 THEN next_close-interval '6 hours'
        ELSE next_close END;
      effective_due := CASE WHEN task_state='FIX_REQUIRED' THEN next_close-interval '12 hours' ELSE deadline END;
      snapshot := jsonb_build_object('title',rec.title,'description',rec.details,'expectedOutput',rec.output,
        'startAt',first_day,'deadlineAt',deadline,'difficulty',difficulty_name);
      INSERT INTO task(id,workspace_id,module_id,title,description,expected_output,start_at,deadline_at,
        current_deadline_at,difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id,
        points_percent,created_at,version)
      VALUES(task_id_new,group_id,module_id_new,rec.title,rec.details,rec.output,first_day,deadline,
        effective_due,difficulty_name,'APPROVED',task_state,original_id,responsible_id,weight,first_day,
        CASE WHEN rec.n=7 THEN 3 WHEN task_state IN ('DONE','FIX_REQUIRED') THEN 2
             WHEN task_state='TODO' THEN 0 ELSE 1 END);
      INSERT INTO task_plan_revision(id,task_id,proposed_title,proposed_description,proposed_expected_output,
        proposed_start_at,proposed_deadline_at,proposed_difficulty,status,base_version,baseline_json,
        is_migration_baseline,created_at)
      VALUES(gen_random_uuid(),task_id_new,rec.title,rec.details,rec.output,first_day,deadline,difficulty_name,
        'APPROVED',0,snapshot,true,first_day);

      -- Bài 7 đã bàn giao ở kỳ trước. Bài 11 vẫn mở để thành viên có thể ứng tuyển.
      IF rec.n IN (7,11) THEN
        post_id_new := gen_random_uuid();
        scope_data := snapshot || jsonb_build_object('taskDeadlineAt',deadline,'effectiveDeadlineAt',deadline,
          'pointsPercent',weight,'taskVersion',CASE WHEN rec.n=7 THEN 0 ELSE 1 END);
        INSERT INTO support_post(id,task_id,workspace_id,posted_by,public_description,status,
          created_at,scope_snapshot,legacy_incomplete,target_deadline_at)
        VALUES(post_id_new,task_id_new,group_id,people[1],rec.details||' '||rec.output,
          CASE WHEN rec.n=7 THEN 'COMPLETED' ELSE 'OPEN' END,
          CASE WHEN rec.n=7 THEN first_day+interval '1 day' ELSE now()-interval '2 hours' END,
          scope_data,false,deadline);
        INSERT INTO support_event(id,post_id,actor_id,kind,round_no,created_at)
          SELECT gen_random_uuid(),p.id,people[1],'OPENED',1,p.created_at FROM support_post p WHERE p.id=post_id_new;
        IF rec.n=11 THEN
          INSERT INTO help_request(id,task_id,requester_id,private_reason,requested_support,status,created_at)
          VALUES(gen_random_uuid(),task_id_new,original_id,'Cần thêm người kiểm tra độc lập trước kỳ báo cáo.',
            rec.output,'OPEN',now()-interval '3 hours');
        ELSE
          offer_id_new := gen_random_uuid();
          consent_id_new := gen_random_uuid();
          handoff_id_new := gen_random_uuid();
          INSERT INTO support_offer(id,post_id,helper_user_id,status,scope_snapshot,created_at,updated_at)
          VALUES(offer_id_new,post_id_new,responsible_id,'SELECTED',scope_data,
            first_day+interval '26 hours',first_day+interval '30 hours');
          INSERT INTO support_consent(id,post_id,offer_id,round_no,kind,from_user_id,to_user_id,
            scope_revision,deadline_at,confirmed_at)
          VALUES(consent_id_new,post_id_new,offer_id_new,1,'HANDOFF',original_id,responsible_id,
            1,deadline,first_day+interval '29 hours');
          INSERT INTO task_handoff(id,task_id,offer_id,from_user_id,to_user_id,confirmed_by,confirmed_at,
            consent_id,scope_snapshot,previous_deadline_at,effective_deadline_at,checkpoint_id,legacy_incomplete)
          VALUES(handoff_id_new,task_id_new,offer_id_new,original_id,responsible_id,people[1],
            first_day+interval '30 hours',consent_id_new,scope_data,deadline,deadline,old_period,false);
          INSERT INTO support_event(id,post_id,actor_id,kind,round_no,created_at) VALUES
            (gen_random_uuid(),post_id_new,responsible_id,'OFFER_SENT',1,first_day+interval '26 hours'),
            (gen_random_uuid(),post_id_new,people[1],'HELPER_PROPOSED',1,first_day+interval '28 hours'),
            (gen_random_uuid(),post_id_new,original_id,'CONSENT_CONFIRMED',1,first_day+interval '29 hours'),
            (gen_random_uuid(),post_id_new,people[1],'HANDOFF',1,first_day+interval '30 hours');
          INSERT INTO task_deadline_event(id,task_id,old_deadline_at,new_deadline_at,kind,actor_id,created_at,source_handoff_id)
          VALUES(gen_random_uuid(),task_id_new,deadline,deadline,'HANDOFF',people[1],
            first_day+interval '30 hours',handoff_id_new);
        END IF;
      END IF;

      IF deadline=last_close THEN
        submission_id_new := gen_random_uuid();
        INSERT INTO task_submission(id,task_id,checkpoint_id,submitted_by,result_text,submitted_at,
          deadline_at_submission,plan_snapshot)
        VALUES(submission_id_new,task_id_new,old_period,responsible_id,'Đã nộp bản đầu tiên. '||rec.output,
          last_close-interval '4 hours',deadline,snapshot || jsonb_build_object('module',module_titles[part],
          'originalDeadlineAt',deadline,'currentDeadlineAt',deadline));
        IF task_state<>'SUBMITTED' THEN
          review_id_new := gen_random_uuid();
          INSERT INTO task_review(id,submission_id,reviewer_id,decision,comment,reviewed_at,next_deadline_at)
          VALUES(review_id_new,submission_id_new,people[1],
            CASE WHEN task_state='DONE' THEN 'ACCEPTED' ELSE 'FIX_REQUIRED' END,
            CASE WHEN task_state='DONE' THEN 'Đủ sản phẩm theo kế hoạch.' ELSE revision_note END,
            last_close+interval '12 hours',CASE WHEN task_state='FIX_REQUIRED' THEN effective_due END);
          IF task_state='FIX_REQUIRED' THEN
            INSERT INTO task_deadline_event(id,task_id,old_deadline_at,new_deadline_at,kind,actor_id,
              created_at,note,source_review_id)
            VALUES(gen_random_uuid(),task_id_new,deadline,effective_due,'FOLLOW_UP',people[1],
              last_close+interval '12 hours',revision_note,review_id_new);
          ELSIF rec.n=7 THEN
            -- Nhóm thường chỉ ghi điểm hỗ trợ đã được bàn giao và duyệt đạt.
            INSERT INTO point_ledger(id,task_id,review_id,beneficiary_user_id,points_percent,recorded_at)
            VALUES(gen_random_uuid(),task_id_new,review_id_new,responsible_id,weight,last_close+interval '12 hours');
          END IF;
        END IF;
      END IF;
    END LOOP;

    -- Chụp lịch sử tại lúc chốt kỳ, trước khi trưởng nhóm duyệt hoặc yêu cầu sửa.
    FOR slot IN 2..5 LOOP
      report_id_new := gen_random_uuid();
      SELECT jsonb_agg(s.task_id ORDER BY s.task_id) INTO task_ids
        FROM task_submission s WHERE s.checkpoint_id=old_period AND s.submitted_by=people[slot];
      INSERT INTO checkpoint_report(id,checkpoint_id,user_id,status,submitted_at,closed_at,
        required_task_ids_at_submit,acknowledged_task_ids,version)
      VALUES(report_id_new,old_period,people[slot],'SUBMITTED',last_close-interval '1 hour',
        last_close,task_ids,task_ids,1);
      INSERT INTO checkpoint_report_task(report_id,task_id,progress_note,effective_deadline_at,assignee_user_id,
        work_status_at_close,submission_id,captured_at,plan_snapshot,declared_state)
        SELECT report_id_new,s.task_id,s.result_text,s.deadline_at_submission,s.submitted_by,
          'SUBMITTED',s.id,last_close,s.plan_snapshot,'HAS_RESULT'
        FROM task_submission s WHERE s.checkpoint_id=old_period AND s.submitted_by=people[slot];
    END LOOP;

    IF (SELECT count(*) FROM workspace_member WHERE workspace_id=group_id)<>5
       OR (SELECT count(*) FROM workspace_member WHERE workspace_id=group_id AND role='LEAD')<>1
       OR (SELECT count(*) FROM task WHERE workspace_id=group_id)<>12
       OR (SELECT sum(points_percent) FROM task WHERE workspace_id=group_id)<>100
       OR (SELECT count(*) FROM support_post WHERE workspace_id=group_id AND status='OPEN')<>1
       OR (SELECT count(*) FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id=group_id)<>1 THEN
      RAISE EXCEPTION 'Kiểm tra dữ liệu thất bại tại %. Hủy toàn bộ lần nạp này.',group_name;
    END IF;
  END LOOP;
END
$courses$;

-- Kết quả chỉ tổng hợp các nhóm của bộ dữ liệu này, kể cả nhóm đã tạo ở lần trước.
SELECT w.name AS mon_hoc, count(t.id) AS so_viec,
  count(*) FILTER (WHERE t.work_status='DONE') AS da_xong,
  count(*) FILTER (WHERE t.work_status='SUBMITTED') AS cho_duyet,
  count(*) FILTER (WHERE t.work_status='FIX_REQUIRED') AS can_sua,
  sum(t.points_percent) AS quy_phan_tram,
  (SELECT count(*) FROM public.support_post p WHERE p.workspace_id=w.id AND p.status='OPEN') AS dang_can_giup
FROM public.workspace w JOIN public.workspace_point_baseline b ON b.workspace_id=w.id
JOIN public.task t ON t.workspace_id=w.id
WHERE b.source='TEAMPACE_COURSES_V1'
GROUP BY w.id,w.name ORDER BY w.name;

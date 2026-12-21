package com.hanare.repository;

import java.util.Map;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class DemoRepository {
    private final JdbcTemplate jdbc;
    public DemoRepository(JdbcTemplate jdbc) { this.jdbc=jdbc; }
    // Called only inside the reset transaction. Keep the original plan and its snapshot consistent.
    public void prepareWeek6Tasks(java.util.UUID workspace) {
        int updated = jdbc.update("""
            WITH prepared AS (
                UPDATE task t SET description=v.description,expected_output=v.output
                FROM (VALUES
                    ('Hoàn thiện màn hình báo cáo',
                     'Hoàn thiện giao diện cập nhật tiến độ tuần 6. Hiển thị số việc còn lại và trạng thái chờ duyệt.',
                     'Ảnh chụp màn hình báo cáo có danh sách việc và tiến độ của nhóm.'),
                    ('Hoàn thiện trang báo cáo',
                     'Bổ sung bộ lọc theo tuần và nút xuất báo cáo cho trang tổng hợp tiến độ.',
                     'Ảnh kết quả lọc tuần 6 và nút xuất báo cáo hoạt động.'),
                    ('Cập nhật tài liệu hướng dẫn',
                     'Viết hướng dẫn nộp kết quả, đính kèm ảnh và xem phản hồi của trưởng nhóm.',
                     'Một trang hướng dẫn có ảnh minh họa từng bước.'),
                    ('Kiểm thử luồng hỗ trợ',
                     'Kiểm tra quy trình đăng việc, nhận hỗ trợ và ghi điểm sau khi duyệt.',
                     'Bảng kết quả kiểm thử gồm ba tình huống và kết quả mong đợi.')
                ) v(title,description,output)
                WHERE t.workspace_id=? AND t.title=v.title AND t.work_status='IN_PROGRESS' AND t.plan_status='APPROVED'
                RETURNING t.id,t.description,t.expected_output
            )
            UPDATE task_plan_revision r SET proposed_description=t.description,proposed_expected_output=t.expected_output,
              baseline_json=r.baseline_json||jsonb_build_object('description',t.description,'expectedOutput',t.expected_output)
            FROM prepared t WHERE r.task_id=t.id AND r.is_migration_baseline
            """, workspace);
        if (updated != 4) throw new IllegalStateException("Kế hoạch mẫu tuần 6 không khớp với kịch bản.");
    }
    public int update(String sql,Object... args) { return jdbc.update(sql,args); }
    public <T> T queryForObject(String sql,Class<T> type,Object... args) { return jdbc.queryForObject(sql,type,args); }
    public Map<String,Object> queryForMap(String sql,Object... args) { return jdbc.queryForMap(sql,args); }
    public List<Map<String,Object>> queryForList(String sql,Object... args) { return jdbc.queryForList(sql,args); }
}

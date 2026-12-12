package com.hanare.repository;

/** SQL statements used by TaskSupportPostService. */
public final class TaskSupportPostServiceSql {
    private TaskSupportPostServiceSql() {}
    public static final String Q1 = "SELECT points_percent FROM task WHERE id=?";
    public static final String Q2 = "SELECT COALESCE(sum(points_percent),0) FROM task WHERE workspace_id=?";
    public static final String Q3 = """
            UPDATE support_post SET scope_snapshot=(SELECT jsonb_build_object(
              'title',t.title,'description',t.description,'expectedOutput',t.expected_output,
              'startAt',t.start_at,'taskDeadlineAt',t.current_deadline_at,
              'effectiveDeadlineAt',t.current_deadline_at,'difficulty',t.difficulty,
              'pointsPercent',t.points_percent,'taskVersion',t.version) FROM task t WHERE t.id=?),
              target_deadline_at=t.current_deadline_at,legacy_incomplete=false
            FROM task t WHERE support_post.id=? AND t.id=?
            """;
}

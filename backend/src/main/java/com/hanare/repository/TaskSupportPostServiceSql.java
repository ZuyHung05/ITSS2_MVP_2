package com.hanare.repository;

/** SQL statements used by TaskSupportPostService. */
public final class TaskSupportPostServiceSql {
    private TaskSupportPostServiceSql() {}

    // One private inbox entry per eligible helper. Never include the requester's reason.
    public static final String NOTIFY_HELPERS = """
            INSERT INTO app_notification(id,workspace_id,recipient_user_id,type,dedupe_key,payload_json)
            SELECT gen_random_uuid(),p.workspace_id,m.user_id,'SUPPORT_POST_OPENED',
              concat('support-open:',p.id,':',m.user_id),
              jsonb_build_object('postId',p.id,'taskId',t.id,'title',t.title,
                'deadlineAt',p.target_deadline_at,'pointsPercent',t.points_percent)
            FROM support_post p JOIN task t ON t.id=p.task_id AND t.workspace_id=p.workspace_id
            JOIN workspace_member m ON m.workspace_id=p.workspace_id AND m.role='MEMBER'
            WHERE p.id=? AND m.user_id<>t.current_assignee_user_id AND m.user_id<>p.posted_by
            ON CONFLICT (dedupe_key) DO NOTHING
            """;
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

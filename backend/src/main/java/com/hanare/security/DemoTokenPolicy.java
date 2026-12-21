package com.hanare.security;

import com.hanare.repository.DemoRepository;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Restricts quick-login credentials independently of normal account permissions. */
@Component
public class DemoTokenPolicy {
    public static final UUID WORKSPACE = UUID.fromString("26000000-0000-4000-8000-000000000001");
    public record DemoAuthentication(UUID runId) {}
    private static final String ID="[0-9a-fA-F-]{36}";
    private static final Pattern DEMO_TASK=Pattern.compile("^/api/tasks/("+ID+")/(evidence-image|submit|review|help-request|publish-support)$");
    private static final Pattern DEMO_CLAIM=Pattern.compile("^/api/support-requests/("+ID+")/claim$");
    private static final Pattern DEMO_IMAGE=Pattern.compile("^/api/evidence-images/("+ID+")$");
    private final DemoRepository db;
    @Value("${DEMO_ENABLED:false}") private boolean enabled;
    public DemoTokenPolicy(DemoRepository db) { this.db=db; }

    public boolean valid(UUID user,UUID run) {
        if(!enabled || user==null || run==null) return false;
        Integer count=db.queryForObject("""
            SELECT count(*) FROM week6_demo_state d JOIN workspace_member m ON m.workspace_id=d.workspace_id
            WHERE d.workspace_id=? AND d.run_id=? AND m.user_id=?
            """,Integer.class,WORKSPACE,run,user);
        return count!=null && count==1;
    }
    public boolean allowed(String method,String path) {
        if("GET".equals(method) && (path.equals("/api/auth/me") || path.equals("/api/workspaces"))) return true;
        String prefix="/api/workspaces/"+WORKSPACE;
        if(path.startsWith(prefix+"/")) {
            String relative=path.substring(prefix.length());
            if("GET".equals(method)) return relative.matches("/dashboard(?:/review-queue|/members/"+ID+"/tasks)?")
                || relative.matches("/tasks(?:/"+ID+"(?:/submissions|/handoffs|/deadline-history)?)?")
                || relative.matches("/support-posts(?:/"+ID+")?")
                || relative.matches("/contributions/me(?:/history)?")
                || relative.matches("/checkpoints(?:/current|/"+ID+")?")
                || relative.equals("/members") || relative.equals("/modules") || relative.equals("/notifications");
            if("POST".equals(method)) return relative.matches("/tasks/"+ID+"/submissions")
                || relative.matches("/submissions/"+ID+"/reviews")
                || relative.matches("/notifications/"+ID+"/read");
            return false;
        }
        if("GET".equals(method)) {
            var image=DEMO_IMAGE.matcher(path);
            return image.matches() && belongsToDemo("task_evidence_image",image.group(1));
        }
        if(!"POST".equals(method)) return false;
        var task=DEMO_TASK.matcher(path);
        if(task.matches()) return belongsToDemo("task",task.group(1));
        var claim=DEMO_CLAIM.matcher(path);
        return claim.matches() && belongsToDemo("support_post",claim.group(1));
    }
    private boolean belongsToDemo(String table,String rawId) {
        try {
            UUID id=UUID.fromString(rawId);
            Integer count=db.queryForObject("SELECT count(*) FROM "+table+" WHERE id=? AND workspace_id=?",Integer.class,id,WORKSPACE);
            return count!=null && count==1;
        } catch(IllegalArgumentException ex) { return false; }
    }
}

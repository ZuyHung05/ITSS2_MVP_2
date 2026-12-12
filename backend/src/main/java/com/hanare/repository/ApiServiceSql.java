package com.hanare.repository;

/** SQL statements used by ApiService. */
public final class ApiServiceSql {
    private ApiServiceSql() {}
    public static final String Q1 = "SELECT id,email,display_name AS \"displayName\" FROM users WHERE id=?";
    public static final String Q2 = "SELECT count(*) FROM workspace_member WHERE workspace_id=? AND user_id=?";
    public static final String Q3 = "SELECT count(*) FROM workspace_member WHERE workspace_id=? AND user_id=? AND role='LEAD'";
    public static final String Q4 = "INSERT INTO users(id,email,display_name,password_hash) VALUES (?,?,?,?)";
    public static final String Q5 = "SELECT id,password_hash FROM users WHERE lower(email)=?";
    public static final String Q6 = "SELECT w.id,w.name,m.role,(SELECT count(*) FROM workspace_member x WHERE x.workspace_id=w.id) AS \"memberCount\" FROM workspace w JOIN workspace_member m ON m.workspace_id=w.id WHERE m.user_id=? ORDER BY w.created_at DESC";
    public static final String Q7 = "INSERT INTO workspace(id,name,tl_user_id) VALUES(?,?,?)";
    public static final String Q8 = "SELECT u.id,u.email,u.display_name AS \"displayName\",m.role FROM workspace_member m JOIN users u ON u.id=m.user_id WHERE m.workspace_id=? ORDER BY m.joined_at";
    public static final String Q9 = "SELECT id,email,status,expires_at AS \"expiresAt\" FROM workspace_invitation WHERE workspace_id=? ORDER BY created_at DESC";
    public static final String Q10 = "INSERT INTO workspace_invitation(id,workspace_id,email,token_hash,status,invited_by,expires_at) VALUES(?,?,?,?, 'PENDING',?,?)";
    public static final String Q11 = "SELECT count(*) FROM workspace_member m JOIN users u ON u.id=m.user_id WHERE m.workspace_id=? AND lower(u.email)=?";
    public static final String Q12 = "UPDATE workspace_invitation SET status='EXPIRED',responded_at=now() WHERE workspace_id=? AND lower(email)=? AND status='PENDING' AND expires_at<=now()";
    public static final String Q13 = "SELECT count(*) FROM workspace_invitation WHERE workspace_id=? AND lower(email)=? AND status='PENDING'";
    public static final String Q14 = "UPDATE workspace_invitation SET status='REVOKED',responded_at=now() WHERE id=?";
    public static final String Q15 = "UPDATE workspace_invitation SET status='REVOKED',responded_at=now() WHERE id=?";
    public static final String Q16 = "SELECT * FROM workspace_invitation WHERE workspace_id=? AND id=? FOR UPDATE";
    public static final String Q17 = "SELECT * FROM workspace_invitation WHERE token_hash=?";
    public static final String Q18 = " FOR UPDATE";
    public static final String Q19 = "SELECT w.name AS \"workspaceName\",u.display_name AS \"inviterName\",? AS \"invitedEmail\",? AS \"expiresAt\" FROM workspace w JOIN users u ON u.id=? WHERE w.id=?";
    public static final String Q20 = "SELECT count(*) FROM workspace_member WHERE workspace_id=? AND user_id=?";
    public static final String Q21 = "INSERT INTO workspace_member(workspace_id,user_id,role) VALUES(?,?,'MEMBER')";
    public static final String Q22 = "UPDATE workspace_invitation SET status='ACCEPTED',accepted_by=?,responded_at=now() WHERE id=?";
    public static final String Q23 = "UPDATE workspace_invitation SET status='DECLINED',responded_at=now() WHERE id=?";
    public static String invitationByToken(boolean lock) { return Q17+(lock?Q18:""); }
}

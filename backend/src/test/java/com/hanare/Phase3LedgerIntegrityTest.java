package com.hanare;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import static org.junit.jupiter.api.Assertions.*;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest @ActiveProfiles("test") class Phase3LedgerIntegrityTest {
 @Autowired JdbcTemplate db; @Autowired TaskReviewController reviews; @Autowired PlatformTransactionManager tx;
 static final UUID W=UUID.fromString("20000000-0000-4000-8000-000000000001");
 static final UUID SUB=UUID.fromString("90000000-0000-4000-8000-000000000001");
 static final UUID TASK=UUID.fromString("60000000-0000-4000-8000-000000000007");
 static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
 @Test void budgetIsBoundedAndPostedPointsAreFixed(){
  UUID id=UUID.randomUUID();
  assertThrows(DataAccessException.class,()->db.update("""
    INSERT INTO task(id,workspace_id,module_id,title,start_at,deadline_at,current_deadline_at,difficulty,
      plan_status,work_status,original_assignee_user_id,current_assignee_user_id,points_percent)
    VALUES(?,'23000000-0000-4000-8000-000000000001','43000000-0000-4000-8000-000000000001','Too many points',
      '2029-12-26T00:00:00Z','2030-01-06T12:00:00Z','2030-01-06T12:00:00Z','EASY','APPROVED','TODO',
      '10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002',95)
    """,id));
  assertEquals(0,db.queryForObject("SELECT count(*) FROM task WHERE id=?",Integer.class,id));
  assertThrows(DataAccessException.class,()->db.update("UPDATE task SET points_percent=11 WHERE id='60000000-0000-4000-8000-000000000005'"));
  assertEquals(10,db.queryForObject("SELECT points_percent FROM task WHERE id='60000000-0000-4000-8000-000000000005'",java.math.BigDecimal.class).intValue());
  assertThrows(DataAccessException.class,()->db.update("UPDATE point_ledger SET points_percent=11 WHERE id='f0000000-0000-4000-8000-000000000001'"));
  assertThrows(DataAccessException.class,()->db.update("DELETE FROM point_ledger WHERE id='f0000000-0000-4000-8000-000000000001'"));
 }
 @Test void resetRoleCanDeleteOnlyDemoLedgerAndCannotBeImpersonatedBySessionFlag() throws Exception {
  try (var c=db.getDataSource().getConnection()) {
   c.setAutoCommit(false);
   try (var s=c.createStatement()) {
    String w="26000000-0000-4000-8000-000000000001";
    s.execute("SELECT * FROM hanare_demo.reset_week6()");
    String module,task,review,ledger,u;
    try(var fixture=s.executeQuery("SELECT t.module_id,t.id,l.review_id,l.id,l.beneficiary_user_id FROM point_ledger l JOIN task t ON t.id=l.task_id WHERE t.workspace_id='"+w+"' LIMIT 1")) {
     assertTrue(fixture.next()); module=fixture.getString(1); task=fixture.getString(2);
     review=fixture.getString(3); ledger=fixture.getString(4); u=fixture.getString(5);
    }
    var save=c.setSavepoint();
    assertThrows(java.sql.SQLException.class,()->s.execute("INSERT INTO point_ledger(id,task_id,review_id,beneficiary_user_id,points_percent) VALUES ('"+UUID.randomUUID()+"','"+task+"','"+review+"','"+u+"',10)"));
    c.rollback(save);
    save=c.setSavepoint();
    assertThrows(java.sql.SQLException.class,()->s.execute("INSERT INTO point_ledger(id,task_id,review_id,beneficiary_user_id,points_percent) VALUES ('"+UUID.randomUUID()+"','"+task+"','"+review+"','10000000-0000-4000-8000-000000000002',10)"));
    c.rollback(save);
    save=c.setSavepoint();
    assertThrows(java.sql.SQLException.class,()->s.execute("DELETE FROM workspace_member WHERE workspace_id='"+w+"' AND role='LEAD'"));
    c.rollback(save);
    save=c.setSavepoint();
    assertThrows(java.sql.SQLException.class,()->s.execute("INSERT INTO task(id,workspace_id,module_id,title,start_at,deadline_at,current_deadline_at,difficulty,plan_status,work_status,original_assignee_user_id,current_assignee_user_id,points_percent) VALUES ('"+UUID.randomUUID()+"','"+w+"','"+module+"','Quá quỹ',now(),now(),now(),'EASY','APPROVED','TODO','"+u+"','"+u+"',95)"));
    c.rollback(save);
    save=c.setSavepoint();
    s.execute("SELECT set_config('hanare.demo_reset','true',true)");
    assertThrows(java.sql.SQLException.class,()->s.execute("DELETE FROM point_ledger WHERE id='"+ledger+"'"));
    c.rollback(save);
    String appRole="hanare_test_"+UUID.randomUUID().toString().replace("-","");
    s.execute("CREATE ROLE "+appRole+" NOLOGIN");
    s.execute("GRANT USAGE ON SCHEMA public TO "+appRole);
    s.execute("GRANT SELECT, DELETE, UPDATE ON point_ledger TO "+appRole);
    s.execute("SET LOCAL ROLE "+appRole);
    var roleCheck=new com.hanare.config.LedgerRoleSafetyCheck(
        new JdbcTemplate(new org.springframework.jdbc.datasource.SingleConnectionDataSource(c,true)));
    assertDoesNotThrow(()->roleCheck.run(null));
    save=c.setSavepoint();
    assertThrows(java.sql.SQLException.class,()->s.execute("DELETE FROM point_ledger WHERE id='"+ledger+"'"));
    c.rollback(save);
    save=c.setSavepoint();
    assertThrows(java.sql.SQLException.class,()->s.execute("UPDATE point_ledger SET points_percent=11 WHERE id='"+ledger+"'"));
    c.rollback(save);
    s.execute("RESET ROLE");
    assertThrows(IllegalStateException.class,()->roleCheck.run(null));
    s.execute("SET LOCAL ROLE hanare_week6_reset");
    save=c.setSavepoint();
    assertThrows(java.sql.SQLException.class,()->s.execute("DELETE FROM point_ledger WHERE id='f0000000-0000-4000-8000-000000000001'"));
    c.rollback(save);
    save=c.setSavepoint();
    assertThrows(java.sql.SQLException.class,()->s.execute("UPDATE point_ledger SET points_percent=11 WHERE id='"+ledger+"'"));
    c.rollback(save);
    assertEquals(1,s.executeUpdate("DELETE FROM point_ledger WHERE id='"+ledger+"'"));
    s.execute("RESET ROLE");
    try(var rs=s.executeQuery("SELECT rolcanlogin, rolsuper FROM pg_roles WHERE rolname='hanare_week6_reset'")) {
     assertTrue(rs.next()); assertFalse(rs.getBoolean(1)); assertFalse(rs.getBoolean(2));
    }
    try(var rs=s.executeQuery("SELECT count(*) FROM pg_auth_members WHERE roleid='hanare_week6_reset'::regrole OR member='hanare_week6_reset'::regrole")) {
     assertTrue(rs.next()); assertEquals(0,rs.getInt(1));
    }
   } finally { c.rollback(); }
  }
 }
 @Test void failureAfterLedgerInsertRollsBackReviewAndRetrySucceeds(){
  db.execute("DROP TRIGGER IF EXISTS phase3_test_fail_notification ON app_notification");
  db.execute("DROP FUNCTION IF EXISTS phase3_test_fail_notification()");
  db.execute("CREATE FUNCTION phase3_test_fail_notification() RETURNS trigger AS $$ BEGIN IF NEW.type='SUPPORT_REVIEW' THEN RAISE EXCEPTION 'phase3 injected failure'; END IF; RETURN NEW; END $$ LANGUAGE plpgsql");
  db.execute("CREATE TRIGGER phase3_test_fail_notification BEFORE INSERT ON app_notification FOR EACH ROW EXECUTE FUNCTION phase3_test_fail_notification()");
  var input=new TaskReviewReviewInput(0L,"ACCEPTED",null,null);
  try {
   assertThrows(Exception.class,()->reviews.review(W,SUB,"phase3-fault-"+UUID.randomUUID(),input,new UsernamePasswordAuthenticationToken(TL,null)));
   assertEquals("SUBMITTED",db.queryForObject("SELECT work_status FROM task WHERE id=?",String.class,TASK));
   assertEquals(0,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,TASK));
   assertEquals(0,db.queryForObject("SELECT count(*) FROM task_review WHERE submission_id=?",Integer.class,SUB));
  } finally {
   db.execute("DROP TRIGGER IF EXISTS phase3_test_fail_notification ON app_notification");
   db.execute("DROP FUNCTION IF EXISTS phase3_test_fail_notification()");
  }
  new TransactionTemplate(tx).execute(status->{
   var result=reviews.review(W,SUB,"phase3-retry-"+UUID.randomUUID(),input,new UsernamePasswordAuthenticationToken(TL,null));
   assertEquals("DONE",result.get("workStatus"));
   assertEquals(1,db.queryForObject("SELECT count(*) FROM point_ledger WHERE task_id=?",Integer.class,TASK));
   status.setRollbackOnly();return null;
  });
  assertEquals("SUBMITTED",db.queryForObject("SELECT work_status FROM task WHERE id=?",String.class,TASK));
 }
}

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

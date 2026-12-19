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
import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationVersion;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest @ActiveProfiles("test") class Phase3MigrationUpgradeTest {
 @Autowired JdbcTemplate db;
 @Value("${spring.datasource.url}") String url;
 @Value("${spring.datasource.username}") String user;
 @Value("${spring.datasource.password}") String password;
 @Test void productionMigrationsInitializeAnEmptySchema(){
  String schema="week6_clean_"+UUID.randomUUID().toString().replace("-","").substring(0,12);
  db.execute("CREATE SCHEMA "+schema);
  try {
   Flyway production=Flyway.configure().dataSource(url,user,password).schemas(schema).defaultSchema(schema)
    .locations("classpath:db/migration").load();
   production.migrate(); production.validate();
   assertEquals("26",production.info().current().getVersion().getVersion());
   assertFalse(Boolean.TRUE.equals(db.queryForObject("""
    SELECT EXISTS (SELECT 1 FROM pg_proc p
      CROSS JOIN LATERAL aclexplode(COALESCE(p.proacl,acldefault('f',p.proowner))) a
      WHERE p.oid=to_regprocedure(?) AND a.grantee=0 AND a.privilege_type='EXECUTE')
    """,Boolean.class,schema+"_demo.reset_week6()")));
  } finally { db.execute("DROP SCHEMA "+schema+" CASCADE"); }
 }
 @Test void v15WithLegacyFixtureUpgradesWithoutAddingLaterFixtures(){
  String schema="week6_v15_"+UUID.randomUUID().toString().replace("-","").substring(0,12);
  db.execute("CREATE SCHEMA "+schema);
  try {
   Flyway old=Flyway.configure().dataSource(url,user,password).schemas(schema).defaultSchema(schema)
    .locations("classpath:db/migration","classpath:db/phase3").target(MigrationVersion.fromVersion("15")).load();
   old.migrate();old.validate();
   Flyway upgraded=Flyway.configure().dataSource(url,user,password).schemas(schema).defaultSchema(schema)
    .locations("classpath:db/migration","classpath:db/compat-v14").load();
   upgraded.migrate();upgraded.validate();
   assertEquals("26",upgraded.info().current().getVersion().getVersion());
   assertEquals(0,db.queryForObject("SELECT count(*) FROM "+schema+".flyway_schema_history WHERE version IN ('16','18','20')",Integer.class));
  } finally { db.execute("DROP SCHEMA "+schema+" CASCADE"); }
 }
 @Test void v12DatabaseUpgradesWithoutChangingOldChecksums(){
  String schema="phase3_upgrade_"+UUID.randomUUID().toString().replace("-","").substring(0,12);
  db.execute("CREATE SCHEMA "+schema);
  try {
   Flyway old=Flyway.configure().dataSource(url,user,password).schemas(schema).defaultSchema(schema)
    .locations("classpath:db/migration","classpath:db/phase1","classpath:db/phase2","classpath:db/phase3")
    .target(MigrationVersion.fromVersion("12")).load();
   old.migrate();old.validate();
   assertEquals("12",old.info().current().getVersion().getVersion());
   Flyway upgraded=Flyway.configure().dataSource(url,user,password).schemas(schema).defaultSchema(schema)
    .locations("classpath:db/migration","classpath:db/phase1","classpath:db/phase2","classpath:db/phase3").load();
   upgraded.migrate();upgraded.validate();
   assertEquals("26",upgraded.info().current().getVersion().getVersion());
   try(var connection=java.sql.DriverManager.getConnection(url,user,password)) {
    connection.setSchema(schema);
    try(var statement=connection.createStatement();var result=statement.executeQuery("SELECT evidence_url, evidence_image_url FROM task_submission LIMIT 1")) {
     assertEquals(2,result.getMetaData().getColumnCount());
    }
    try(var statement=connection.createStatement();var result=statement.executeQuery("SELECT count(*) FROM point_ledger WHERE id='f0000000-0000-4000-8000-000000000001'")) {
     result.next();assertEquals(1,result.getInt(1));
    }
   }
  } catch(Exception e) { throw new AssertionError(e); }
  finally { db.execute("DROP SCHEMA "+schema+" CASCADE"); }
 }
}

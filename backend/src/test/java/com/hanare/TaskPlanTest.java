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

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@SpringBootTest
@ActiveProfiles("test")
class TaskPlanTest {
    @Autowired TaskPlanController api;
    @Autowired JdbcTemplate db;
    static final UUID WORKSPACE=UUID.fromString("20000000-0000-4000-8000-000000000001");
    static final UUID TL=UUID.fromString("10000000-0000-4000-8000-000000000001");
    static final UUID MEMBER=UUID.fromString("10000000-0000-4000-8000-000000000002");
    static UsernamePasswordAuthenticationToken as(UUID id) { return new UsernamePasswordAuthenticationToken(id,null,List.of()); }

    @Test @Transactional
    void memberPlanRequiresIndependentLeadApproval() {
        assertEquals(1,api.modules(WORKSPACE,as(MEMBER)).size());
        assertEquals(2,api.modules(WORKSPACE,as(TL)).size());
        var page=api.tasks(WORKSPACE,0,10,"me",as(MEMBER));
        assertEquals(5,page.get("total"));
        assertThrows(ResponseStatusException.class,()->api.createTask(WORKSPACE,new TaskPlanTaskInput(
            UUID.fromString("40000000-0000-4000-8000-000000000001"),"TL task","description","output",
            OffsetDateTime.now(),OffsetDateTime.now().plusDays(1),"EASY"),as(TL)));
        var task=api.createTask(WORKSPACE,new TaskPlanTaskInput(
            UUID.fromString("40000000-0000-4000-8000-000000000001"),"Member plan","description","output",
            OffsetDateTime.now(),OffsetDateTime.now().plusDays(1),"EASY"),as(MEMBER));
        UUID id=(UUID)task.get("id");
        assertEquals("DRAFT",task.get("planStatus"));
        assertEquals(409,assertThrows(ResponseStatusException.class,()->api.editDraft(WORKSPACE,id,new TaskPlanTaskDraftInput(
            99L,UUID.fromString("40000000-0000-4000-8000-000000000001"),"Stale edit","description","output",
            OffsetDateTime.now(),OffsetDateTime.now().plusDays(1),"EASY"),as(MEMBER))).getStatusCode().value());
        var submission=api.submitPlan(WORKSPACE,id,as(MEMBER));
        assertEquals("PENDING_APPROVAL",api.task(WORKSPACE,id,as(MEMBER)).get("planStatus"));
        assertEquals(409,assertThrows(ResponseStatusException.class,()->api.submitPlan(WORKSPACE,id,as(MEMBER))).getStatusCode().value());
        assertThrows(ResponseStatusException.class,()->api.approve(WORKSPACE,(UUID)submission.get("revisionId"),as(MEMBER)));
        api.reject(WORKSPACE,(UUID)submission.get("revisionId"),new TaskPlanReviewInput(null,"Please clarify output"),as(TL));
        assertEquals("REVISION_REQUIRED",api.task(WORKSPACE,id,as(MEMBER)).get("planStatus"));
        var revised=api.editDraft(WORKSPACE,id,new TaskPlanTaskDraftInput(
            ((Number)api.task(WORKSPACE,id,as(MEMBER)).get("version")).longValue(),
            UUID.fromString("40000000-0000-4000-8000-000000000001"),"Member plan revised","description","clear output",
            OffsetDateTime.now(),OffsetDateTime.now().plusDays(2),"EASY"),as(MEMBER));
        assertEquals("Member plan revised",revised.get("title"));
        var second=api.submitPlan(WORKSPACE,id,as(MEMBER));
        api.approve(WORKSPACE,(UUID)second.get("revisionId"),as(TL));
        assertEquals("APPROVED",api.task(WORKSPACE,id,as(MEMBER)).get("planStatus"));
        assertEquals(409,assertThrows(ResponseStatusException.class,()->api.approve(WORKSPACE,(UUID)second.get("revisionId"),as(TL))).getStatusCode().value());
        assertEquals(404,assertThrows(ResponseStatusException.class,()->api.createTask(WORKSPACE,new TaskPlanTaskInput(
            UUID.fromString("40000000-0000-4000-8000-000000000003"),"Cross workspace module","description","output",
            OffsetDateTime.now(),OffsetDateTime.now().plusDays(1),"EASY"),as(MEMBER))).getStatusCode().value());
    }
    @Test @Transactional void leadInOneWorkspaceCanBeMemberInAnother(){
        UUID other=UUID.fromString("20000000-0000-4000-8000-000000000002");
        UUID otherLead=UUID.fromString("10000000-0000-4000-8000-000000000002");
        var module=api.createModule(other,new TaskPlanModuleInput("Cross workspace module",TL),as(otherLead));
        var task=api.createTask(other,new TaskPlanTaskInput((UUID)module.get("id"),"Cross workspace task","description","output",OffsetDateTime.now(),OffsetDateTime.now().plusDays(1),"EASY"),as(TL));
        assertEquals("DRAFT",task.get("planStatus"));
        assertThrows(ResponseStatusException.class,()->api.createModule(other,new TaskPlanModuleInput("Forbidden",TL),as(TL)));
    }

    @Test @Transactional void reassigningModuleDoesNotTransferExistingTask(){
        UUID nextMember=UUID.fromString("10000000-0000-4000-8000-000000000003");
        var module=api.createModule(WORKSPACE,new TaskPlanModuleInput("Module before handoff",MEMBER),as(TL));
        UUID moduleId=(UUID)module.get("id");
        var task=api.createTask(WORKSPACE,new TaskPlanTaskInput(moduleId,"Existing task","description","output",
            OffsetDateTime.now(),OffsetDateTime.now().plusDays(1),"EASY"),as(MEMBER));
        UUID taskId=(UUID)task.get("id");
        api.editModule(WORKSPACE,moduleId,new TaskPlanModuleInput("Module after handoff",nextMember),as(TL));
        assertEquals(MEMBER,db.queryForObject("SELECT current_assignee_user_id FROM task WHERE id=?",UUID.class,taskId));
        assertEquals(1,api.modules(WORKSPACE,as(nextMember)).stream().filter(m->moduleId.equals(m.get("id"))).count());
        assertEquals(0,api.modules(WORKSPACE,as(MEMBER)).stream().filter(m->moduleId.equals(m.get("id"))).count());
        api.editDraft(WORKSPACE,taskId,new TaskPlanTaskDraftInput(0L,moduleId,"Existing task edited","description","output",
            OffsetDateTime.now(),OffsetDateTime.now().plusDays(2),"EASY"),as(MEMBER));
        assertEquals("Existing task edited",api.task(WORKSPACE,taskId,as(MEMBER)).get("title"));
    }
}

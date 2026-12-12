package com.hanare.repository;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskDeadlineEventRepository extends JpaRepository<TaskDeadlineEventEntity,UUID> {
    List<TaskDeadlineEventEntity> findByTaskIdOrderByCreatedAtDescIdDesc(UUID taskId);
}

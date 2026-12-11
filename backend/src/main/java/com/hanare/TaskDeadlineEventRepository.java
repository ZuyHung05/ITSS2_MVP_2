package com.hanare;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskDeadlineEventRepository extends JpaRepository<TaskDeadlineEventEntity,UUID> {
    List<TaskDeadlineEventEntity> findByTaskIdOrderByCreatedAtDescIdDesc(UUID taskId);
}

package com.hanare;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SupportPostRepository extends JpaRepository<SupportPostEntity,UUID> {
    boolean existsByTaskId(UUID taskId);
}

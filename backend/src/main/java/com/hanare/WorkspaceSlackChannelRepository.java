package com.hanare;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkspaceSlackChannelRepository extends JpaRepository<WorkspaceSlackChannelEntity,UUID> {}

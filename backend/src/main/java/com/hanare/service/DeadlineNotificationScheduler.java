package com.hanare.service;

import com.hanare.repository.Phase2JpaRepository;
import com.hanare.repository.NotificationLogRepository;
import java.time.Instant;
import java.util.UUID;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class DeadlineNotificationScheduler {
    private final Phase2JpaRepository db;
    private final DeadlineNotificationService service;
    private final NotificationLogRepository logs;
    public DeadlineNotificationScheduler(Phase2JpaRepository db,DeadlineNotificationService service,NotificationLogRepository logs) {
        this.db=db;this.service=service;this.logs=logs;
    }
    @Scheduled(fixedDelayString="${slack.deadline-delay-ms:900000}")
    public void tick() {
        try { logs.recoverPending(); } catch(Exception ignored) {}
        for(UUID id:db.queryForList("SELECT id FROM workspace WHERE slack_enabled=true",UUID.class)) {
            try { service.scan(id,Instant.now(),"SCHEDULER",false,null); } catch(Exception ignored) {}
        }
    }
}

package com.hanare;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name="app_notification")
public class AppNotificationEntity {
    @Id private UUID id;
    protected AppNotificationEntity() {}
}

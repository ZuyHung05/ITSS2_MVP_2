package com.hanare;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name="api_idempotency")
public class ApiIdempotencyEntity {
    @EmbeddedId private ApiIdempotencyKey id;
    protected ApiIdempotencyEntity() {}
}

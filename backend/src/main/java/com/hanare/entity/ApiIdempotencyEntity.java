package com.hanare.entity;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name="api_idempotency")
public class ApiIdempotencyEntity {
    @EmbeddedId private ApiIdempotencyKey id;
    protected ApiIdempotencyEntity() {}
}

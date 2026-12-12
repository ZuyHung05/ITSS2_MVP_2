package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record SupportWorkspaceConsentInput(String kind, UUID offerId, long scopeRevision, long expectedPostVersion, OffsetDateTime effectiveDeadlineAt) {
        public SupportWorkspaceConsentInput(String kind, UUID offerId, long scopeRevision, long expectedPostVersion) {
            this(kind,offerId,scopeRevision,expectedPostVersion,null);
        }
    }

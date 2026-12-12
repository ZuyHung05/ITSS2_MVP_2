package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record SupportWorkspaceHandoffInput(UUID offerId, UUID consentId, long expectedTaskVersion, long expectedPostVersion,
        long expectedOfferVersion, Long scopeRevision) {
        public SupportWorkspaceHandoffInput(UUID offerId, UUID consentId, long expectedTaskVersion, long expectedPostVersion,long expectedOfferVersion) {
            this(offerId,consentId,expectedTaskVersion,expectedPostVersion,expectedOfferVersion,null);
        }
    }

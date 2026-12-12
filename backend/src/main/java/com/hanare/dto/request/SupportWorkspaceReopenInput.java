package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record SupportWorkspaceReopenInput(UUID consentId, long expectedPostVersion, String reason, Long expectedTaskVersion) {
        public SupportWorkspaceReopenInput(UUID consentId,long expectedPostVersion,String reason) { this(consentId,expectedPostVersion,reason,null); }
    }

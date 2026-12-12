package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record SupportWorkspaceRefreshInput(long expectedPostVersion, long expectedTaskVersion, String publicDescription, OffsetDateTime effectiveDeadlineAt) {}

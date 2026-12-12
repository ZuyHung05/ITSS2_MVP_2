package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record TaskPlanDeadlineProposalInput(Long expectedVersion,OffsetDateTime deadlineAt) {}

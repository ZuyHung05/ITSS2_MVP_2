package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record TaskPlanPlanProposalInput(Long expectedVersion,String title,String description,String expectedOutput,
        OffsetDateTime startAt,OffsetDateTime deadlineAt,String difficulty) {}

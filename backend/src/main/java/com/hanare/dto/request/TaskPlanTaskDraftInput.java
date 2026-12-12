package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record TaskPlanTaskDraftInput(Long expectedVersion,UUID moduleId,String title,String description,String expectedOutput,
        OffsetDateTime startAt,OffsetDateTime deadlineAt,String difficulty) {}

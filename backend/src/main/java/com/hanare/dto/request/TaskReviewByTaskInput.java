package com.hanare.dto.request;

import java.time.OffsetDateTime;
import java.util.UUID;

public record TaskReviewByTaskInput(UUID submissionId,Long expectedVersion,String decision,String comment,OffsetDateTime nextDeadlineAt) {}

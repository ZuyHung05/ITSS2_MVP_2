package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record TaskReviewReviewInput(Long expectedVersion,String decision,String comment,OffsetDateTime nextDeadlineAt) {}

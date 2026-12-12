package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record TaskDeadlineFollowUpInput(Long expectedVersion,OffsetDateTime nextDeadlineAt,String comment) {}

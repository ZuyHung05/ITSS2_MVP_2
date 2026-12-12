package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record CheckpointReportItem(UUID taskId,String declaredState,String progressNote,String blockerNote,UUID submissionId) {}

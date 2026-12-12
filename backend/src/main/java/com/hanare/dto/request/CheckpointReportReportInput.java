package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record CheckpointReportReportInput(Long expectedVersion,List<CheckpointReportItem> items) {}

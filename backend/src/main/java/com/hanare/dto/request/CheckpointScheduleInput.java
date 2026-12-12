package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record CheckpointScheduleInput(Integer weekday,String localTime,String timezoneId) {}

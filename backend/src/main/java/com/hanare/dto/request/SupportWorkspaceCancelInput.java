package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record SupportWorkspaceCancelInput(long expectedPostVersion, String reason) {}

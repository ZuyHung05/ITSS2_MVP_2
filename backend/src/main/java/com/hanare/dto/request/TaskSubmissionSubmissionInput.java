package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record TaskSubmissionSubmissionInput(Long expectedVersion,String resultText,String evidenceUrl,String evidenceImageUrl) {
    public TaskSubmissionSubmissionInput(Long expectedVersion,String resultText,String evidenceUrl) {
        this(expectedVersion,resultText,evidenceUrl,null);
    }
}

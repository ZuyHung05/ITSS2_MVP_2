package com.hanare.dto.request;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record SupportWorkspaceProposeInput(UUID offerId,long expectedPostVersion,long expectedOfferVersion) {}

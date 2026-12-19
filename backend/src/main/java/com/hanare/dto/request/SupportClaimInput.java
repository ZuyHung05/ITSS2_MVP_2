package com.hanare.dto.request;

/** Versions seen by the helper before claiming the current support scope. */
public record SupportClaimInput(Long expectedPostVersion,Long expectedTaskVersion,Long scopeRevision) {}

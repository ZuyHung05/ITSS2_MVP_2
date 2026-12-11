package com.hanare;

import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public class FieldValidationException extends ResponseStatusException {
    private final List<Map<String,Object>> fieldErrors;

    public FieldValidationException(String code,List<Map<String,Object>> fieldErrors) {
        super(HttpStatus.BAD_REQUEST,code);
        this.fieldErrors=List.copyOf(fieldErrors);
    }

    public List<Map<String,Object>> fieldErrors() { return fieldErrors; }
}

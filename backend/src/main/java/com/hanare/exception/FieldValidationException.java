package com.hanare.exception;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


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

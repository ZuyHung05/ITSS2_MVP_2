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
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Map<String,Object>> status(ResponseStatusException ex) {
        String code=ex.getReason()==null?"REQUEST_FAILED":ex.getReason();
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of(
            "code",code,"detail",code,"message",code,
            "fieldErrors",ex instanceof FieldValidationException validation?validation.fieldErrors():List.of()));
    }

    @ExceptionHandler({HttpMessageNotReadableException.class,MissingRequestHeaderException.class})
    ResponseEntity<Map<String,Object>> invalidRequest(Exception ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
            "code","INVALID_REQUEST","detail","INVALID_REQUEST","message","INVALID_REQUEST","fieldErrors",List.of()));
    }
}

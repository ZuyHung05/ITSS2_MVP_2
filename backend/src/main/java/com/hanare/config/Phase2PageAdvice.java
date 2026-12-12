package com.hanare.config;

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
import java.util.Set;
import org.springframework.core.MethodParameter;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyAdvice;

@ControllerAdvice
public class Phase2PageAdvice implements ResponseBodyAdvice<Object> {

    private static final Set<Class<?>> PHASE2_CONTROLLERS=Set.of(
        CheckpointController.class,CheckpointReportController.class,TaskPlanController.class,
        TaskSubmissionController.class,TaskDeadlineController.class,TaskHelpController.class,
        TeamDashboardController.class,NotificationController.class);

    @Override public boolean supports(MethodParameter returnType,Class<? extends HttpMessageConverter<?>> converterType) {
        return PHASE2_CONTROLLERS.contains(returnType.getContainingClass())
            && (List.class.isAssignableFrom(returnType.getParameterType()) || org.springframework.http.ResponseEntity.class.isAssignableFrom(returnType.getParameterType()));
    }

    @Override public Object beforeBodyWrite(Object body,MethodParameter returnType,MediaType contentType,
        Class<? extends HttpMessageConverter<?>> converterType,ServerHttpRequest request,ServerHttpResponse response) {
        if(!(body instanceof List<?> items) || !(request instanceof ServletServerHttpRequest servlet)) return body;
        int page=integer(servlet,"page",0),size=integer(servlet,"size",10);
        if(page<0||size<1||size>100) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"INVALID_PAGE");
        long start=(long)page*size;
        List<?> slice=start>=items.size()?List.of():items.subList((int)start,(int)Math.min(start+size,items.size()));
        return new Phase2PagePageDto<>(slice,items.size(),page,size);
    }

    private static int integer(ServletServerHttpRequest request,String name,int fallback) {
        String value=request.getServletRequest().getParameter(name);
        if(value==null)return fallback;
        try{return Integer.parseInt(value);}catch(NumberFormatException error){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"INVALID_PAGE");
        }
    }
}

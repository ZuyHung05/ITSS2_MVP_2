package com.hanare.repository;

import com.hanare.controller.*;
import com.hanare.service.*;
import com.hanare.repository.*;
import com.hanare.entity.*;
import com.hanare.dto.request.*;
import com.hanare.dto.response.*;
import com.hanare.security.*;
import com.hanare.config.*;
import com.hanare.exception.*;


import jakarta.persistence.EntityManager;
import jakarta.persistence.NoResultException;
import jakarta.persistence.Query;
import jakarta.persistence.Tuple;
import java.math.BigDecimal;
import java.math.BigInteger;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.stereotype.Repository;

/**
 * JPA native-query adapter for the Phase 2 snapshot and aggregate statements.
 * Keeping those statements behind a repository lets services own transactions
 * while the migration to entity projections proceeds by domain.
 */
@Repository
public class Phase2JpaRepository {
    private final EntityManager entityManager;
    public Phase2JpaRepository(EntityManager entityManager){this.entityManager=entityManager;}

    private Query query(String sql,Class<?> projection,Object... args){
        sql=sql.replaceAll("\\?::([A-Za-z][A-Za-z0-9_]*)","CAST(? AS $1)");
        StringBuilder numbered=new StringBuilder();
        boolean single=false,doubleQuoted=false;
        int position=0;
        for(int i=0;i<sql.length();i++){
            char c=sql.charAt(i);
            if(c=='\''&&!doubleQuoted){
                numbered.append(c);
                if(single&&i+1<sql.length()&&sql.charAt(i+1)=='\''){numbered.append(sql.charAt(++i));}
                else single=!single;
            }else if(c=='"'&&!single){doubleQuoted=!doubleQuoted;numbered.append(c);}
            else if(c=='?'&&!single&&!doubleQuoted)numbered.append('?').append(++position);
            else numbered.append(c);
        }
        if(position!=args.length)throw new IllegalArgumentException("SQL parameter count mismatch");
        Query query=projection==null?entityManager.createNativeQuery(numbered.toString())
            :entityManager.createNativeQuery(numbered.toString(),projection);
        for(int i=0;i<args.length;i++)query.setParameter(i+1,args[i]);
        return query;
    }
    private static Object jdbcShape(Object value){
        if(value instanceof Instant instant)return Timestamp.from(instant);
        if(value instanceof OffsetDateTime dateTime)return Timestamp.from(dateTime.toInstant());
        return value;
    }
    private static Map<String,Object> row(Tuple tuple){
        Map<String,Object> result=new LinkedHashMap<>();
        for(var element:tuple.getElements())result.put(element.getAlias(),jdbcShape(tuple.get(element)));
        return result;
    }
    @SuppressWarnings("unchecked")
    public List<Map<String,Object>> queryForList(String sql,Object... args){
        return ((List<Tuple>)query(sql,Tuple.class,args).getResultList()).stream().map(Phase2JpaRepository::row).toList();
    }
    @SuppressWarnings("unchecked")
    public <T> List<T> queryForList(String sql,Class<T> type,Object... args){
        return ((List<Object>)query(sql,null,args).getResultList()).stream().map(value->convert(type,value)).toList();
    }
    public Map<String,Object> queryForMap(String sql,Object... args){
        var rows=queryForList(sql,args);
        if(rows.isEmpty())throw new EmptyResultDataAccessException(1);
        return rows.get(0);
    }
    public <T> T queryForObject(String sql,Class<T> type,Object... args){
        try{return convert(type,query(sql,null,args).getSingleResult());}
        catch(NoResultException ex){throw new EmptyResultDataAccessException(1);}
    }
    @SuppressWarnings("unchecked")
    private static <T> T convert(Class<T> type,Object value){
        if(value==null)return null;
        if(type==Integer.class&&value instanceof Number n)return (T)Integer.valueOf(n.intValue());
        if(type==Long.class&&value instanceof Number n)return (T)Long.valueOf(n.longValue());
        if(type==BigDecimal.class&&value instanceof BigInteger n)return (T)new BigDecimal(n);
        if(type==Timestamp.class)return (T)jdbcShape(value);
        if(type==UUID.class&&value instanceof String s)return (T)UUID.fromString(s);
        return type.cast(value);
    }
    public int update(String sql,Object... args){
        return query(sql,null,args).executeUpdate();
    }
}

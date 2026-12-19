package com.hanare.repository;

import java.util.Map;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class DemoRepository {
    private final JdbcTemplate jdbc;
    public DemoRepository(JdbcTemplate jdbc) { this.jdbc=jdbc; }
    public int update(String sql,Object... args) { return jdbc.update(sql,args); }
    public <T> T queryForObject(String sql,Class<T> type,Object... args) { return jdbc.queryForObject(sql,type,args); }
    public Map<String,Object> queryForMap(String sql,Object... args) { return jdbc.queryForMap(sql,args); }
    public List<Map<String,Object>> queryForList(String sql,Object... args) { return jdbc.queryForList(sql,args); }
}

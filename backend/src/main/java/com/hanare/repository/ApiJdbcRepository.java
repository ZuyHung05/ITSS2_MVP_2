package com.hanare.repository;

import javax.sql.DataSource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ApiJdbcRepository extends JdbcTemplate {
    public ApiJdbcRepository(DataSource dataSource) { super(dataSource); }
}

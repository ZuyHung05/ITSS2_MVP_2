package com.hanare.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/** Keeps the ordinary application connection outside the trusted migration boundary. */
@Component
@Profile("!dev & !test")
public class LedgerRoleSafetyCheck implements ApplicationRunner {
    private final JdbcTemplate jdbc;

    public LedgerRoleSafetyCheck(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        Boolean unsafe = jdbc.queryForObject("""
            SELECT r.rolsuper OR r.rolcreaterole
                OR pg_has_role(current_user, 'hanare_week6_reset', 'MEMBER')
                OR EXISTS (SELECT 1 FROM pg_class c
                    WHERE c.oid IN ('task'::regclass, 'point_ledger'::regclass, 'workspace'::regclass)
                    AND pg_has_role(current_user, c.relowner, 'MEMBER'))
            FROM pg_roles r WHERE r.rolname = current_user
            """, Boolean.class);
        if (!Boolean.FALSE.equals(unsafe)) {
            throw new IllegalStateException("Tài khoản ứng dụng phải tách biệt với tài khoản migration và vai trò đặt lại dữ liệu mẫu");
        }
    }
}

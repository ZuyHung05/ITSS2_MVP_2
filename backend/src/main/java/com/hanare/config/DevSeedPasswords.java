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


import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;

@Component
@Profile({"dev", "test"})
public class DevSeedPasswords implements ApplicationRunner {
    private final JdbcTemplate db;
    private final PasswordEncoder encoder;
    @Value("${DEV_SEED_PASSWORD:Hanare@123}") String password;
    public DevSeedPasswords(JdbcTemplate db, PasswordEncoder encoder) { this.db=db; this.encoder=encoder; }
    @Override public void run(ApplicationArguments args) {
        db.update("UPDATE users SET password_hash=? WHERE id::text LIKE '10000000-0000-4000-8000-00000000000_'", encoder.encode(password));
    }
}

package com.hanare;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@org.springframework.scheduling.annotation.EnableScheduling
public class HanareApplication {
    public static void main(String[] args) {
        SpringApplication.run(HanareApplication.class, args);
    }
}

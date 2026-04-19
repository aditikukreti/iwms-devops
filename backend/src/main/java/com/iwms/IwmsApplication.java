package com.iwms;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class IwmsApplication {
    public static void main(String[] args) {
        SpringApplication.run(IwmsApplication.class, args);
    }
}

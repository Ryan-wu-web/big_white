package com.dabai;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.dabai.mapper")
public class DabaiBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(DabaiBackendApplication.class, args);
    }

}

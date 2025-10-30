package com.instachat;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync  // 비동기 처리 활성화 (Elasticsearch 인덱싱 등)
public class InstachatApplication {

    public static void main(String[] args) {
        SpringApplication.run(InstachatApplication.class, args);
    }
}

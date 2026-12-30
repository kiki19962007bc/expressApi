package com.example.shop;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class ShopApplication {
    public static void main(String[] args) {
        SpringApplication.run(ShopApplication.class, args);
    }

    /** 第一次啟動時建立範例商品。 */
    @Bean
    CommandLineRunner sampleProducts(ProductRepository products) {
        return args -> {
            if (products.count() == 0) {
                products.saveAll(List.of(
                        new Product("手沖咖啡壺", "600 ml，細口不鏽鋼壺嘴", 980, 12),
                        new Product("陶瓷馬克杯", "350 ml，可微波", 320, 30),
                        new Product("帆布托特包", "可放 13 吋筆電", 590, 15),
                        new Product("A5 筆記本", "方格內頁，192 頁", 180, 50),
                        new Product("桌上檯燈", "三段色溫，USB-C 供電", 1280, 5),
                        new Product("羊毛圍巾", "180 × 30 公分", 860, 2)));
            }
        };
    }
}

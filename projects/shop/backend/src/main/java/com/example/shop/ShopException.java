package com.example.shop;

import org.springframework.http.HttpStatus;

/** 可直接把訊息回傳給前端的錯誤。 */
public class ShopException extends RuntimeException {
    private final HttpStatus status;

    public ShopException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}

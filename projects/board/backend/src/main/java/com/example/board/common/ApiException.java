package com.example.board.common;

import org.springframework.http.HttpStatus;

/** 可直接把訊息回傳給前端的錯誤。 */
public class ApiException extends RuntimeException {
    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}

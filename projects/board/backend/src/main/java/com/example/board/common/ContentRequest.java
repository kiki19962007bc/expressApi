package com.example.board.common;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** 新增、修改貼文與留言共用的內容。 */
public record ContentRequest(
        @NotBlank(message = "內容不可空白")
        @Size(max = 1000, message = "內容最多 1000 字")
        String content) {}

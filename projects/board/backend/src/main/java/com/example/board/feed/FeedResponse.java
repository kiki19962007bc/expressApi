package com.example.board.feed;

import java.time.Instant;

public record FeedResponse(Long id, Long authorId, String authorName, String content,
        Instant createdAt, long commentCount) {}

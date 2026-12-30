package com.example.board.feed;

import jakarta.validation.Valid;

import com.example.board.auth.AuthService;
import com.example.board.common.ContentRequest;
import com.example.board.feed.FeedService.FeedPage;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/feeds")
public class FeedController {
    private final FeedService feeds;
    private final AuthService auth;

    FeedController(FeedService feeds, AuthService auth) {
        this.feeds = feeds;
        this.auth = auth;
    }

    @GetMapping
    FeedPage list(@RequestParam(required = false) Long before) {
        return feeds.list(before);
    }

    @GetMapping("/mine")
    FeedPage mine(@AuthenticationPrincipal Jwt jwt, @RequestParam(required = false) Long before) {
        return feeds.listByAuthor(AuthService.userId(jwt), before);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    FeedResponse create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ContentRequest request) {
        return feeds.create(auth.currentUser(jwt), request.content());
    }

    @PutMapping("/{id}")
    FeedResponse update(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
            @Valid @RequestBody ContentRequest request) {
        return feeds.update(id, AuthService.userId(jwt), request.content());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        feeds.delete(id, AuthService.userId(jwt));
    }
}

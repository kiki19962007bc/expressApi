package com.example.board.comment;

import java.util.List;

import jakarta.validation.Valid;

import com.example.board.auth.AuthService;
import com.example.board.comment.CommentService.CommentResponse;
import com.example.board.common.ContentRequest;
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
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CommentController {
    private final CommentService comments;
    private final AuthService auth;

    CommentController(CommentService comments, AuthService auth) {
        this.comments = comments;
        this.auth = auth;
    }

    @GetMapping("/feeds/{feedId}/comments")
    List<CommentResponse> list(@PathVariable Long feedId) {
        return comments.list(feedId);
    }

    @PostMapping("/feeds/{feedId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    CommentResponse create(@AuthenticationPrincipal Jwt jwt, @PathVariable Long feedId,
            @Valid @RequestBody ContentRequest request) {
        return comments.create(feedId, auth.currentUser(jwt), request.content());
    }

    @PutMapping("/comments/{id}")
    CommentResponse update(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
            @Valid @RequestBody ContentRequest request) {
        return comments.update(id, AuthService.userId(jwt), request.content());
    }

    @DeleteMapping("/comments/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        comments.delete(id, AuthService.userId(jwt));
    }
}

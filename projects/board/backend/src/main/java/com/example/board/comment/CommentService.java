package com.example.board.comment;

import java.time.Instant;
import java.util.List;

import com.example.board.common.ApiException;
import com.example.board.feed.Feed;
import com.example.board.feed.FeedRepository;
import com.example.board.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CommentService {

    public record CommentResponse(Long id, Long authorId, String authorName, String content, Instant createdAt) {
        static CommentResponse from(Comment c) {
            return new CommentResponse(c.getId(), c.getAuthor().getId(), c.getAuthor().getName(),
                    c.getContent(), c.getCreatedAt());
        }
    }

    private final CommentRepository comments;
    private final FeedRepository feeds;

    CommentService(CommentRepository comments, FeedRepository feeds) {
        this.comments = comments;
        this.feeds = feeds;
    }

    public List<CommentResponse> list(Long feedId) {
        return comments.findByFeed(feedId).stream().map(CommentResponse::from).toList();
    }

    @Transactional
    public CommentResponse create(Long feedId, User author, String content) {
        Feed feed = feeds.findById(feedId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "無此篇文章"));
        return CommentResponse.from(comments.save(new Comment(feed, author, content.strip())));
    }

    @Transactional
    public CommentResponse update(Long id, Long userId, String content) {
        Comment comment = findOwned(id, userId);
        comment.setContent(content.strip());
        return CommentResponse.from(comment);
    }

    @Transactional
    public void delete(Long id, Long userId) {
        comments.delete(findOwned(id, userId));
    }

    private Comment findOwned(Long id, Long userId) {
        Comment comment = comments.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "無此篇留言"));
        if (!comment.getAuthor().getId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "只能修改自己的留言");
        }
        return comment;
    }
}

package com.example.board.feed;

import java.util.List;

import com.example.board.comment.CommentRepository;
import com.example.board.common.ApiException;
import com.example.board.user.User;
import org.springframework.data.domain.Limit;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FeedService {
    private static final int PAGE_SIZE = 20;

    public record FeedPage(List<FeedResponse> items, boolean hasMore) {}

    private final FeedRepository feeds;
    private final CommentRepository comments;

    FeedService(FeedRepository feeds, CommentRepository comments) {
        this.feeds = feeds;
        this.comments = comments;
    }

    public FeedPage list(Long before) {
        return toPage(feeds.findPage(cursor(before), Limit.of(PAGE_SIZE + 1)));
    }

    public FeedPage listByAuthor(Long authorId, Long before) {
        return toPage(feeds.findPageByAuthor(authorId, cursor(before), Limit.of(PAGE_SIZE + 1)));
    }

    public FeedResponse create(User author, String content) {
        Feed feed = feeds.save(new Feed(author, content.strip()));
        return new FeedResponse(feed.getId(), author.getId(), author.getName(),
                feed.getContent(), feed.getCreatedAt(), 0);
    }

    @Transactional
    public FeedResponse update(Long id, Long userId, String content) {
        findOwned(id, userId).setContent(content.strip());
        feeds.flush();
        return feeds.findResponse(id).orElseThrow();
    }

    @Transactional
    public void delete(Long id, Long userId) {
        Feed feed = findOwned(id, userId);
        comments.deleteByFeedId(id);
        feeds.delete(feed);
    }

    private Feed findOwned(Long id, Long userId) {
        Feed feed = feeds.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "無此篇文章"));
        if (!feed.getAuthor().getId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "只能修改自己的文章");
        }
        return feed;
    }

    private static Long cursor(Long before) {
        return before == null ? Long.MAX_VALUE : before;
    }

    /** 多查一筆用來判斷是否還有下一頁。 */
    private static FeedPage toPage(List<FeedResponse> rows) {
        boolean hasMore = rows.size() > PAGE_SIZE;
        return new FeedPage(hasMore ? rows.subList(0, PAGE_SIZE) : rows, hasMore);
    }
}

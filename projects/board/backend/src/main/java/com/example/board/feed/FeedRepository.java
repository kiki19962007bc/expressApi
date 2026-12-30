package com.example.board.feed;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface FeedRepository extends JpaRepository<Feed, Long> {
    String SELECT = """
            select new com.example.board.feed.FeedResponse(
                f.id, a.id, a.name, f.content, f.createdAt,
                (select count(c) from Comment c where c.feed = f))
            from Feed f join f.author a
            """;

    @Query(SELECT + "where f.id < :before order by f.id desc")
    List<FeedResponse> findPage(Long before, Limit limit);

    @Query(SELECT + "where f.id < :before and a.id = :authorId order by f.id desc")
    List<FeedResponse> findPageByAuthor(Long authorId, Long before, Limit limit);

    @Query(SELECT + "where f.id = :id")
    Optional<FeedResponse> findResponse(Long id);
}

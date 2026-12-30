package com.example.board.comment;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    @Query("select c from Comment c join fetch c.author where c.feed.id = :feedId order by c.id")
    List<Comment> findByFeed(Long feedId);

    void deleteByFeedId(Long feedId);
}

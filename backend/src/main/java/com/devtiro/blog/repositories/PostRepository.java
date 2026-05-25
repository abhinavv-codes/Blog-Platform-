package com.devtiro.blog.repositories;

import com.devtiro.blog.domain.PostStatus;
import com.devtiro.blog.domain.entities.Category;
import com.devtiro.blog.domain.entities.Post;
import com.devtiro.blog.domain.entities.Tag;
import com.devtiro.blog.domain.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PostRepository extends JpaRepository<Post, UUID> {
    
    @Query("SELECT DISTINCT p FROM Post p " +
           "JOIN p.categories c " +
           "JOIN p.tags t " +
           "WHERE p.status = :status AND c = :category AND t = :tag")
    List<Post> findAllByStatusAndCategoryAndTagsContaining(
            @Param("status") PostStatus status,
            @Param("category") Category category,
            @Param("tag") Tag tag);
    
    @Query("SELECT DISTINCT p FROM Post p " +
           "JOIN p.categories c " +
           "WHERE p.status = :status AND c = :category")
    List<Post> findAllByStatusAndCategory(
            @Param("status") PostStatus status,
            @Param("category") Category category);
    
    @Query("SELECT DISTINCT p FROM Post p " +
           "JOIN p.tags t " +
           "WHERE p.status = :status AND t = :tag")
    List<Post> findAllByStatusAndTagsContaining(
            @Param("status") PostStatus status,
            @Param("tag") Tag tag);
    
    List<Post> findAllByStatus(PostStatus status);
    
    List<Post> findAllByAuthorAndStatus(User author, PostStatus status);
}

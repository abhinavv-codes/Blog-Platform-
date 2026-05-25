package com.devtiro.blog.services.impl;

import com.devtiro.blog.domain.CreatePostRequest;
import com.devtiro.blog.domain.PostStatus;
import com.devtiro.blog.domain.UpdatePostRequest;
import com.devtiro.blog.domain.entities.Category;
import com.devtiro.blog.domain.entities.Post;
import com.devtiro.blog.domain.entities.Tag;
import com.devtiro.blog.domain.entities.User;
import com.devtiro.blog.repositories.PostRepository;
import com.devtiro.blog.services.CategoryService;
import com.devtiro.blog.services.PostService;
import com.devtiro.blog.services.TagService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostServiceImpl implements PostService {

    private final PostRepository postRepository;
    private final CategoryService categoryService;
    private final TagService tagService;

    private static final int WORDS_PER_MINUTE = 200;

    @Override
    public Post getPost(UUID id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Post does not exist with ID " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Post> getAllPosts(UUID categoryId, UUID tagId) {
        if(categoryId != null && tagId != null) {
            Category category = categoryService.getCategoryById(categoryId);
            Tag tag = tagService.getTagById(tagId);
            return postRepository.findAllByStatusAndCategoryAndTagsContaining(
                    PostStatus.PUBLISHED,
                    category,
                    tag
            );
        }

        if(categoryId != null) {
            Category category = categoryService.getCategoryById(categoryId);
            return postRepository.findAllByStatusAndCategory(
                    PostStatus.PUBLISHED,
                    category
            );
        }

        if(tagId != null) {
            Tag tag = tagService.getTagById(tagId);
            return postRepository.findAllByStatusAndTagsContaining(
                    PostStatus.PUBLISHED,
                    tag
            );
        }

        return postRepository.findAllByStatus(PostStatus.PUBLISHED);
    }

    @Override
    public List<Post> getDraftPosts(User user) {
        return postRepository.findAllByAuthorAndStatus(user, PostStatus.DRAFT);
    }

    @Override
    @Transactional
    public Post createPost(User user, CreatePostRequest createPostRequest) {
        Post newPost = new Post();
        newPost.setTitle(createPostRequest.getTitle());
        newPost.setContent(createPostRequest.getContent());
        newPost.setStatus(createPostRequest.getStatus());
        newPost.setAuthor(user);
        newPost.setReadingTime(calculateReadingTime(createPostRequest.getContent()));

        Set<UUID> categoryIds = createPostRequest.getCategoryIds();
        List<Category> categories;
        Category primaryCategory = null;
        
        // If no categories are selected, assign a random one from available categories
        if (categoryIds == null || categoryIds.isEmpty()) {
            List<Category> allCategories = categoryService.listCategories();
            if (!allCategories.isEmpty()) {
                // Pick a random category
                int randomIndex = (int) (Math.random() * allCategories.size());
                primaryCategory = allCategories.get(randomIndex);
                categories = List.of(primaryCategory);
            } else {
                categories = new ArrayList<>();
            }
        } else {
            categories = categoryService.getCategoriesByIds(categoryIds);
            // Set the first selected category as primary
            if (!categories.isEmpty()) {
                primaryCategory = categories.get(0);
            }
        }
        
        newPost.setPrimaryCategory(primaryCategory);
        newPost.setCategories(new HashSet<>(categories));

        Set<UUID> tagIds = createPostRequest.getTagIds();
        List<Tag> tags = tagService.getTagByIds(tagIds);
        newPost.setTags(new HashSet<>(tags));

        return postRepository.save(newPost);
    }

    @Override
    @Transactional
    public Post updatePost(UUID id, UpdatePostRequest updatePostRequest) {
        Post existingPost = postRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Post does not exist with id " + id));

        existingPost.setTitle(updatePostRequest.getTitle());
        String postContent = updatePostRequest.getContent();
        existingPost.setContent(postContent);
        existingPost.setStatus(updatePostRequest.getStatus());
        existingPost.setReadingTime(calculateReadingTime(postContent));

        Set<UUID> existingCategoryIds = existingPost.getCategories().stream().map(Category::getId).collect(Collectors.toSet());
        Set<UUID> updatePostRequestCategoryIds = updatePostRequest.getCategoryIds();
        if(!existingCategoryIds.equals(updatePostRequestCategoryIds)) {
            List<Category> newCategories;
            // If no categories are selected, assign a random one
            if (updatePostRequestCategoryIds == null || updatePostRequestCategoryIds.isEmpty()) {
                List<Category> allCategories = categoryService.listCategories();
                if (!allCategories.isEmpty()) {
                    int randomIndex = (int) (Math.random() * allCategories.size());
                    Category randomCategory = allCategories.get(randomIndex);
                    newCategories = List.of(randomCategory);
                    existingPost.setPrimaryCategory(randomCategory);
                } else {
                    newCategories = new ArrayList<>();
                    existingPost.setPrimaryCategory(null);
                }
            } else {
                newCategories = categoryService.getCategoriesByIds(updatePostRequestCategoryIds);
                // Set the first selected category as primary
                if (!newCategories.isEmpty()) {
                    existingPost.setPrimaryCategory(newCategories.get(0));
                }
            }
            existingPost.setCategories(new HashSet<>(newCategories));
        }

        Set<UUID> existingTagIds = existingPost.getTags().stream().map(Tag::getId).collect(Collectors.toSet());
        Set<UUID> updatePostRequestTagIds = updatePostRequest.getTagIds();
        if(!existingTagIds.equals(updatePostRequestTagIds)) {
            List<Tag> newTags = tagService.getTagByIds(updatePostRequestTagIds);
            existingPost.setTags(new HashSet<>(newTags));
        }

        return postRepository.save(existingPost);
    }

    @Override
    public void deletePost(UUID id) {
        Post post = getPost(id);
        postRepository.delete(post);
    }

    private Integer calculateReadingTime(String content) {
        if(content == null || content.isEmpty()) {
            return 0;
        }

        int wordCount = content.trim().split("\\s+").length;
        return (int) Math.ceil((double) wordCount / WORDS_PER_MINUTE);
    }

}

package com.devtiro.blog.config;

import com.devtiro.blog.domain.entities.Category;
import com.devtiro.blog.domain.entities.Tag;
import com.devtiro.blog.repositories.CategoryRepository;
import com.devtiro.blog.repositories.TagRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer {

    private final CategoryRepository categoryRepository;
    private final TagRepository tagRepository;

    @EventListener(ApplicationReadyEvent.class)
    public void initializeData() {
        initializeCategories();
        initializeTags();
    }

    private void initializeCategories() {
        if (categoryRepository.count() > 0) {
            return; // Categories already exist
        }

        String[] categoryNames = {
            "Artificial Intelligence",
            "Machine Learning",
            "Deep Learning",
            "Generative AI",
            "N8N",
            "LangChain",
            "Claude",
            "Natural Language Processing",
            "Computer Vision",
            "Data Science",
            "Python",
            "Java",
            "React",
            "Spring Boot",
            "Web Development",
            "Cloud Computing",
            "DevOps",
            "Docker",
            "Kubernetes",
            "REST APIs",
            "GraphQL",
            "Software Architecture",
            "Design Patterns",
            "Security",
            "Performance Optimization"
        };

        for (String name : categoryNames) {
            Category category = Category.builder()
                    .name(name)
                    .build();
            categoryRepository.save(category);
        }
    }

    private void initializeTags() {
        if (tagRepository.count() > 0) {
            return; // Tags already exist
        }

        String[] tagNames = {
            "Java",
            "React",
            "Spring Boot",
            "Database",
            "Web Development",
            "Cloud",
            "DevOps",
            "AI/ML",
            "Security",
            "Performance",
            "Tutorial",
            "News",
            "Tips",
            "Case Study",
            "Review"
        };

        for (String name : tagNames) {
            Tag tag = Tag.builder()
                    .name(name)
                    .build();
            tagRepository.save(tag);
        }
    }
}

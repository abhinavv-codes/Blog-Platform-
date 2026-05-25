import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Card, 
  CardHeader, 
  CardBody,
  Tabs, 
  Tab,
} from '@nextui-org/react';
import { apiService, Post, Category, Tag } from '../services/apiService';
import PostList from '../components/PostList';

const HomePage: React.FC = () => {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("createdAt,desc");
  const [selectedCategory, setSelectedCategory] = useState<string|undefined>(undefined);
  const [selectedTag, setSelectedTag] = useState<string | undefined>(undefined);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [postsResponse, categoriesResponse, tagsResponse] = await Promise.all([
          apiService.getPosts({      
            categoryId: selectedCategory != undefined ? selectedCategory : undefined,
            tagId: selectedTag || undefined
          }),
          apiService.getCategories(),
          apiService.getTags()
        ]);

        setPosts(postsResponse);
        setCategories(categoriesResponse);
        setTags(tagsResponse);
        setError(null);
      } catch (err) {
        setError('Failed to load content. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page, sortBy, selectedCategory, selectedTag]);

  const handleCategoryChange = (categoryId: string|undefined) => {
    if("all" === categoryId){
      setSelectedCategory(undefined)
    } else {
      setSelectedCategory(categoryId);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <motion.div 
          className="space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card className="shadow-sm hover:shadow-md transition-shadow border border-gray-200 dark:border-gray-700 rounded-2xl mb-6">
            <CardHeader className="flex flex-col gap-3 p-6 md:p-8">
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Blog Posts
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Explore our latest articles and stories
              </p>
            </CardHeader>
            <CardBody className="space-y-6 p-6 md:p-8 pt-0">
              <div className="flex flex-col gap-4">                     
                <Tabs 
                  selectedKey={selectedCategory} 
                  onSelectionChange={(key) => {
                    handleCategoryChange(key as string)
                  }}
                  variant="underlined"
                  classNames={{
                    tabList: "gap-4 md:gap-6 border-b border-gray-200 dark:border-gray-700",
                    cursor: "w-full bg-gradient-to-r from-blue-600 to-purple-600",
                    tab: "text-sm font-medium",
                  }}
                >
                  <Tab key="all" title="All Posts" />
                  {categories.map((category) => (
                    <Tab 
                      key={category.id} 
                      title={`${category.name} (${category.postCount})`}
                    />
                  ))}
                </Tabs>

                {tags.length > 0 && (
                  <motion.div 
                    className="flex gap-2 flex-wrap"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    {tags.map((tag) => (
                      <motion.button
                        key={tag.id}
                        onClick={() => setSelectedTag(selectedTag == tag.id ? undefined : tag.id)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          selectedTag === tag.id
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/30'
                            : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-sm'
                        }`}
                      >
                        {tag.name} ({tag.postCount})
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </div>
            </CardBody>
          </Card>

          <PostList
            posts={posts}
            loading={loading}
            error={error}
            page={page}
            sortBy={sortBy}
            onPageChange={setPage}
            onSortChange={setSortBy}
          />
        </motion.div>
      </div>
    </div>
  );
};

export default HomePage;
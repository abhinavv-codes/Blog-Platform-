import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Skeleton,
} from '@nextui-org/react';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { apiService, Post, Category, Tag, PostStatus } from '../services/apiService';
import PostForm from '../components/PostForm';

const EditPostPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [categoriesResponse, tagsResponse] = await Promise.all([
          apiService.getCategories(),
          apiService.getTags()
        ]);

        setCategories(categoriesResponse);
        setTags(tagsResponse);

        if (id) {
          const postResponse = await apiService.getPost(id);
          setPost(postResponse);
        }

        setError(null);
      } catch (err) {
        setError('Failed to load necessary data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleSubmit = async (postData: {
    title: string;
    content: string;
    categoryIds: string[];
    tagIds: string[];
    status: PostStatus;
  }) => {
    try {
      setIsSubmitting(true);
      setError(null);

      if (id) {
        await apiService.updatePost(id, {
          ...postData,
          id
        });
      } else {
        await apiService.createPost(postData);
      }

      navigate('/');
    } catch (err) {
      setError('Failed to save the post. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (id) {
      navigate(`/posts/${id}`);
    } else {
      navigate('/');
    }
  };

  if (loading || categories.length === 0 || tags.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card className="shadow-sm border border-gray-200 dark:border-gray-700 rounded-2xl">
            <CardBody className="p-6 md:p-8">
              <div className="space-y-4">
                <Skeleton className="h-10 rounded-lg w-1/4" />
                <Skeleton className="h-8 rounded-lg w-1/3" />
                <div className="space-y-3 mt-8">
                  <Skeleton className="h-12 rounded-lg w-full" />
                  <Skeleton className="h-96 rounded-lg w-full" />
                  <Skeleton className="h-10 rounded-lg w-full" />
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <Card className="shadow-sm hover:shadow-md transition-shadow border border-gray-200 dark:border-gray-700 rounded-2xl">
            <CardHeader className="flex justify-between items-center p-6 md:p-8 pb-0">
              <div className="flex items-center gap-4">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    isIconOnly
                    variant="light"
                    onClick={handleCancel}
                    className="rounded-lg"
                  >
                    <ArrowLeft size={20} />
                  </Button>
                </motion.div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                    {id ? 'Edit Post' : 'Create New Post'}
                  </h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {id ? 'Update your article and publish' : 'Share your thoughts with the world'}
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardBody className="p-6 md:p-8">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-4 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3"
                >
                  <AlertCircle size={20} />
                  <div>
                    <p className="font-semibold">Error saving post</p>
                    <p className="text-sm">{error}</p>
                  </div>
                </motion.div>
              )}

              <PostForm
                initialPost={post}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                categories={categories}
                availableTags={tags}
                isSubmitting={isSubmitting}
              />
            </CardBody>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default EditPostPage;
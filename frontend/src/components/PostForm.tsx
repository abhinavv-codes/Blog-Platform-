import React, { useEffect, useState, useRef } from 'react';
import {
  Button,
  Card,
  CardBody,
  Input,
  Chip,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem
} from '@nextui-org/react';
import { motion } from 'framer-motion';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Heading from '@tiptap/extension-heading';
import BulletList from '@tiptap/extension-bullet-list';
import OrderedList from '@tiptap/extension-ordered-list';
import ListItem from '@tiptap/extension-list-item';
import CharacterCount from '@tiptap/extension-character-count';
import { 
  Bold, 
  Italic, 
  Undo, 
  Redo,
  List,
  ListOrdered,
  ChevronDown,
  X,
  AlertCircle
} from 'lucide-react';
import { Post, Category, Tag, PostStatus } from '../services/apiService';

interface PostFormProps {
  initialPost?: Post | null;
  onSubmit: (postData: {
    title: string;
    content: string;
    categoryIds: string[];
    tagIds: string[];
    status: PostStatus;
  }) => Promise<void>;
  onCancel: () => void;
  categories: Category[];
  availableTags: Tag[];
  isSubmitting?: boolean;
}

const PostForm: React.FC<PostFormProps> = ({
  initialPost,
  onSubmit,
  onCancel,
  categories,
  availableTags,
  isSubmitting = false,
}) => {
  const [title, setTitle] = useState(initialPost?.title || '');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>(initialPost?.categories || []);
  const [selectedTags, setSelectedTags] = useState<Tag[]>(initialPost?.tags || []);
  const [status, setStatus] = useState<PostStatus>(
    initialPost?.status || PostStatus.DRAFT
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [tagDropdownOpen, setTagDropdownOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        bulletList: false,
        orderedList: false,
      }),
      Heading.configure({
        levels: [1, 2, 3],
      }),
      BulletList.configure({
        keepMarks: true,
        keepAttributes: false,
      }),
      OrderedList.configure({
        keepMarks: true,
        keepAttributes: false,
      }),
      ListItem,
      CharacterCount.configure({
        limit: 50000,
      }),
    ],
    content: initialPost?.content || '',
    editorProps: {
      attributes: {
        class: 'prose max-w-none focus:outline-none min-h-[400px] px-4 py-2 border rounded-lg',
      },
    },
  });

  useEffect(() => {
    if (initialPost && editor) {
      setTitle(initialPost.title);
      editor.commands.setContent(initialPost.content);
      setSelectedCategories(initialPost.categories);
      setSelectedTags(initialPost.tags);
      setStatus(initialPost.status || PostStatus.DRAFT);
    }
  }, [initialPost, editor]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }
    const charCount = editor?.storage.characterCount?.characters() || 0;
    if (charCount < 10) {
      newErrors.content = 'Content must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log('Form submission attempted:');
    console.log('- Title:', title, 'Length:', title.length);
    console.log('- Content length:', editor?.storage.characterCount?.characters() || 0);
    console.log('- Categories:', selectedCategories.length);
    console.log('- Tags:', selectedTags.length);

    if (!validateForm()) {
      window.alert('Please fill in all required fields:\n- Title (minimum 3 characters)\n- Content (minimum 10 characters)');
      return;
    }

    console.log('Validation passed, submitting post...');

    try {
      await onSubmit({
        title: title.trim(),
        content: editor?.getHTML() || '',
        categoryIds: selectedCategories.map(cat => cat.id),
        tagIds: selectedTags.map(tag => tag.id),
        status,
      });
    } catch (error) {
      // Error already handled by parent component
      console.error('Form submission error:', error);
    }
  };

  const handleCategoryAdd = (category: Category) => {
    console.log('Adding category:', category);
    if (category && !selectedCategories.find(sc => sc.id === category.id)) {
      setSelectedCategories([...selectedCategories, category]);
      console.log('Category added, total:', selectedCategories.length + 1);
    }
  };

  const handleCategoryRemove = (categoryToRemove: Category) => {
    console.log('Removing category:', categoryToRemove);
    setSelectedCategories(selectedCategories.filter(cat => cat.id !== categoryToRemove.id));
  };

  const handleTagAdd = (tag: Tag) => {
    console.log('Adding tag:', tag);
    if (tag && !selectedTags.find(st => st.id === tag.id) && selectedTags.length < 10) {
      setSelectedTags([...selectedTags, tag]);
      console.log('Tag added, total:', selectedTags.length + 1);
    }
  };

  const handleTagRemove = (tagToRemove: Tag) => {
    console.log('Removing tag:', tagToRemove);
    setSelectedTags(selectedTags.filter(tag => tag.id !== tagToRemove.id));
  };

  const handleHeadingSelect = (level: number) => {
    editor?.chain().focus().toggleHeading({ level }).run();
  };

  return (
    <motion.form 
      onSubmit={handleSubmit} 
      className="space-y-0"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="shadow-sm hover:shadow-md transition-shadow border border-gray-200 dark:border-gray-700 rounded-2xl">
        <CardBody className="space-y-6 p-6 md:p-8">
          <div className="space-y-2">
            <Input
              label="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              isInvalid={!!errors.title}
              errorMessage={errors.title}
              isRequired
              classNames={{
                input: "text-base",
                label: "text-sm font-semibold"
              }}
              placeholder="Enter post title..."
              description={`${title.length} / 200 characters (minimum 3 required)`}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              Content <span className="text-red-500">*</span>
            </label>
            <div className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
              <div className="bg-gray-50 dark:bg-gray-900 p-2 border-b border-gray-200 dark:border-gray-700 flex gap-1 flex-wrap items-center">
                <Dropdown>
                  <DropdownTrigger>
                    <Button
                      size="sm"
                      variant="flat"
                      endContent={<ChevronDown size={14} />}
                      className="text-xs"
                    >
                      Heading
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu
                    onAction={(key) => handleHeadingSelect(Number(key))}
                    aria-label="Heading levels"
                  >
                    <DropdownItem key="1" className={editor?.isActive('heading', { level: 1 }) ? 'bg-primary/20' : ''}>
                      Heading 1
                    </DropdownItem>
                    <DropdownItem key="2" className={editor?.isActive('heading', { level: 2 }) ? 'bg-primary/20' : ''}>
                      Heading 2
                    </DropdownItem>
                    <DropdownItem key="3" className={editor?.isActive('heading', { level: 3 }) ? 'bg-primary/20' : ''}>
                      Heading 3
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>

                <Button
                  size="sm"
                  isIconOnly
                  variant="flat"
                  onClick={() => editor?.chain().focus().toggleBold().run()}
                  className={editor?.isActive('bold') ? 'bg-primary/20 text-primary' : 'hover:bg-gray-200 dark:hover:bg-gray-800'}
                  title="Bold (Ctrl+B)"
                >
                  <Bold size={16} />
                </Button>
                <Button
                  size="sm"
                  isIconOnly
                  variant="flat"
                  onClick={() => editor?.chain().focus().toggleItalic().run()}
                  className={editor?.isActive('italic') ? 'bg-primary/20 text-primary' : 'hover:bg-gray-200 dark:hover:bg-gray-800'}
                  title="Italic (Ctrl+I)"
                >
                  <Italic size={16} />
                </Button>

                <div className="h-6 w-px bg-gray-300 dark:bg-gray-700 mx-1" />

                <Button
                  size="sm"
                  isIconOnly
                  variant="flat"
                  onClick={() => editor?.chain().focus().toggleBulletList().run()}
                  className={editor?.isActive('bulletList') ? 'bg-primary/20 text-primary' : 'hover:bg-gray-200 dark:hover:bg-gray-800'}
                  title="Bullet List"
                >
                  <List size={16} />
                </Button>
                <Button
                  size="sm"
                  isIconOnly
                  variant="flat"
                  onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                  className={editor?.isActive('orderedList') ? 'bg-primary/20 text-primary' : 'hover:bg-gray-200 dark:hover:bg-gray-800'}
                  title="Ordered List"
                >
                  <ListOrdered size={16} />
                </Button>

                <div className="h-6 w-px bg-gray-300 dark:bg-gray-700 mx-1" />

                <Button
                  size="sm"
                  isIconOnly
                  variant="flat"
                  onClick={() => editor?.chain().focus().undo().run()}
                  isDisabled={!editor?.can().undo()}
                  className="hover:bg-gray-200 dark:hover:bg-gray-800 disabled:opacity-50"
                  title="Undo (Ctrl+Z)"
                >
                  <Undo size={16} />
                </Button>
                <Button
                  size="sm"
                  isIconOnly
                  variant="flat"
                  onClick={() => editor?.chain().focus().redo().run()}
                  isDisabled={!editor?.can().redo()}
                  className="hover:bg-gray-200 dark:hover:bg-gray-800 disabled:opacity-50"
                  title="Redo (Ctrl+Y)"
                >
                  <Redo size={16} />
                </Button>
              </div>
              <EditorContent 
                editor={editor} 
                className="prose dark:prose-invert max-w-none focus:outline-none min-h-[400px] px-4 py-3 text-gray-900 dark:text-gray-100"
              />
            </div>
            {errors.content && (
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-sm">
                <AlertCircle size={16} />
                {errors.content}
              </div>
            )}
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {editor?.storage.characterCount?.characters() || 0} / 50,000 characters (minimum 10 required)
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                Categories <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              {errors.category && (
                <div className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                  <AlertCircle size={14} />
                  {errors.category}
                </div>
              )}
            </div>
            {categories.length === 0 ? (
              <div className="text-sm text-gray-500 p-3 bg-gray-100 dark:bg-gray-900 rounded-xl">
                Loading categories...
              </div>
            ) : (
              <div className="space-y-2">
                <Dropdown 
                  isOpen={categoryDropdownOpen}
                  onOpenChange={setCategoryDropdownOpen}
                  className="dark"
                >
                  <DropdownTrigger>
                    <Button
                      variant="flat"
                      className="w-full justify-start h-11 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      endContent={<ChevronDown size={16} className="text-gray-500" />}
                    >
                      <span className="text-sm">
                        {selectedCategories.length === 0
                          ? 'Select categories...'
                          : `${selectedCategories.length} category${selectedCategories.length !== 1 ? 'ies' : ''} selected`}
                      </span>
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu
                    aria-label="Select categories"
                    className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    onAction={(key) => {
                      const category = categories.find(cat => cat.id === key);
                      if (category && !selectedCategories.find(sc => sc.id === category.id)) {
                        setSelectedCategories([...selectedCategories, category]);
                        console.log('Category selected:', category.name, 'Total:', selectedCategories.length + 1);
                      }
                    }}
                  >
                    {categories
                      .filter(cat => !selectedCategories.find(sc => sc.id === cat.id))
                      .map((cat) => (
                        <DropdownItem 
                          key={cat.id} 
                          textValue={cat.name}
                          className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          {cat.name}
                        </DropdownItem>
                      ))}
                  </DropdownMenu>
                </Dropdown>
                
                <motion.div 
                  className="flex flex-wrap gap-2"
                  layout
                >
                  {selectedCategories.map((category, idx) => (
                    <motion.div
                      key={category.id}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Chip
                        onClose={() => {
                          setSelectedCategories(selectedCategories.filter(cat => cat.id !== category.id));
                          console.log('Category removed:', category.name);
                        }}
                        variant="flat"
                        color="primary"
                        endContent={<X size={14} />}
                        className="rounded-full"
                      >
                        <span className="text-xs font-medium">{category.name}</span>
                      </Chip>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              Tags (optional)
            </label>
            {availableTags.length === 0 ? (
              <div className="text-sm text-gray-500 p-3 bg-gray-100 dark:bg-gray-900 rounded-xl">
                No tags available
              </div>
            ) : (
              <div className="space-y-2">
                <Dropdown 
                  isOpen={tagDropdownOpen}
                  onOpenChange={setTagDropdownOpen}
                  className="dark"
                >
                  <DropdownTrigger>
                    <Button
                      variant="flat"
                      className="w-full justify-start h-11 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      endContent={<ChevronDown size={16} className="text-gray-500" />}
                    >
                      <span className="text-sm">
                        {selectedTags.length === 0
                          ? 'Select tags...'
                          : `${selectedTags.length} tag${selectedTags.length !== 1 ? 's' : ''} selected`}
                      </span>
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu
                    aria-label="Select tags"
                    className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    onAction={(key) => {
                      const tag = availableTags.find(t => t.id === key);
                      if (tag && selectedTags.length < 10) {
                        handleTagAdd(tag);
                      }
                    }}
                  >
                    {availableTags
                      .filter(tag => !selectedTags.find(st => st.id === tag.id))
                      .map((tag) => (
                        <DropdownItem 
                          key={tag.id} 
                          textValue={tag.name}
                          className="text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          {tag.name}
                        </DropdownItem>
                      ))}
                  </DropdownMenu>
                </Dropdown>
                
                <motion.div 
                  className="flex flex-wrap gap-2"
                  layout
                >
                  {selectedTags.map((tag) => (
                    <motion.div
                      key={tag.id}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Chip
                        onClose={() => handleTagRemove(tag)}
                        variant="flat"
                        color="secondary"
                        endContent={<X size={14} />}
                        className="rounded-full"
                      >
                        <span className="text-xs font-medium">{tag.name}</span>
                      </Chip>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            )}
            {selectedTags.length > 0 && (
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {selectedTags.length} / 10 tags selected
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as PostStatus)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            >
              <option value={PostStatus.DRAFT}>Draft (Not published)</option>
              <option value={PostStatus.PUBLISHED}>Published (Visible to all)</option>
            </select>
          </div>

          <motion.div 
            className="flex justify-end gap-3 pt-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Button
              color="default"
              variant="light"
              onClick={onCancel}
              disabled={isSubmitting}
              className="rounded-lg"
            >
              Cancel
            </Button>
            <Button
              color="primary"
              type="submit"
              isLoading={isSubmitting}
              disabled={isSubmitting || !title.trim() || (editor?.storage.characterCount?.characters() || 0) < 10}
              className="rounded-lg font-semibold px-6"
            >
              {initialPost ? 'Update' : 'Create'} Post
            </Button>
          </motion.div>
        </CardBody>
      </Card>
    </motion.form>
  );
};

export default PostForm;
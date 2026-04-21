import { type ReactElement } from 'react';
import { Layout } from '@/components/layout';
import Link from 'next/link';

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  date: string;
}

const SAMPLE_POSTS: BlogPost[] = [
  {
    id: '1',
    title: 'Getting Started with Entrepreneurship',
    excerpt:
      'Learn how to start your journey as an entrepreneur and build your first successful project.',
    date: '2024-03-20',
  },
  {
    id: '2',
    title: 'Building in Public: My Journey',
    excerpt:
      'Why I choose to build in public and how it has helped me grow my projects.',
    date: '2024-03-15',
  },
];

const Blog = () => {
  return (
    <div className="flex w-full flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h1 className="text-4xl font-bold">Blog</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Thoughts on entrepreneurship, building products, and
          life
        </p>
      </div>

      <div className="flex flex-col gap-8">
        {SAMPLE_POSTS.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.id}`}
            className="group flex flex-col gap-2"
          >
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString(
                  'en-US',
                  {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  }
                )}
              </time>
            </div>
            <h2 className="text-xl font-semibold group-hover:text-blue-600 dark:group-hover:text-blue-400">
              {post.title}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {post.excerpt}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
};

Blog.getLayout = function (page: ReactElement) {
  return <Layout>{page}</Layout>;
};

export default Blog;

import { type FC, useCallback, useMemo, useState } from 'react';
import { create } from 'middleware-axios';
import { useToasts } from './hooks/use-toasts.ts';
import type { PostsResponse } from './server/index.ts';
import styles from './app.module.css';

interface QueryState<T> {
  data: T | null;
  status: 'initial' | 'pending' | 'success' | 'failure';
  error: unknown;
}

export const App: FC = () => {
  const { items, toast } = useToasts();

  const [posts, setPosts] = useState<QueryState<PostsResponse>>({
    data: null,
    status: 'initial',
    error: null,
  });

  const client = useMemo(() => {
    return create().use(async (config, next) => {
      toast('Request started');

      const startTime = Date.now();
      const response = await next(config);

      toast(`Request duration: ${Date.now() - startTime}ms`);

      return response;
    });
  }, [toast]);

  const loadPosts = useCallback(() => {
    if (posts.status === 'pending') {
      return;
    }

    setPosts(prev => ({ ...prev, status: 'pending' }));

    client
      .get('/api/posts?delay=1000')
      .then(res => {
        setPosts({ data: res.data, status: 'success', error: null });
      })
      .catch(error => {
        setPosts(prev => ({ ...prev, error }));
      });
  }, [client, posts]);

  return (
    <div className={styles.root}>
      <h1>middleware-axios example</h1>

      <button onClick={loadPosts} disabled={posts.status === 'pending'}>
        Load posts
      </button>

      <div className={styles.posts}>
        {posts.data?.items.map(post => (
          <div key={post.id} className={styles.post}>
            <h3>{post.title}</h3>
            <div className={styles.excerpt}>{post.body}</div>
          </div>
        ))}
      </div>

      <div className={styles.toasts}>
        {items.map(item => (
          <div key={item.id} className={styles.toast}>
            {item.message}
          </div>
        ))}
      </div>
    </div>
  );
};

import { wait } from '@krutoo/utils';
import express from 'express';
import { type Post, posts } from './data.ts';

export interface PostsResponse {
  items: Post[];
  limit: number;
  skip: number;
  total: number;
}

const app = express();

app.use(express.json());

app.use(async (req, res, next) => {
  if (req.query.delay) {
    await wait(parseInt(`${req.query.delay}`) || 0);
  }

  next();
});

// API endpoints
app.get('/posts', async (req, res) => {
  const limit = parseInt(`${req.query.limit ?? '25'}`) || 0;
  const skip = parseInt(`${req.query.skip ?? '0'}`) || 0;

  res.contentType('application/json').send(
    JSON.stringify({
      items: posts.slice(skip, skip + limit),
      limit,
      skip,
      total: posts.length,
    }),
  );
});

app.listen(3200, () => {
  // eslint-disable-next-line no-console
  console.log('Server started on http://localhost:3200');
});

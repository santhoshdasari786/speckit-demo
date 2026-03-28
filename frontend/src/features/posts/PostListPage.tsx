import { useEffect, useState } from 'react';
import { Card, CardActionArea, CardContent, Chip, Container, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { listPosts } from '../../services/postsApi';
import type { PostSummary } from './types';
import { PostsEmptyState, PostsErrorState, PostsLoadingState } from './components/PostStates';

const PostListPage = (): JSX.Element => {
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const loadPosts = async (): Promise<void> => {
      try {
        setIsLoading(true);
        const response = await listPosts();
        setPosts(response.items);
        setErrorMessage(null);
      } catch {
        setErrorMessage('Unable to load posts right now. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    void loadPosts();
  }, []);

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        Blog
      </Typography>

      {isLoading && <PostsLoadingState />}
      {!isLoading && errorMessage && <PostsErrorState message={errorMessage} />}
      {!isLoading && !errorMessage && posts.length === 0 && <PostsEmptyState />}

      {!isLoading && !errorMessage && posts.length > 0 && (
        <Stack spacing={2}>
          {posts.map((post) => (
            <Card key={post.slug} variant="outlined">
              <CardActionArea component={RouterLink} to={`/posts/${post.slug}`}>
                <CardContent>
                  <Typography variant="h5" component="h2" gutterBottom>
                    {post.title}
                  </Typography>
                  {post.excerpt && (
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {post.excerpt}
                    </Typography>
                  )}
                  <Stack direction="row" spacing={1}>
                    {post.tags.map((tag) => (
                      <Chip key={tag} label={tag} size="small" />
                    ))}
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Stack>
      )}
    </Container>
  );
};

export default PostListPage;

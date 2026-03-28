import { useEffect, useState } from 'react';
import { Alert, Box, Chip, Container, Stack, Typography } from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { getPostBySlug } from '../../services/postsApi';
import { updatePostState } from '../../services/publicationApi';
import type { PostDetail } from './types';
import { PostsLoadingState } from './components/PostStates';
import { PublicationStateControl } from '../publication/PublicationStateControl';

const PostDetailPage = (): JSX.Element => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isManager, setIsManager] = useState(false);

  useEffect(() => {
    // Check if manager token is available (manager mode)
    const token = typeof window !== 'undefined' ? localStorage.getItem('MANAGER_BEARER_TOKEN') : null;
    setIsManager(!!token);
  }, []);

  useEffect(() => {
    if (!slug) {
      setErrorMessage('Post not found.');
      setIsLoading(false);
      return;
    }

    const loadPost = async (): Promise<void> => {
      try {
        setIsLoading(true);
        const detail = await getPostBySlug(slug);
        setPost(detail);
        setErrorMessage(null);
      } catch {
        setErrorMessage('Unable to load this post right now.');
      } finally {
        setIsLoading(false);
      }
    };

    void loadPost();
  }, [slug]);

  const handleStateChange = async (newState: 'draft' | 'unpublished' | 'published') => {
    if (!slug) return;
    try {
      await updatePostState(slug, { state: newState });
      // Refresh post to show updated state
      const updated = await getPostBySlug(slug);
      setPost(updated);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update post state');
      throw err;
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography component={RouterLink} to="/" sx={{ textDecoration: 'none', mb: 2, display: 'inline-block' }}>
        ← Back to posts
      </Typography>

      {isLoading && <PostsLoadingState />}

      {!isLoading && errorMessage && (
        <Alert severity="error" role="alert">
          {errorMessage}
        </Alert>
      )}

      {!isLoading && post && (
        <article>
          <Typography variant="h3" component="h1" gutterBottom>
            {post.title}
          </Typography>

          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            {post.tags.map((tag) => (
              <Chip key={tag} label={tag} size="small" />
            ))}
          </Stack>

          <Box
            sx={{ typography: 'body1' }}
            dangerouslySetInnerHTML={{
              __html: post.contentHtml,
            }}
          />

          {/* Manager-only publication state control */}
          {isManager && (
            <Box sx={{ mt: 4, pt: 4, borderTop: '1px solid #e0e0e0' }}>
              <Typography variant="h6" gutterBottom>
                Manager Controls
              </Typography>
              <PublicationStateControl
                post={post}
                onStateChange={handleStateChange}
                onSuccess={() => setErrorMessage(null)}
                onError={(err) => setErrorMessage(err.message)}
              />
            </Box>
          )}
        </article>
      )}
    </Container>
  );
};

export default PostDetailPage;

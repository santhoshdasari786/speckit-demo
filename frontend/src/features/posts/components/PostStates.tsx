import React from 'react';
import { Alert, Box, CircularProgress, Typography, Button } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

export const PostsLoadingState = (): JSX.Element => {
  return (
    <Box display="flex" justifyContent="center" py={6}>
      <CircularProgress aria-label="Loading posts" />
    </Box>
  );
};

export interface PostsEmptyStateProps {
  reason?: 'EMPTY_REPOSITORY' | 'NO_MATCHING_POSTS';
  isManager?: boolean;
}

export const PostsEmptyState = ({
  reason,
  isManager = false,
}: PostsEmptyStateProps): JSX.Element => {
  const getEmptyStateContent = () => {
    switch (reason) {
      case 'EMPTY_REPOSITORY':
        if (isManager) {
          return {
            heading: 'No posts yet',
            message:
              'Start by uploading or creating content in your GitHub repository. Posts will appear here once you sync.',
          };
        }
        return {
          heading: 'No published posts',
          message: 'Check back later for new content.',
        };

      case 'NO_MATCHING_POSTS':
        return {
          heading: 'No matching posts',
          message:
            'Try adjusting your filters or search terms to find what you are looking for.',
        };

      default:
        if (isManager) {
          return {
            heading: 'No posts found',
            message: 'Start by uploading content to your repository.',
          };
        }
        return {
          heading: 'No published posts found',
          message: 'Check back later for new content.',
        };
    }
  };

  const content = getEmptyStateContent();

  return (
    <Box component="main" py={6} textAlign="center">
      <Typography variant="h6" component="h2" gutterBottom>
        {content.heading}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {content.message}
      </Typography>
    </Box>
  );
};

export interface PostsErrorStateProps {
  message: string;
  onRetry?: () => void;
  details?: string;
}

export const PostsErrorState = ({
  message,
  onRetry,
  details,
}: PostsErrorStateProps): JSX.Element => {
  return (
    <Box sx={{ maxWidth: '600px', width: '100%', margin: '0 auto' }}>
      <Alert severity="error" role="alert">
        <Typography variant="h6" component="div" sx={{ marginBottom: 1 }}>
          {message}
        </Typography>
        {details && (
          <Typography variant="caption" component="div" sx={{ marginBottom: 1 }}>
            <code>{details}</code>
          </Typography>
        )}
        <Box sx={{ marginTop: 1 }}>
          <Typography variant="body2">
            Please try again or contact support if the problem persists.
          </Typography>
          {onRetry && (
            <Button
              variant="contained"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={onRetry}
              sx={{ marginTop: 1 }}
            >
              Retry
            </Button>
          )}
        </Box>
      </Alert>
    </Box>
  );
};

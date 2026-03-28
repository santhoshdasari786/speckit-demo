import React, { useState } from 'react';
import { Button, CircularProgress, Alert, Box } from '@mui/material';
import { triggerSync } from '../../services/publicationApi';
import RefreshIcon from '@mui/icons-material/Refresh';

interface SyncNowActionProps {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
  fullWidth?: boolean;
}

export const SyncNowAction: React.FC<SyncNowActionProps> = ({
  onSuccess,
  onError,
  fullWidth = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSync = async () => {
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const result = await triggerSync();
      setMessage(`Sync completed at ${new Date(result.syncedAt).toLocaleTimeString()}`);
      onSuccess?.();

      // Clear success message after 3 seconds
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Sync failed';
      setError(errorMsg);
      onError?.(err instanceof Error ? err : new Error(errorMsg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Button
        variant="outlined"
        startIcon={loading ? <CircularProgress size={20} /> : <RefreshIcon />}
        onClick={handleSync}
        disabled={loading}
        fullWidth={fullWidth}
      >
        {loading ? 'Syncing...' : 'Sync Now'}
      </Button>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {message && (
        <Alert severity="success" sx={{ mt: 2 }}>
          {message}
        </Alert>
      )}
    </Box>
  );
};

import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  CircularProgress,
  Alert,
  Box,
  TextField,
  SelectChangeEvent,
} from '@mui/material';
import { PostDetail } from '../posts/types';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { updatePostState } from '../../services/publicationApi';

interface PublicationStateControlProps {
  post: PostDetail;
  onStateChange: (newState: 'draft' | 'unpublished' | 'published') => Promise<void>;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export const PublicationStateControl: React.FC<PublicationStateControlProps> = ({
  post,
  onStateChange,
  onSuccess,
  onError,
}) => {
  const [selectedState, setSelectedState] = useState<'draft' | 'unpublished' | 'published' | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const validStates = ['draft', 'unpublished', 'published'] as const;
  const availableStates = validStates.filter((state) => state !== post.state);

  const handleStateSelect = (event: SelectChangeEvent<'draft' | 'unpublished' | 'published'>) => {
    const value = event.target.value;
    if (value === 'draft' || value === 'unpublished' || value === 'published') {
      setSelectedState(value);
    }
    setError(null);
  };

  const handleConfirmClick = () => {
    if (selectedState && selectedState !== post.state) {
      setShowConfirm(true);
    }
  };

  const handleConfirmState = async () => {
    if (!selectedState) return;

    setLoading(true);
    setError(null);

    try {
      await onStateChange(selectedState);
      setShowConfirm(false);
      setSelectedState(null);
      setReason('');
      onSuccess?.();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update post state';
      setError(errorMsg);
      onError?.(err instanceof Error ? err : new Error(errorMsg));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowConfirm(false);
    setSelectedState(null);
    setReason('');
    setError(null);
  };

  return (
    <>
      <Box sx={{ p: 2, border: '1px solid #e0e0e0', borderRadius: 1, mb: 2 }}>
        <FormControl fullWidth>
          <InputLabel id="state-select-label">Publication State</InputLabel>
          <Select
            labelId="state-select-label"
            id="state-select"
            value={selectedState || post.state}
            onChange={handleStateSelect}
            label="Publication State"
            disabled={loading}
          >
            {/* Current state shown as disabled option */}
            <MenuItem value={post.state} disabled>
              {post.state} (current)
            </MenuItem>

            {/* Available transition targets */}
            {availableStates.map((state) => (
              <MenuItem key={state} value={state}>
                {state}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          multiline
          rows={2}
          label="Reason for change (optional)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          disabled={!selectedState || loading}
          sx={{ mt: 2 }}
          placeholder="Why are you making this change?"
        />

        <DialogActions sx={{ justifyContent: 'flex-start', mt: 2, p: 0 }}>
          <Button
            variant="contained"
            onClick={handleConfirmClick}
            disabled={!selectedState || selectedState === post.state || loading}
          >
            {loading ? <CircularProgress size={20} /> : 'Update State'}
          </Button>
        </DialogActions>
      </Box>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirm} onClose={handleCancel}>
        <DialogTitle>Confirm State Change</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to change the post state from <strong>{post.state}</strong> to{' '}
            <strong>{selectedState}</strong>?
          </DialogContentText>
          {reason && (
            <DialogContentText sx={{ mt: 2 }}>
              Reason: <em>{reason}</em>
            </DialogContentText>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleConfirmState} variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={20} /> : 'Confirm'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

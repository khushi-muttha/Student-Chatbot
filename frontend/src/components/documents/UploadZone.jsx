import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Box, Typography, Paper } from '@mui/material';
import { CloudUpload as UploadIcon } from '@mui/icons-material';
import { ALLOWED_FILE_TYPES, MAX_FILE_SIZE } from '../../utils/constants';

export default function UploadZone({ onUpload, disabled }) {
  const onDrop = useCallback(
    (acceptedFiles) => {
      acceptedFiles.forEach((file) => onUpload?.(file));
    },
    [onUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ALLOWED_FILE_TYPES,
    maxSize: MAX_FILE_SIZE,
    disabled,
  });

  return (
    <Paper
      {...getRootProps()}
      sx={{
        p: 4,
        textAlign: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        border: '2px dashed',
        borderColor: isDragActive ? 'primary.main' : 'rgba(108, 99, 255, 0.2)',
        bgcolor: isDragActive ? 'rgba(108, 99, 255, 0.08)' : 'transparent',
        transition: 'all 0.2s ease',
        '&:hover': {
          borderColor: 'primary.main',
          bgcolor: 'rgba(108, 99, 255, 0.05)',
        },
      }}
    >
      <input {...getInputProps()} />
      <UploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
      <Typography variant="h6" gutterBottom>
        {isDragActive ? 'Drop files here' : 'Drag & drop documents here'}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Supports PDF, DOCX, PPTX, TXT (max 50MB)
      </Typography>
    </Paper>
  );
}

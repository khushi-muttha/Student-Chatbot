import { useEffect, useCallback } from 'react';
import { Box, Grid, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import UploadZone from '../components/documents/UploadZone';
import DocumentCard from '../components/documents/DocumentCard';
import EmptyState from '../components/common/EmptyState';
import { Description as DocsIcon } from '@mui/icons-material';
import useDocumentStore from '../store/documentStore';
import { uploadDocument, getDocumentStatus } from '../services/documentApi';

export default function DocumentsPage() {
  const { documents, fetchDocuments, addDocument, updateDocument, removeDocument } =
    useDocumentStore();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const pollStatus = useCallback(
    async (docId) => {
      const poll = async () => {
        try {
          const status = await getDocumentStatus(docId);
          updateDocument(docId, status);
          if (['uploading', 'queued', 'processing'].includes(status.status)) {
            setTimeout(poll, 2000);
          } else if (status.status === 'ready') {
            enqueueSnackbar('Document processed successfully!', { variant: 'success' });
          } else if (status.status === 'error') {
            enqueueSnackbar(`Processing failed: ${status.error_message}`, { variant: 'error' });
          }
        } catch {
          // stop polling on error
        }
      };
      poll();
    },
    [updateDocument, enqueueSnackbar]
  );

  const handleUpload = useCallback(
    async (file) => {
      try {
        const doc = await uploadDocument(file);
        addDocument({
          ...doc,
          page_count: null,
          chunk_count: 0,
          error_message: null,
          created_at: new Date().toISOString(),
        });
        enqueueSnackbar(`Uploading ${file.name}...`, { variant: 'info' });
        pollStatus(doc.id);
      } catch (err) {
        enqueueSnackbar(err.message, { variant: 'error' });
      }
    },
    [addDocument, enqueueSnackbar, pollStatus]
  );

  const handleDelete = useCallback(
    async (docId) => {
      try {
        await removeDocument(docId);
        enqueueSnackbar('Document deleted', { variant: 'success' });
      } catch (err) {
        enqueueSnackbar(err.message, { variant: 'error' });
      }
    },
    [removeDocument, enqueueSnackbar]
  );

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Documents
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Upload study materials to build your knowledge base. The AI will answer questions using only these documents.
      </Typography>

      <UploadZone onUpload={handleUpload} />

      <Box sx={{ mt: 4 }}>
        <Typography variant="subtitle1" gutterBottom>
          Uploaded Documents ({documents.length})
        </Typography>

        {documents.length === 0 ? (
          <EmptyState
            icon={<DocsIcon sx={{ fontSize: 64 }} />}
            title="No documents yet"
            description="Upload your first document to get started"
          />
        ) : (
          <Grid container spacing={2}>
            {documents.map((doc) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={doc.id}>
                <DocumentCard document={doc} onDelete={handleDelete} />
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </Box>
  );
}

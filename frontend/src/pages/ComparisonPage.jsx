import { useState, useEffect } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import ComparisonSetup from '../components/comparison/ComparisonSetup';
import ComparisonResult from '../components/comparison/ComparisonResult';
import useDocumentStore from '../store/documentStore';
import { compareDocuments } from '../services/comparisonApi';

export default function ComparisonPage() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { fetchDocuments } = useDocumentStore();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleCompare = async (question, documentIds) => {
    setLoading(true);
    setResult(null);
    try {
      const data = await compareDocuments(question, documentIds);
      setResult(data);
    } catch (err) {
      enqueueSnackbar(err.message, { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <ComparisonSetup onCompare={handleCompare} loading={loading} />

      {loading && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 4 }}>
          <CircularProgress size={24} />
          <Typography color="text.secondary">
            Comparing documents... This may take a moment.
          </Typography>
        </Box>
      )}

      <ComparisonResult result={result} />
    </Box>
  );
}

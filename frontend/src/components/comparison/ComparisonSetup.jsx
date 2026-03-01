import { useState } from 'react';
import { Box, TextField, Button, Typography } from '@mui/material';
import { CompareArrows as CompareIcon } from '@mui/icons-material';
import DocumentSelector from '../documents/DocumentSelector';

export default function ComparisonSetup({ onCompare, loading }) {
  const [question, setQuestion] = useState('');
  const [selectedDocIds, setSelectedDocIds] = useState([]);

  const handleSubmit = () => {
    if (question.trim() && selectedDocIds.length >= 2) {
      onCompare(question.trim(), selectedDocIds);
    }
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Compare Documents
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Select 2-4 documents and ask a question to compare how each document answers it.
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 600 }}>
        <DocumentSelector
          selectedIds={selectedDocIds}
          onChange={setSelectedDocIds}
          multiple={true}
          label="Select documents to compare (2-4)"
        />

        <TextField
          fullWidth
          label="Your question"
          placeholder="e.g., What is machine learning?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          multiline
          rows={2}
          sx={{
            '& .MuiOutlinedInput-root': {
              '& fieldset': { borderColor: 'rgba(108, 99, 255, 0.2)' },
            },
          }}
        />

        <Button
          variant="contained"
          startIcon={<CompareIcon />}
          onClick={handleSubmit}
          disabled={!question.trim() || selectedDocIds.length < 2 || selectedDocIds.length > 4 || loading}
          sx={{ alignSelf: 'flex-start' }}
        >
          {loading ? 'Comparing...' : 'Compare'}
        </Button>
      </Box>
    </Box>
  );
}

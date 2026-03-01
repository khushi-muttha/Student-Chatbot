import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Stack,
  CircularProgress,
  Slider,
  TextField,
} from '@mui/material';
import {
  AccountTree as MindMapIcon,
  Download as ExportIcon,
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { toPng } from 'html-to-image';
import MindMapCanvas from '../components/mindmap/MindMapCanvas';
import DocumentSelector from '../components/documents/DocumentSelector';
import useDocumentStore from '../store/documentStore';
import { generateMindMap, generateQueryMindMap } from '../services/mindmapApi';

export default function MindMapPage() {
  const [mindmapData, setMindmapData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [maxTopics, setMaxTopics] = useState(8);
  const [query, setQuery] = useState('');
  const { fetchDocuments } = useDocumentStore();
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleGenerate = async () => {
    if (selectedDocIds.length === 0) return;
    setLoading(true);
    try {
      let data;
      if (query.trim()) {
        data = await generateQueryMindMap(query.trim(), selectedDocIds);
      } else {
        data = await generateMindMap(selectedDocIds[0], 3, maxTopics);
      }
      setMindmapData(data);
    } catch (err) {
      enqueueSnackbar(err.message, { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleExport = useCallback(() => {
    const element = document.querySelector('.react-flow');
    if (element) {
      toPng(element, { backgroundColor: '#0F0F1A' })
        .then((dataUrl) => {
          const link = document.createElement('a');
          link.download = 'mindmap.png';
          link.href = dataUrl;
          link.click();
        })
        .catch(() => {
          enqueueSnackbar('Failed to export mind map as PNG', { variant: 'error' });
        });
    }
  }, [enqueueSnackbar]);

  return (
    <Box sx={{ height: 'calc(100vh - 112px)', display: 'flex', gap: 2 }}>
      {/* Sidebar controls */}
      <Paper
        sx={{
          width: 300,
          p: 2,
          flexShrink: 0,
          overflow: 'auto',
          border: '1px solid rgba(108, 99, 255, 0.1)',
        }}
      >
        <Typography variant="h6" gutterBottom>
          Mind Map Generator
        </Typography>

        <Stack spacing={2}>
          <DocumentSelector
            selectedIds={selectedDocIds}
            onChange={setSelectedDocIds}
            multiple={false}
            label="Select a document"
          />

          <TextField
            fullWidth
            size="small"
            label="Focus question (optional)"
            placeholder="e.g., What are the key concepts?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: 'rgba(108, 99, 255, 0.2)' },
              },
            }}
          />

          <Box>
            <Typography variant="caption" color="text.secondary">
              Max Topics: {maxTopics}
            </Typography>
            <Slider
              value={maxTopics}
              onChange={(_, v) => setMaxTopics(v)}
              min={3}
              max={15}
              size="small"
            />
          </Box>

          <Button
            variant="contained"
            startIcon={loading ? <CircularProgress size={16} /> : <MindMapIcon />}
            onClick={handleGenerate}
            disabled={selectedDocIds.length === 0 || loading}
            fullWidth
          >
            {loading ? 'Generating...' : 'Generate Mind Map'}
          </Button>

          {mindmapData && (
            <Button
              variant="outlined"
              startIcon={<ExportIcon />}
              onClick={handleExport}
              fullWidth
            >
              Export as PNG
            </Button>
          )}
        </Stack>
      </Paper>

      {/* Canvas */}
      <Paper
        sx={{
          flex: 1,
          border: '1px solid rgba(108, 99, 255, 0.1)',
          overflow: 'hidden',
        }}
      >
        {mindmapData ? (
          <MindMapCanvas data={mindmapData} />
        ) : (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
            }}
          >
            <Typography color="text.secondary">
              Select a document and click Generate to create a mind map
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
}

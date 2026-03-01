import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  Stack,
  Card,
  CardContent,
  CardActionArea,
} from '@mui/material';
import {
  Chat as ChatIcon,
  Description as DocsIcon,
  CompareArrows as CompareIcon,
  AccountTree as MindMapIcon,
  CloudUpload as UploadIcon,
  TrendingUp as StatsIcon,
} from '@mui/icons-material';
import useDocumentStore from '../store/documentStore';
import useChatStore from '../store/chatStore';

const features = [
  {
    icon: <ChatIcon sx={{ fontSize: 40 }} />,
    title: 'Ask Questions',
    description: 'Chat with your documents using AI-powered RAG',
    path: '/chat',
    color: '#6C63FF',
  },
  {
    icon: <UploadIcon sx={{ fontSize: 40 }} />,
    title: 'Upload Documents',
    description: 'Upload PDF, DOCX, PPTX, and TXT files',
    path: '/documents',
    color: '#FF6584',
  },
  {
    icon: <CompareIcon sx={{ fontSize: 40 }} />,
    title: 'Compare Documents',
    description: 'Compare answers across multiple documents',
    path: '/compare',
    color: '#00BCD4',
  },
  {
    icon: <MindMapIcon sx={{ fontSize: 40 }} />,
    title: 'Mind Maps',
    description: 'Visualize document topics as interactive mind maps',
    path: '/mindmap',
    color: '#9C27B0',
  },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { documents, fetchDocuments } = useDocumentStore();
  const { sessions, fetchSessions } = useChatStore();

  useEffect(() => {
    fetchDocuments();
    fetchSessions();
  }, [fetchDocuments, fetchSessions]);

  const readyDocs = documents.filter((d) => d.status === 'ready');

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ color: 'primary.main' }}>
          Welcome to StudyBot AI
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Upload your study materials and ask questions. AI answers with confidence scoring, source attribution, and anti-hallucination safeguards.
        </Typography>
      </Box>

      {/* Stats */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2, textAlign: 'center', border: '1px solid rgba(108, 99, 255, 0.15)' }}>
            <DocsIcon sx={{ fontSize: 32, color: 'primary.main', mb: 0.5 }} />
            <Typography variant="h4">{readyDocs.length}</Typography>
            <Typography variant="caption" color="text.secondary">
              Documents Ready
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2, textAlign: 'center', border: '1px solid rgba(108, 99, 255, 0.15)' }}>
            <ChatIcon sx={{ fontSize: 32, color: 'secondary.main', mb: 0.5 }} />
            <Typography variant="h4">{sessions.length}</Typography>
            <Typography variant="caption" color="text.secondary">
              Chat Sessions
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper sx={{ p: 2, textAlign: 'center', border: '1px solid rgba(108, 99, 255, 0.15)' }}>
            <StatsIcon sx={{ fontSize: 32, color: 'success.main', mb: 0.5 }} />
            <Typography variant="h4">
              {readyDocs.reduce((sum, d) => sum + d.chunk_count, 0)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Total Chunks Indexed
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Feature Cards */}
      <Typography variant="h5" gutterBottom>
        Get Started
      </Typography>
      <Grid container spacing={2}>
        {features.map((feature) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={feature.path}>
            <Card
              sx={{
                height: '100%',
                border: `1px solid ${feature.color}22`,
                '&:hover': { border: `1px solid ${feature.color}66` },
              }}
            >
              <CardActionArea
                onClick={() => navigate(feature.path)}
                sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
              >
                <Box sx={{ color: feature.color, mb: 1 }}>{feature.icon}</Box>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  {feature.description}
                </Typography>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

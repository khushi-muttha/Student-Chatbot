import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Box,
  LinearProgress,
  Stack,
} from '@mui/material';
import { ExpandMore as ExpandMoreIcon } from '@mui/icons-material';
import { CONFIDENCE_COLORS } from '../../utils/constants';

function ScoreBar({ label, score, description }) {
  const percentage = Math.round((score ?? 0) * 100);
  const color =
    score >= 0.8
      ? CONFIDENCE_COLORS.high
      : score >= 0.55
      ? CONFIDENCE_COLORS.medium
      : CONFIDENCE_COLORS.low;

  return (
    <Box sx={{ mb: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="caption" sx={{ color, fontWeight: 600 }}>
          {percentage}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={percentage}
        sx={{
          height: 6,
          borderRadius: 3,
          bgcolor: 'rgba(255,255,255,0.05)',
          '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 3 },
        }}
      />
      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem', mt: 0.25 }}>
        {description}
      </Typography>
    </Box>
  );
}

export default function ConfidenceBreakdown({ confidence }) {
  if (!confidence) return null;

  return (
    <Accordion
      disableGutters
      elevation={0}
      sx={{
        bgcolor: 'rgba(108, 99, 255, 0.05)',
        border: '1px solid rgba(108, 99, 255, 0.1)',
        borderRadius: '8px !important',
        '&:before': { display: 'none' },
      }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ minHeight: 36 }}>
        <Typography variant="caption" color="text.secondary">
          Confidence Breakdown
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Stack spacing={0.5}>
          <ScoreBar
            label="Retrieval Relevance"
            score={confidence.retrieval_relevance}
            description="How relevant are the retrieved document chunks"
          />
          <ScoreBar
            label="Source Coverage"
            score={confidence.source_coverage}
            description="How much of the answer is grounded in sources"
          />
          <ScoreBar
            label="Answer Consistency"
            score={confidence.answer_consistency}
            description="How consistent the answer is across rephrasings"
          />
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}

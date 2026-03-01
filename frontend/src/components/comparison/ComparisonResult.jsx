import {
  Box,
  Grid,
  Paper,
  Typography,
  Chip,
  Divider,
  Stack,
} from '@mui/material';
import ReactMarkdown from 'react-markdown';
import ConfidenceBadge from '../chat/ConfidenceBadge';
import SourceCard from '../chat/SourceCard';

function ComparisonColumn({ answer }) {
  return (
    <Paper
      sx={{
        p: 2,
        height: '100%',
        border: '1px solid rgba(108, 99, 255, 0.15)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Typography variant="subtitle1" fontWeight={600} sx={{ flex: 1 }}>
          {answer.filename}
        </Typography>
        <ConfidenceBadge confidence={answer.confidence} size="small" />
      </Box>

      <Box sx={{ mb: 2, '& p': { m: 0, mb: 1 } }}>
        <ReactMarkdown>{answer.answer}</ReactMarkdown>
      </Box>

      {answer.key_points?.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
            Key Points
          </Typography>
          <Stack spacing={0.5}>
            {answer.key_points.map((point, i) => (
              <Typography key={i} variant="body2" sx={{ fontSize: '0.8rem', pl: 1, borderLeft: '2px solid', borderColor: 'primary.main' }}>
                {point}
              </Typography>
            ))}
          </Stack>
        </Box>
      )}

      {answer.sources?.length > 0 && (
        <Box>
          <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
            Sources
          </Typography>
          <Stack direction="row" spacing={1} sx={{ overflow: 'auto' }}>
            {answer.sources.slice(0, 3).map((s, i) => (
              <SourceCard key={i} source={s} index={i} />
            ))}
          </Stack>
        </Box>
      )}
    </Paper>
  );
}

export default function ComparisonResult({ result }) {
  if (!result) return null;

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="subtitle1" gutterBottom fontWeight={600}>
        Question: {result.question}
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {result.answers.map((answer, idx) => (
          <Grid size={{ xs: 12, md: 12 / Math.min(result.answers.length, 2) }} key={idx}>
            <ComparisonColumn answer={answer} />
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: 2, border: '1px solid rgba(108, 99, 255, 0.15)' }}>
        <Typography variant="subtitle2" gutterBottom>
          Synthesis
        </Typography>
        <Typography variant="body2" paragraph>
          {result.synthesis}
        </Typography>

        <Divider sx={{ my: 1.5 }} />

        {result.similarities?.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
              Similarities
            </Typography>
            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
              {result.similarities.map((s, i) => (
                <Chip key={i} label={s} size="small" color="success" variant="outlined" />
              ))}
            </Stack>
          </Box>
        )}

        {result.differences?.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
              Differences
            </Typography>
            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
              {result.differences.map((d, i) => (
                <Chip key={i} label={d} size="small" color="warning" variant="outlined" />
              ))}
            </Stack>
          </Box>
        )}

        {result.recommendation && (
          <Box>
            <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
              Recommendation
            </Typography>
            <Typography variant="body2">{result.recommendation}</Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
}

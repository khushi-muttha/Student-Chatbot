import { Box, Typography, CircularProgress, Tooltip } from '@mui/material';
import { CONFIDENCE_COLORS, CONFIDENCE_LABELS } from '../../utils/constants';

export default function ConfidenceBadge({ confidence, size = 'medium' }) {
  if (!confidence) return null;

  const percentage = Math.round((confidence.overall ?? 0) * 100);
  const color = CONFIDENCE_COLORS[confidence.verdict] || CONFIDENCE_COLORS.uncertain;
  const label = CONFIDENCE_LABELS[confidence.verdict] || 'Unknown';

  const circleSize = size === 'small' ? 36 : 48;
  const fontSize = size === 'small' ? '0.65rem' : '0.75rem';

  return (
    <Tooltip title={label} arrow>
      <Box sx={{ position: 'relative', display: 'inline-flex', cursor: 'pointer' }}>
        <CircularProgress
          variant="determinate"
          value={percentage}
          size={circleSize}
          thickness={4}
          sx={{ color }}
        />
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 700, fontSize, color }}>
            {percentage}%
          </Typography>
        </Box>
      </Box>
    </Tooltip>
  );
}

import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import {
  PictureAsPdf as PdfIcon,
  Description as DocIcon,
} from '@mui/icons-material';

export default function SourceCard({ source, index }) {
  const relevancePercent = Math.round((source.relevance_score ?? 0) * 100);
  const relevanceColor =
    relevancePercent >= 70 ? 'success' : relevancePercent >= 40 ? 'warning' : 'error';

  return (
    <Card
      sx={{
        minWidth: 250,
        maxWidth: 300,
        bgcolor: 'rgba(108, 99, 255, 0.05)',
        border: '1px solid rgba(108, 99, 255, 0.1)',
      }}
    >
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          {source.filename?.endsWith('.pdf') ? (
            <PdfIcon fontSize="small" color="error" />
          ) : (
            <DocIcon fontSize="small" color="primary" />
          )}
          <Typography variant="caption" fontWeight={600} noWrap sx={{ flex: 1 }}>
            {source.filename}
          </Typography>
          <Chip
            label={`${relevancePercent}%`}
            size="small"
            color={relevanceColor}
            variant="outlined"
            sx={{ height: 20, fontSize: '0.65rem' }}
          />
        </Box>

        {source.page_number && (
          <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
            Page {source.page_number}
            {source.section_header && ` - ${source.section_header}`}
          </Typography>
        )}

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            fontSize: '0.75rem',
            lineHeight: 1.4,
            display: '-webkit-box',
            WebkitLineClamp: 4,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {source.text}
        </Typography>
      </CardContent>
    </Card>
  );
}

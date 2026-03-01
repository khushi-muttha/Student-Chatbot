import { Box, Paper, Typography, Stack, Avatar } from '@mui/material';
import {
  Person as PersonIcon,
  SmartToy as BotIcon,
} from '@mui/icons-material';
import ReactMarkdown from 'react-markdown';
import ConfidenceBadge from './ConfidenceBadge';
import ConfidenceBreakdown from './ConfidenceBreakdown';
import SourceCard from './SourceCard';

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1.5,
        mb: 3,
        flexDirection: isUser ? 'row-reverse' : 'row',
      }}
    >
      <Avatar
        sx={{
          bgcolor: isUser ? 'secondary.main' : 'primary.main',
          width: 36,
          height: 36,
        }}
      >
        {isUser ? <PersonIcon fontSize="small" /> : <BotIcon fontSize="small" />}
      </Avatar>

      <Box sx={{ maxWidth: '75%', minWidth: 0 }}>
        <Paper
          sx={{
            p: 2,
            bgcolor: isUser
              ? 'rgba(255, 101, 132, 0.1)'
              : 'rgba(108, 99, 255, 0.08)',
            border: isUser
              ? '1px solid rgba(255, 101, 132, 0.2)'
              : '1px solid rgba(108, 99, 255, 0.15)',
          }}
        >
          {isUser ? (
            <Typography variant="body1">{message.content}</Typography>
          ) : (
            <Box
              sx={{
                '& p': { m: 0, mb: 1 },
                '& p:last-child': { mb: 0 },
                '& code': {
                  bgcolor: 'rgba(0,0,0,0.3)',
                  px: 0.5,
                  borderRadius: 0.5,
                  fontSize: '0.85em',
                },
                '& pre': {
                  bgcolor: 'rgba(0,0,0,0.3)',
                  p: 1.5,
                  borderRadius: 1,
                  overflow: 'auto',
                },
              }}
            >
              <ReactMarkdown>{message.content || ''}</ReactMarkdown>
            </Box>
          )}
        </Paper>

        {/* Confidence + Sources for assistant messages */}
        {!isUser && message.confidence && (
          <Box sx={{ mt: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <ConfidenceBadge confidence={message.confidence} />
              <Typography variant="caption" color="text.secondary">
                Confidence Score
              </Typography>
            </Box>
            <ConfidenceBreakdown confidence={message.confidence} />
          </Box>
        )}

        {!isUser && message.sources?.length > 0 && (
          <Box sx={{ mt: 1.5 }}>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
              Sources ({message.sources.length})
            </Typography>
            <Stack direction="row" spacing={1} sx={{ overflow: 'auto', pb: 1 }}>
              {message.sources.map((source, idx) => (
                <SourceCard key={idx} source={source} index={idx} />
              ))}
            </Stack>
          </Box>
        )}
      </Box>
    </Box>
  );
}

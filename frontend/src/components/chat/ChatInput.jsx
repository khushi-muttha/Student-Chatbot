import { useState, useCallback } from 'react';
import { Box, TextField, IconButton, Chip, Stack, Typography } from '@mui/material';
import {
  Send as SendIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon,
} from '@mui/icons-material';
import useVoiceInput from '../../hooks/useVoiceInput';

export default function ChatInput({ onSend, disabled, suggestions = [] }) {
  const [input, setInput] = useState('');

  const handleTranscript = useCallback(
    (text) => {
      setInput(text);
    },
    []
  );

  const { transcript, listening, isSupported, startListening, stopListening } =
    useVoiceInput({ onTranscript: handleTranscript });

  const handleSend = () => {
    const text = input.trim();
    if (text && !disabled) {
      onSend(text);
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box sx={{ p: 2, borderTop: '1px solid rgba(108, 99, 255, 0.1)' }}>
      {/* Suggestions */}
      {suggestions.length > 0 && (
        <Stack direction="row" spacing={1} sx={{ mb: 1.5, flexWrap: 'wrap', gap: 0.5 }}>
          {suggestions.map((suggestion, idx) => (
            <Chip
              key={idx}
              label={suggestion}
              size="small"
              variant="outlined"
              onClick={() => {
                setInput(suggestion);
              }}
              sx={{
                borderColor: 'rgba(108, 99, 255, 0.3)',
                '&:hover': { bgcolor: 'rgba(108, 99, 255, 0.1)' },
              }}
            />
          ))}
        </Stack>
      )}

      {/* Voice transcript preview */}
      {listening && transcript && (
        <Typography
          variant="body2"
          sx={{ mb: 1, color: 'text.secondary', fontStyle: 'italic' }}
        >
          {transcript}
        </Typography>
      )}

      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
        <TextField
          fullWidth
          multiline
          maxRows={4}
          placeholder={listening ? 'Listening...' : 'Ask a question about your documents...'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || listening}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 3,
              bgcolor: 'rgba(108, 99, 255, 0.05)',
              '& fieldset': { borderColor: 'rgba(108, 99, 255, 0.2)' },
              '&:hover fieldset': { borderColor: 'rgba(108, 99, 255, 0.3)' },
              '&.Mui-focused fieldset': { borderColor: 'primary.main' },
            },
          }}
        />

        {isSupported && (
          <IconButton
            onClick={listening ? stopListening : startListening}
            sx={{
              bgcolor: listening ? 'error.main' : 'rgba(108, 99, 255, 0.1)',
              '&:hover': {
                bgcolor: listening ? 'error.dark' : 'rgba(108, 99, 255, 0.2)',
              },
              animation: listening ? 'pulse 1.5s infinite' : 'none',
              '@keyframes pulse': {
                '0%': { boxShadow: '0 0 0 0 rgba(244, 67, 54, 0.4)' },
                '70%': { boxShadow: '0 0 0 10px rgba(244, 67, 54, 0)' },
                '100%': { boxShadow: '0 0 0 0 rgba(244, 67, 54, 0)' },
              },
            }}
          >
            {listening ? <MicOffIcon /> : <MicIcon />}
          </IconButton>
        )}

        <IconButton
          onClick={handleSend}
          disabled={!input.trim() || disabled}
          sx={{
            bgcolor: 'primary.main',
            color: 'white',
            '&:hover': { bgcolor: 'primary.dark' },
            '&.Mui-disabled': { bgcolor: 'rgba(108, 99, 255, 0.2)' },
          }}
        >
          <SendIcon />
        </IconButton>
      </Box>
    </Box>
  );
}

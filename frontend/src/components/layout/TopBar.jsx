import { AppBar, Toolbar, IconButton, Typography, Box, Chip } from '@mui/material';
import { Menu as MenuIcon, FiberManualRecord as DotIcon } from '@mui/icons-material';
import useUiStore from '../../store/uiStore';

export default function TopBar({ connected }) {
  const { toggleSidebar } = useUiStore();

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: 'background.paper',
        borderBottom: '1px solid rgba(108, 99, 255, 0.1)',
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar>
        <IconButton
          edge="start"
          onClick={toggleSidebar}
          sx={{ mr: 2, color: 'text.primary' }}
        >
          <MenuIcon />
        </IconButton>

        <Typography variant="h6" sx={{ flexGrow: 1, color: 'text.primary' }}>
          Student RAG Chatbot
        </Typography>

        <Chip
          icon={
            <DotIcon
              sx={{
                fontSize: 12,
                color: connected ? 'success.main' : 'error.main',
              }}
            />
          }
          label={connected ? 'Connected' : 'Disconnected'}
          size="small"
          variant="outlined"
          sx={{ borderColor: 'rgba(108, 99, 255, 0.2)' }}
        />
      </Toolbar>
    </AppBar>
  );
}

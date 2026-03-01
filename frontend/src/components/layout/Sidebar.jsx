import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Chat as ChatIcon,
  Description as DocsIcon,
  CompareArrows as CompareIcon,
  AccountTree as MindMapIcon,
  Dashboard as DashboardIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import useChatStore from '../../store/chatStore';
import { formatRelativeDate } from '../../utils/formatters';

const DRAWER_WIDTH = 280;

const navItems = [
  { path: '/', label: 'Dashboard', icon: <DashboardIcon /> },
  { path: '/chat', label: 'Chat', icon: <ChatIcon /> },
  { path: '/documents', label: 'Documents', icon: <DocsIcon /> },
  { path: '/compare', label: 'Compare', icon: <CompareIcon /> },
  { path: '/mindmap', label: 'Mind Map', icon: <MindMapIcon /> },
];

export default function Sidebar({ open }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { sessions, activeSessionId, createNewSession, setActiveSession, removeSession } =
    useChatStore();

  const handleNewSession = async () => {
    const session = await createNewSession();
    if (session) navigate(`/chat/${session.id}`);
  };

  const handleSessionClick = (sessionId) => {
    setActiveSession(sessionId);
    navigate(`/chat/${sessionId}`);
  };

  return (
    <Drawer
      variant="persistent"
      anchor="left"
      open={open}
      sx={{
        width: open ? DRAWER_WIDTH : 0,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          bgcolor: 'background.paper',
          borderRight: '1px solid rgba(108, 99, 255, 0.1)',
        },
      }}
    >
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <ChatIcon sx={{ color: 'primary.main', fontSize: 28 }} />
        <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700 }}>
          StudyBot AI
        </Typography>
      </Box>

      <Divider sx={{ borderColor: 'rgba(108, 99, 255, 0.1)' }} />

      <List sx={{ px: 1 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            selected={
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path)
            }
            onClick={() => navigate(item.path)}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              '&.Mui-selected': {
                bgcolor: 'rgba(108, 99, 255, 0.15)',
                '&:hover': { bgcolor: 'rgba(108, 99, 255, 0.2)' },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>

      <Divider sx={{ borderColor: 'rgba(108, 99, 255, 0.1)', my: 1 }} />

      <Box sx={{ px: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="caption" color="text.secondary">
          Chat Sessions
        </Typography>
        <Tooltip title="New Chat">
          <IconButton size="small" onClick={handleNewSession} color="primary">
            <AddIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <List sx={{ px: 1, flex: 1, overflow: 'auto' }}>
        {sessions.map((session) => (
          <ListItemButton
            key={session.id}
            selected={session.id === activeSessionId}
            onClick={() => handleSessionClick(session.id)}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              '&.Mui-selected': {
                bgcolor: 'rgba(108, 99, 255, 0.15)',
              },
            }}
          >
            <ListItemText
              primary={session.title || 'New Chat'}
              secondary={formatRelativeDate(session.updated_at)}
              primaryTypographyProps={{ noWrap: true, fontSize: 14 }}
              secondaryTypographyProps={{ fontSize: 11 }}
            />
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                removeSession(session.id);
              }}
              sx={{ opacity: 0.5, '&:hover': { opacity: 1 } }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </ListItemButton>
        ))}
      </List>
    </Drawer>
  );
}

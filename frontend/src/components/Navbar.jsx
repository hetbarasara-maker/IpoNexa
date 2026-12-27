import { useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import IpoNexaLogo from './IpoNexaLogo';

const navItems = [
  { label: 'Overview', path: '/' },
  { label: 'GMP Tracker', path: '/gmp-tracker' },
  { label: 'Subscription', path: '/subscription' },
  { label: 'Allotment', path: '/allotment' },
  { label: 'Listing Gains', path: '/listing-performance' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: 'rgba(7, 9, 7, 0.88)',
        backdropFilter: 'blur(14px)',
        borderBottom: '1px solid #1F261D',
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ gap: { xs: 1.5, md: 3 }, minHeight: 70 }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setMobileOpen(true)}
            sx={{
              display: { md: 'none' },
              border: '1px solid #232C20',
              borderRadius: 1.5,
            }}
          >
            <MenuIcon />
          </IconButton>

          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              textDecoration: 'none',
              mr: { md: 2 },
            }}
          >
            <IpoNexaLogo size={34} wordmarkSize={22} />
          </Box>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5, flexGrow: 1 }}>
            {navItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Button
                  key={item.path}
                  component={RouterLink}
                  to={item.path}
                  size="small"
                  sx={{
                    px: 1.8,
                    py: 0.8,
                    fontSize: 13.5,
                    borderRadius: 1.5,
                    color: active ? '#7EFF00' : '#8E9B89',
                    backgroundColor: active ? 'rgba(126, 255, 0, 0.08)' : 'transparent',
                    '&:hover': {
                      color: '#F4F7F2',
                      backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Box>

          <Stack direction="row" spacing={1.2} alignItems="center" sx={{ ml: 'auto' }}>
            <Box
              sx={{
                display: { xs: 'none', lg: 'inline-flex' },
                alignItems: 'center',
                gap: 1,
                px: 1.4,
                py: 0.6,
                borderRadius: 1.5,
                border: '1px solid #1F261D',
                backgroundColor: '#0E120D',
              }}
            >
              <span className="live-dot" />
              <Typography
                variant="caption"
                sx={{ color: '#7EFF00', fontWeight: 700, letterSpacing: '0.06em', fontSize: 10.5 }}
              >
                LIVE
              </Typography>
            </Box>

            {user ? (
              <>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<BookmarkBorderIcon />}
                  onClick={() => navigate('/watchlist')}
                >
                  Watchlist ({user.watchlist?.length || 0})
                </Button>
                <IconButton
                  size="small"
                  onClick={logout}
                  title="Logout"
                  sx={{ color: '#8E9B89', border: '1px solid #232C20', borderRadius: 1.5 }}
                >
                  <LogoutIcon fontSize="small" />
                </IconButton>
              </>
            ) : (
              <Button
                size="small"
                variant="contained"
                startIcon={<LoginIcon />}
                onClick={() => navigate('/auth')}
              >
                Sign In
              </Button>
            )}
          </Stack>
        </Toolbar>
      </Container>

      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{
          sx: {
            width: 268,
            backgroundColor: '#0A0D09',
            borderRight: '1px solid #1F261D',
          },
        }}
      >
        <Box sx={{ p: 2.5, borderBottom: '1px solid #1F261D' }}>
          <IpoNexaLogo size={32} wordmarkSize={20} />
          <Typography variant="caption" color="text.secondary" display="block" mt={0.8}>
            Indian IPO Intelligence Platform
          </Typography>
        </Box>
        <List sx={{ p: 1.5 }}>
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <ListItemButton
                key={item.path}
                selected={active}
                onClick={() => {
                  navigate(item.path);
                  setMobileOpen(false);
                }}
                sx={{
                  borderRadius: 1.5,
                  mb: 0.5,
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(126, 255, 0, 0.1)',
                    color: '#7EFF00',
                  },
                }}
              >
                <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600 }} />
              </ListItemButton>
            );
          })}
        </List>
      </Drawer>
    </AppBar>
  );
}

import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import IpoNexaLogo from '../components/IpoNexaLogo';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 460, mx: 'auto', mt: { xs: 2, md: 5 } }}>
      <Card sx={{ borderTop: '2px solid #7EFF00' }}>
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Box mb={2.5}>
            <IpoNexaLogo size={38} wordmarkSize={24} />
            <Typography variant="body2" color="text.secondary" mt={1}>
              {mode === 'login'
                ? 'Sign in to manage your personal IPO watchlist.'
                : 'Create your IpoNexa account to track IPOs and GMP alerts.'}
            </Typography>
          </Box>

          <Tabs value={mode} onChange={(_, v) => setMode(v)} sx={{ mb: 3 }}>
            <Tab label="Sign In" value="login" />
            <Tab label="Register" value="register" />
          </Tabs>

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2.2}>
              {mode === 'register' && (
                <TextField
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  fullWidth
                />
              )}
              <TextField
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                fullWidth
              />
              <TextField
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
              />

              {error && <Alert severity="error">{error}</Alert>}

              <Button type="submit" variant="contained" size="large" disabled={submitting}>
                {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </Button>
            </Stack>
          </Box>

          <Alert
            severity="info"
            sx={{
              mt: 3,
              backgroundColor: 'rgba(126, 255, 0, 0.06)',
              color: '#E2E8DF',
              border: '1px solid rgba(126, 255, 0, 0.2)',
              '& .MuiAlert-icon': { color: '#7EFF00' },
            }}
          >
            Demo login: <strong>demo@iponexa.in</strong> / <strong>password123</strong>
          </Alert>
        </CardContent>
      </Card>
    </Box>
  );
}

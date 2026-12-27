import { Box, Container, Divider, Link, Stack, Typography } from '@mui/material';
import { BrowserRouter, Link as RouterLink, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import IpoNexaLogo from './components/IpoNexaLogo';
import DashboardPage from './pages/DashboardPage';
import GmpTrackerPage from './pages/GmpTrackerPage';
import SubscriptionTrackerPage from './pages/SubscriptionTrackerPage';
import AllotmentPage from './pages/AllotmentPage';
import ListingPerformancePage from './pages/ListingPerformancePage';
import IpoDetailPage from './pages/IpoDetailPage';
import AuthPage from './pages/AuthPage';
import WatchlistPage from './pages/WatchlistPage';
import { AuthProvider } from './context/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          <Container maxWidth="xl" sx={{ py: { xs: 3, md: 4.5 }, flexGrow: 1 }}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/gmp-tracker" element={<GmpTrackerPage />} />
              <Route path="/subscription" element={<SubscriptionTrackerPage />} />
              <Route path="/allotment" element={<AllotmentPage />} />
              <Route path="/listing-performance" element={<ListingPerformancePage />} />
              <Route path="/ipo/:slug" element={<IpoDetailPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/watchlist" element={<WatchlistPage />} />
            </Routes>
          </Container>

          <Box component="footer" sx={{ borderTop: '1px solid #1F261D', backgroundColor: '#0A0D09', mt: 5 }}>
            <Container maxWidth="xl" sx={{ py: 3 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={2}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <IpoNexaLogo size={26} wordmarkSize={16} />
                  <Typography variant="caption" color="text.secondary">
                    © {new Date().getFullYear()} IpoNexa. Informational analytics for NSE, BSE & SME IPOs.
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={2.5} divider={<Divider orientation="vertical" flexItem />}>
                  <Link component={RouterLink} to="/" underline="hover" color="text.secondary" variant="caption">
                    Overview
                  </Link>
                  <Link component={RouterLink} to="/gmp-tracker" underline="hover" color="text.secondary" variant="caption">
                    GMP Tracker
                  </Link>
                  <Link component={RouterLink} to="/allotment" underline="hover" color="text.secondary" variant="caption">
                    Allotment
                  </Link>
                </Stack>
              </Stack>
            </Container>
          </Box>
        </Box>
      </BrowserRouter>
    </AuthProvider>
  );
}

import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CategoryChip, GainChip, StatusChip } from '../components/StatusChips';

export default function WatchlistPage() {
  const { user, toggleWatchlist } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <Card sx={{ maxWidth: 480, mx: 'auto', mt: 6, textAlign: 'center', borderTop: '2px solid #7EFF00' }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" mb={1}>
            Sign in to view your IpoNexa Watchlist
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2.5}>
            Bookmark Mainboard & SME IPOs to track GMP and subscription updates in one place.
          </Typography>
          <Button variant="contained" onClick={() => navigate('/auth')}>
            Sign In
          </Button>
        </CardContent>
      </Card>
    );
  }

  const watchlist = user.watchlist || [];

  return (
    <Box>
      <Box mb={3}>
        <Typography
          variant="caption"
          sx={{ color: '#7EFF00', fontWeight: 700, letterSpacing: '0.1em' }}
        >
          IPONEXA PERSONAL TRACKER
        </Typography>
        <Typography variant="h4" mt={0.5}>
          My IPO Watchlist
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          Bookmarked IPOs for quick GMP and subscription monitoring.
        </Typography>
      </Box>

      {watchlist.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Typography color="text.secondary" mb={2}>
              Your watchlist is empty. Bookmark any IPO from the dashboard.
            </Typography>
            <Button variant="contained" onClick={() => navigate('/')}>
              Explore IPOs
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {watchlist.map((ipo) => (
            <Grid item xs={12} md={6} lg={4} key={ipo._id}>
              <Card sx={{ '&:hover': { borderColor: '#7EFF00' } }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Stack direction="row" spacing={1} mb={1.5}>
                    <CategoryChip category={ipo.category} />
                    <StatusChip status={ipo.status} />
                  </Stack>
                  <Typography variant="h6" mb={0.5}>
                    {ipo.companyName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" className="tabular-nums" mb={2}>
                    Price: ₹{ipo.priceBand?.min}–₹{ipo.priceBand?.max} • GMP: ₹{ipo.gmp?.latest}
                  </Typography>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <GainChip value={ipo.gmp?.estimatedGainPercent} suffix="% GMP" />
                    <Stack direction="row" spacing={1}>
                      <Button size="small" onClick={() => toggleWatchlist(ipo._id)} color="error">
                        Remove
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => navigate(`/ipo/${ipo.slug}`)}
                      >
                        Details
                      </Button>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

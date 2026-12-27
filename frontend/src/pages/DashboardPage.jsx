import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Grid,
  IconButton,
  InputAdornment,
  LinearProgress,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import { useNavigate } from 'react-router-dom';
import { ipoApi } from '../services/api';
import { CategoryChip, GainChip, StatusChip } from '../components/StatusChips';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const [ipos, setIpos] = useState([]);
  const [summary, setSummary] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { user, toggleWatchlist, isInWatchlist } = useAuth();

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [iposRes, summaryRes] = await Promise.all([
        ipoApi.getAll({ status: statusFilter, category: categoryFilter, search }),
        ipoApi.getSummary(),
      ]);
      setIpos(iposRes.ipos || []);
      setSummary(summaryRes);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to connect to IpoNexa API. Ensure backend & MongoDB are running on port 5000.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter, categoryFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  const handleBookmark = async (e, ipoId) => {
    e.stopPropagation();
    if (!user) {
      navigate('/auth');
      return;
    }
    await toggleWatchlist(ipoId);
  };

  const topGmpIpo = useMemo(() => {
    const active = ipos.filter((i) => i.status !== 'Listed');
    const pool = active.length > 0 ? active : ipos;
    return [...pool].sort(
      (a, b) => (b.gmp?.estimatedGainPercent || 0) - (a.gmp?.estimatedGainPercent || 0)
    )[0];
  }, [ipos]);

  const stats = [
    {
      label: 'OPEN IPOS',
      value: summary?.counts?.open ?? '—',
      sub: `${summary?.counts?.mainboard ?? 0} Mainboard • ${summary?.counts?.sme ?? 0} SME`,
      accent: true,
    },
    {
      label: 'UPCOMING PIPELINE',
      value: summary?.counts?.upcoming ?? '—',
      sub: `${summary?.counts?.closed ?? 0} awaiting allotment`,
    },
    {
      label: 'AVG EXPECTED GMP',
      value: summary ? `+${summary.metrics.avgExpectedGain}%` : '—',
      sub: 'Active & upcoming issues',
      accent: true,
    },
    {
      label: 'AVG LISTING GAIN',
      value: summary
        ? `${summary.metrics.avgListingGain >= 0 ? '+' : ''}${summary.metrics.avgListingGain}%`
        : '—',
      sub: `${summary?.metrics?.positiveListingRate ?? 0}% listed in green`,
    },
  ];

  return (
    <Box>
      {/* Editorial Hero */}
      <Grid container spacing={3} alignItems="stretch" mb={3.5}>
        <Grid item xs={12} lg={8}>
          <Box sx={{ pr: { lg: 4 }, py: { xs: 1, md: 2 } }}>
            <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
              <span className="live-dot" />
              <Typography
                variant="caption"
                sx={{ color: '#7EFF00', fontWeight: 700, letterSpacing: '0.1em', fontSize: 11 }}
              >
                IPONEXA MARKET TERMINAL
              </Typography>
            </Stack>

            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: '2rem', sm: '2.55rem', md: '2.9rem' },
                lineHeight: 1.08,
                mb: 1.8,
              }}
            >
              Sharper IPO Intelligence.{' '}
              <Box component="span" sx={{ color: '#7EFF00' }}>
                Before Listing.
              </Box>
            </Typography>

            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ maxWidth: 590, mb: 3, lineHeight: 1.65 }}
            >
              Track live Grey Market Premium (GMP), QIB/NII/Retail subscription demand, allotment
              updates, and debut performance across NSE, BSE, and SME issues.
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowOutwardIcon fontSize="small" />}
                onClick={() => navigate('/gmp-tracker')}
              >
                Live GMP Tracker
              </Button>
              <Button variant="outlined" size="large" onClick={() => navigate('/allotment')}>
                Check Allotment
              </Button>
            </Stack>
          </Box>
        </Grid>

        <Grid item xs={12} lg={4}>
          {topGmpIpo && (
            <Card
              onClick={() => navigate(`/ipo/${topGmpIpo.slug}`)}
              sx={{
                height: '100%',
                p: 3,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderTop: '2px solid #7EFF00',
                backgroundColor: '#0E120D',
                '&:hover': {
                  borderColor: '#7EFF00',
                  backgroundColor: '#121810',
                },
              }}
            >
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography
                    variant="caption"
                    sx={{ color: '#7EFF00', fontWeight: 700, letterSpacing: '0.08em' }}
                  >
                    TOP GMP SIGNAL
                  </Typography>
                  <StatusChip status={topGmpIpo.status} />
                </Stack>
                <Typography variant="h5" fontWeight={700} mb={0.5}>
                  {topGmpIpo.companyName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {topGmpIpo.sector} • Issue ₹{topGmpIpo.priceBand?.max} • {topGmpIpo.category}
                </Typography>
              </Box>

              <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid #1F261D' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      LATEST GMP
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center" mt={0.4}>
                      <Typography variant="h4" className="tabular-nums" sx={{ color: '#7EFF00' }}>
                        ₹{topGmpIpo.gmp?.latest}
                      </Typography>
                      <GainChip value={topGmpIpo.gmp?.estimatedGainPercent} />
                    </Stack>
                  </Box>
                  <IconButton
                    size="small"
                    sx={{
                      border: '1px solid #293326',
                      color: '#7EFF00',
                      borderRadius: 1.5,
                    }}
                  >
                    <ArrowOutwardIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Box>
            </Card>
          )}
        </Grid>
      </Grid>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} action={<Button onClick={fetchData}>Retry</Button>}>
          {error}
        </Alert>
      )}

      {/* Unified Terminal Stat Strip */}
      <Card sx={{ mb: 3.5, overflow: 'hidden' }}>
        <Grid container>
          {stats.map((stat, idx) => (
            <Grid
              item
              xs={6}
              md={3}
              key={stat.label}
              sx={{
                p: { xs: 2.2, md: 2.8 },
                borderRight: {
                  xs: idx % 2 === 0 ? '1px solid #1F261D' : 'none',
                  md: idx < 3 ? '1px solid #1F261D' : 'none',
                },
                borderBottom: {
                  xs: idx < 2 ? '1px solid #1F261D' : 'none',
                  md: 'none',
                },
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: '#768471', fontWeight: 700, letterSpacing: '0.07em', fontSize: 10.5 }}
              >
                {stat.label}
              </Typography>
              <Typography
                variant="h4"
                className="tabular-nums"
                sx={{ mt: 0.7, mb: 0.4, color: stat.accent ? '#7EFF00' : '#F4F7F2' }}
              >
                {stat.value}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {stat.sub}
              </Typography>
            </Grid>
          ))}
        </Grid>
      </Card>

      {/* Market Board Table */}
      <Card>
        <Box
          sx={{
            px: 2.5,
            py: 1.8,
            borderBottom: '1px solid #1F261D',
            display: 'flex',
            flexDirection: { xs: 'column', lg: 'row' },
            gap: 2,
            alignItems: { xs: 'stretch', lg: 'center' },
            justifyContent: 'space-between',
          }}
        >
          <Tabs
            value={statusFilter}
            onChange={(_, val) => setStatusFilter(val)}
            variant="scrollable"
            scrollButtons="auto"
          >
            {['All', 'Open', 'Upcoming', 'Closed', 'Listed'].map((tab) => (
              <Tab key={tab} label={tab} value={tab} />
            ))}
          </Tabs>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center">
            <ToggleButtonGroup
              size="small"
              exclusive
              value={categoryFilter}
              onChange={(_, val) => val && setCategoryFilter(val)}
              sx={{
                backgroundColor: '#0A0D09',
                '& .MuiToggleButton-root': {
                  borderColor: '#232C20',
                  color: '#8E9B89',
                  px: 1.8,
                  textTransform: 'none',
                  fontWeight: 600,
                },
                '& .Mui-selected': {
                  backgroundColor: '#7EFF00 !important',
                  color: '#070907 !important',
                  fontWeight: 700,
                },
              }}
            >
              <ToggleButton value="All">All</ToggleButton>
              <ToggleButton value="Mainboard">Mainboard</ToggleButton>
              <ToggleButton value="SME">SME</ToggleButton>
            </ToggleButtonGroup>

            <Box component="form" onSubmit={handleSearchSubmit} sx={{ width: { xs: '100%', sm: 'auto' } }}>
              <TextField
                size="small"
                placeholder="Search company or sector..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" sx={{ color: '#768471' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: { xs: '100%', sm: 245 } }}
              />
            </Box>
          </Stack>
        </Box>

        {loading ? (
          <Box sx={{ py: 10, textAlign: 'center' }}>
            <CircularProgress sx={{ color: '#7EFF00' }} />
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Company</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Price Band</TableCell>
                  <TableCell>Issue Size</TableCell>
                  <TableCell>GMP / Est. Gain</TableCell>
                  <TableCell>Subscription</TableCell>
                  <TableCell>Dates</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {ipos.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 8, color: 'text.secondary' }}>
                      No IPOs match the selected filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  ipos.map((ipo) => {
                    const initials = ipo.companyName
                      .split(' ')
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join('')
                      .toUpperCase();
                    const subTotal = ipo.subscription?.total || 0;

                    return (
                      <TableRow
                        key={ipo._id}
                        hover
                        onClick={() => navigate(`/ipo/${ipo.slug}`)}
                        sx={{
                          cursor: 'pointer',
                          '&:hover': { backgroundColor: 'rgba(126, 255, 0, 0.04)' },
                        }}
                      >
                        <TableCell>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Box
                              sx={{
                                width: 36,
                                height: 36,
                                borderRadius: 1.5,
                                backgroundColor: '#161D14',
                                border: '1px solid #263123',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 12,
                                fontWeight: 700,
                                color: '#7EFF00',
                                fontFamily: "'Space Grotesk', sans-serif",
                              }}
                            >
                              {initials}
                            </Box>
                            <Box>
                              <Typography variant="subtitle2" fontWeight={700}>
                                {ipo.companyName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {ipo.sector} • {ipo.exchange?.join(', ')}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <CategoryChip category={ipo.category} />
                        </TableCell>
                        <TableCell>
                          <StatusChip status={ipo.status} />
                        </TableCell>
                        <TableCell className="tabular-nums">
                          <Typography variant="body2" fontWeight={600}>
                            ₹{ipo.priceBand.min}–₹{ipo.priceBand.max}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Lot {ipo.lotSize} (₹{ipo.minInvestment.toLocaleString('en-IN')})
                          </Typography>
                        </TableCell>
                        <TableCell className="tabular-nums">
                          ₹{ipo.issueSizeCr.toLocaleString('en-IN')} Cr
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1} alignItems="center" mb={0.3}>
                            <Typography variant="body2" fontWeight={700} className="tabular-nums">
                              {ipo.gmp.latest >= 0
                                ? `₹${ipo.gmp.latest}`
                                : `-₹${Math.abs(ipo.gmp.latest)}`}
                            </Typography>
                            <GainChip value={ipo.gmp.estimatedGainPercent} />
                          </Stack>
                          <Typography variant="caption" color="text.secondary">
                            Est. ₹{ipo.gmp.expectedListingPrice}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ minWidth: 140 }}>
                          <Stack direction="row" justifyContent="space-between" mb={0.5}>
                            <Typography variant="body2" fontWeight={700} className="tabular-nums">
                              {subTotal > 0 ? `${subTotal}x` : '—'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              R: {ipo.subscription.retail}x
                            </Typography>
                          </Stack>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(subTotal * 2, 100)}
                            sx={{
                              height: 4,
                              borderRadius: 99,
                              backgroundColor: '#1E261C',
                              '& .MuiLinearProgress-bar': {
                                backgroundColor: '#7EFF00',
                              },
                            }}
                          />
                        </TableCell>
                        <TableCell className="tabular-nums">
                          <Typography variant="body2" fontSize={12.5}>
                            {ipo.dates.openDate} → {ipo.dates.closeDate}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            List: {ipo.dates.listingDate}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            <IconButton
                              size="small"
                              onClick={(e) => handleBookmark(e, ipo._id)}
                              title={
                                isInWatchlist(ipo._id)
                                  ? 'Remove from Watchlist'
                                  : 'Add to Watchlist'
                              }
                            >
                              {isInWatchlist(ipo._id) ? (
                                <BookmarkIcon fontSize="small" sx={{ color: '#7EFF00' }} />
                              ) : (
                                <BookmarkBorderIcon fontSize="small" sx={{ color: '#8E9B89' }} />
                              )}
                            </IconButton>
                            <IconButton size="small" onClick={() => navigate(`/ipo/${ipo.slug}`)}>
                              <ArrowForwardIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
}

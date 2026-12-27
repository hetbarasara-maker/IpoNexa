import { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { ipoApi } from '../services/api';
import { CategoryChip, GainChip, StatusChip } from '../components/StatusChips';

export default function GmpTrackerPage() {
  const [ipos, setIpos] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    ipoApi
      .getAll({})
      .then((res) => {
        const list = res.ipos || [];
        setIpos(list);
        if (list.length > 0) setSelectedSlug(list[0].slug);
      })
      .finally(() => setLoading(false));
  }, []);

  const selectedIpo = ipos.find((i) => i.slug === selectedSlug);

  if (loading) {
    return (
      <Box sx={{ py: 10, textAlign: 'center' }}>
        <CircularProgress sx={{ color: '#7EFF00' }} />
      </Box>
    );
  }

  return (
    <Box>
      <Box mb={3}>
        <Typography
          variant="caption"
          sx={{ color: '#7EFF00', fontWeight: 700, letterSpacing: '0.1em' }}
        >
          IPONEXA GREY MARKET ANALYTICS
        </Typography>
        <Typography variant="h4" mt={0.5}>
          Live IPO GMP Tracker
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          Latest Grey Market Premium (GMP), Kostak rates, expected listing price, and historical trend.
        </Typography>
      </Box>

      <Grid container spacing={3} mb={3.5}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', sm: 'center' }}
                spacing={2}
                mb={2.5}
              >
                <Box>
                  <Typography variant="h6">GMP Trend History</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Day-by-day grey market premium movement (₹)
                  </Typography>
                </Box>
                <TextField
                  select
                  size="small"
                  label="Select IPO"
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  sx={{ minWidth: 270 }}
                >
                  {ipos.map((ipo) => (
                    <MenuItem key={ipo._id} value={ipo.slug}>
                      {ipo.companyName} ({ipo.category})
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>

              <Box sx={{ height: 310 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={selectedIpo?.gmp?.history || []}>
                    <defs>
                      <linearGradient id="nexaTrackerGmp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7EFF00" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#7EFF00" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1F261D" />
                    <XAxis dataKey="date" stroke="#768471" fontSize={12} />
                    <YAxis stroke="#768471" fontSize={12} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0E120D',
                        border: '1px solid #293326',
                        borderRadius: 8,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="gmp"
                      name="GMP (₹)"
                      stroke="#7EFF00"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#nexaTrackerGmp)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%', borderTop: '2px solid #7EFF00' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="caption" sx={{ color: '#7EFF00', fontWeight: 700, letterSpacing: '0.08em' }}>
                GMP SNAPSHOT
              </Typography>
              <Typography variant="h6" mb={2.5} mt={0.4}>
                {selectedIpo?.companyName || 'Select an IPO'}
              </Typography>
              {selectedIpo && (
                <Stack spacing={1.2}>
                  {[
                    ['Issue Price (Upper)', `₹${selectedIpo.priceBand.max}`],
                    ['Latest GMP', `₹${selectedIpo.gmp.latest}`, true],
                    ['Expected Listing', `₹${selectedIpo.gmp.expectedListingPrice}`],
                    ['Kostak Rate', selectedIpo.gmp.kostak ? `₹${selectedIpo.gmp.kostak}` : 'N/A'],
                    [
                      'Subject to Sauda',
                      selectedIpo.gmp.subjectToSauda
                        ? `₹${selectedIpo.gmp.subjectToSauda.toLocaleString('en-IN')}`
                        : 'N/A',
                    ],
                  ].map(([k, v, highlight]) => (
                    <Stack
                      key={k}
                      direction="row"
                      justifyContent="space-between"
                      sx={{
                        p: 1.3,
                        borderRadius: 1.5,
                        backgroundColor: '#0A0D09',
                        border: '1px solid #1F261D',
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        {k}
                      </Typography>
                      <Typography
                        fontWeight={700}
                        sx={{ color: highlight ? '#7EFF00' : '#F4F7F2' }}
                        className="tabular-nums"
                      >
                        {v}
                      </Typography>
                    </Stack>
                  ))}

                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pt: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Estimated Gain
                    </Typography>
                    <GainChip value={selectedIpo.gmp.estimatedGainPercent} />
                  </Stack>

                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" color="text.secondary">
                      Sentiment
                    </Typography>
                    <Chip
                      size="small"
                      label={selectedIpo.gmp.trend}
                      sx={{
                        backgroundColor:
                          selectedIpo.gmp.trend === 'Bullish'
                            ? 'rgba(126, 255, 0, 0.12)'
                            : selectedIpo.gmp.trend === 'Bearish'
                              ? 'rgba(255, 77, 77, 0.12)'
                              : 'rgba(250, 204, 21, 0.12)',
                        color:
                          selectedIpo.gmp.trend === 'Bullish'
                            ? '#7EFF00'
                            : selectedIpo.gmp.trend === 'Bearish'
                              ? '#FF4D4D'
                              : '#FACC15',
                      }}
                    />
                  </Stack>
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>IPO Name</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Issue Price</TableCell>
                <TableCell>Latest GMP</TableCell>
                <TableCell>Est. Listing</TableCell>
                <TableCell>Est. Gain %</TableCell>
                <TableCell>Updated</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ipos.map((ipo) => (
                <TableRow
                  key={ipo._id}
                  hover
                  onClick={() => navigate(`/ipo/${ipo.slug}`)}
                  sx={{ cursor: 'pointer', '&:hover': { backgroundColor: 'rgba(126, 255, 0, 0.04)' } }}
                >
                  <TableCell>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {ipo.companyName}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <CategoryChip category={ipo.category} />
                  </TableCell>
                  <TableCell>
                    <StatusChip status={ipo.status} />
                  </TableCell>
                  <TableCell className="tabular-nums">₹{ipo.priceBand.max}</TableCell>
                  <TableCell className="tabular-nums" sx={{ fontWeight: 700, color: '#7EFF00' }}>
                    {ipo.gmp.latest >= 0 ? `₹${ipo.gmp.latest}` : `-₹${Math.abs(ipo.gmp.latest)}`}
                  </TableCell>
                  <TableCell className="tabular-nums">₹{ipo.gmp.expectedListingPrice}</TableCell>
                  <TableCell>
                    <GainChip value={ipo.gmp.estimatedGainPercent} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {ipo.gmp.lastUpdated}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}

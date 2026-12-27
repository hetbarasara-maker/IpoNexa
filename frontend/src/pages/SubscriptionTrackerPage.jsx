import { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  LinearProgress,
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
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { ipoApi } from '../services/api';
import { CategoryChip, StatusChip } from '../components/StatusChips';

export default function SubscriptionTrackerPage() {
  const [ipos, setIpos] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    ipoApi
      .getAll({})
      .then((res) => {
        const list = (res.ipos || []).filter((i) => i.subscription?.total > 0);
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
          IPONEXA BIDDING DEMAND
        </Typography>
        <Typography variant="h4" mt={0.5}>
          IPO Subscription Tracker
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          Category-wise bidding demand across QIB, NII (HNI), Retail (RII), and Total Subscription.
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
                  <Typography variant="h6">Day-Wise Subscription Progression</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Cumulative subscription multiple (x) across bidding days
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
                      {ipo.companyName}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>

              <Box sx={{ height: 310 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={selectedIpo?.subscription?.dailyBreakdown || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1F261D" />
                    <XAxis dataKey="day" stroke="#768471" fontSize={12} />
                    <YAxis stroke="#768471" fontSize={12} tickFormatter={(v) => `${v}x`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0E120D',
                        border: '1px solid #293326',
                        borderRadius: 8,
                      }}
                    />
                    <Legend />
                    <Bar dataKey="qib" name="QIB" fill="#E2E8DF" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="nii" name="NII" fill="#FACC15" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="retail" name="Retail" fill="#7EFF00" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%', borderTop: '2px solid #7EFF00' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" mb={0.4}>
                {selectedIpo?.companyName}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" mb={3}>
                Updated: {selectedIpo?.subscription?.lastUpdated}
              </Typography>

              {selectedIpo && (
                <Stack spacing={2.5}>
                  {[
                    { label: 'QIB (Qualified Institutional)', val: selectedIpo.subscription.qib, color: '#E2E8DF' },
                    { label: 'NII (Non-Institutional / HNI)', val: selectedIpo.subscription.nii, color: '#FACC15' },
                    { label: 'Retail (Individual Investors)', val: selectedIpo.subscription.retail, color: '#7EFF00' },
                  ].map((item) => (
                    <Box key={item.label}>
                      <Stack direction="row" justifyContent="space-between" mb={0.8}>
                        <Typography variant="body2" color="text.secondary">
                          {item.label}
                        </Typography>
                        <Typography variant="body2" fontWeight={700} className="tabular-nums">
                          {item.val}x
                        </Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(item.val, 100)}
                        sx={{
                          height: 6,
                          borderRadius: 99,
                          backgroundColor: '#1E261C',
                          '& .MuiLinearProgress-bar': { backgroundColor: item.color },
                        }}
                      />
                    </Box>
                  ))}

                  <Box
                    sx={{
                      p: 2.2,
                      borderRadius: 1.5,
                      backgroundColor: 'rgba(126, 255, 0, 0.08)',
                      border: '1px solid rgba(126, 255, 0, 0.3)',
                    }}
                  >
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      TOTAL SUBSCRIPTION
                    </Typography>
                    <Typography variant="h4" sx={{ color: '#7EFF00' }} className="tabular-nums" mt={0.3}>
                      {selectedIpo.subscription.total}x
                    </Typography>
                  </Box>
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
                <TableCell>Company</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">QIB</TableCell>
                <TableCell align="right">NII</TableCell>
                <TableCell align="right">Retail</TableCell>
                <TableCell align="right">Total</TableCell>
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
                  <TableCell align="right" className="tabular-nums">
                    {ipo.subscription.qib}x
                  </TableCell>
                  <TableCell align="right" className="tabular-nums">
                    {ipo.subscription.nii}x
                  </TableCell>
                  <TableCell align="right" className="tabular-nums">
                    {ipo.subscription.retail}x
                  </TableCell>
                  <TableCell
                    align="right"
                    className="tabular-nums"
                    sx={{ fontWeight: 700, color: '#7EFF00' }}
                  >
                    {ipo.subscription.total}x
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

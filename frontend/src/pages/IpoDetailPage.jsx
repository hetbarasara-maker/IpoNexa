import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNavigate, useParams } from 'react-router-dom';
import { ipoApi } from '../services/api';
import { CategoryChip, GainChip, StatusChip } from '../components/StatusChips';
import CompanyLogo from '../components/CompanyLogo';

export default function IpoDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [ipo, setIpo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    ipoApi
      .getBySlug(slug)
      .then((res) => setIpo(res.ipo))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load IPO details'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <Box sx={{ py: 10, textAlign: 'center' }}>
        <CircularProgress sx={{ color: '#7EFF00' }} />
      </Box>
    );
  }

  if (error || !ipo) {
    return <Alert severity="error">{error || 'IPO not found'}</Alert>;
  }

  const dates = ipo.dates || {};
  const gmp = ipo.gmp || {};
  const subscription = ipo.subscription || {};
  const allotment = ipo.allotment || {};
  const priceBand = ipo.priceBand || {};

  const timeline = [
    { label: 'Issue Opens', date: dates.openDate },
    { label: 'Issue Closes', date: dates.closeDate },
    { label: 'Allotment', date: dates.allotmentDate },
    { label: 'Refunds / Credit', date: dates.refundDate || dates.creditDate },
    { label: 'Listing Date', date: dates.listingDate },
  ];

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2.5, color: '#8E9B89' }}>
        Back to Overview
      </Button>

      <Card sx={{ mb: 3, p: { xs: 2.5, md: 3.5 }, borderTop: '2px solid #7EFF00' }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
          spacing={2.5}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <CompanyLogo
              name={ipo.companyName}
              logoUrl={ipo.logoUrl}
              size={56}
              fontSize={20}
              borderRadius={2}
              variant="accent"
            />
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" mb={0.8}>
                <CategoryChip category={ipo.category} />
                <StatusChip status={ipo.status} />
                <GainChip value={gmp.estimatedGainPercent || 0} suffix="% Est. GMP" />
              </Stack>
              <Typography variant="h4">{ipo.companyName}</Typography>
              <Typography variant="body2" color="text.secondary" mt={0.3}>
                {ipo.sector} • {ipo.exchange?.join(' / ')} • Symbol: {ipo.symbol || 'TBA'}
              </Typography>
            </Box>
          </Stack>

          <Button
            variant="contained"
            size="large"
            endIcon={<OpenInNewIcon />}
            href={allotment.officialStatusUrl || 'https://www.ipoguru.in/'}
            target="_blank"
            rel="noreferrer"
          >
            Registrar Portal
          </Button>
        </Stack>
      </Card>

      <Card sx={{ mb: 3, overflow: 'hidden' }}>
        <Grid container>
          {[
            { label: 'PRICE BAND', value: `₹${priceBand.min || 0}–₹${priceBand.max || 0}`, sub: 'Per Equity Share' },
            {
              label: 'LOT SIZE / MIN INV.',
              value: `${ipo.lotSize || 0} Shares`,
              sub: `Min ₹${(ipo.minInvestment || 0).toLocaleString('en-IN')}`,
            },
            {
              label: 'ISSUE SIZE',
              value: `₹${(ipo.issueSizeCr || 0).toLocaleString('en-IN')} Cr`,
              sub: `Fresh ₹${ipo.freshIssueCr || 0} • OFS ₹${ipo.ofsCr || 0}`,
            },
            {
              label: 'LATEST GMP',
              value: `₹${gmp.latest || 0}`,
              sub: `Est. Listing ₹${gmp.expectedListingPrice || 0}`,
              accent: true,
            },
          ].map((item, idx) => (
            <Grid
              item
              xs={6}
              md={3}
              key={item.label}
              sx={{
                p: 2.5,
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
              <Typography variant="caption" sx={{ color: '#768471', fontWeight: 700, letterSpacing: '0.07em' }}>
                {item.label}
              </Typography>
              <Typography
                variant="h5"
                className="tabular-nums"
                sx={{ mt: 0.6, color: item.accent ? '#7EFF00' : '#F4F7F2' }}
              >
                {item.value}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {item.sub}
              </Typography>
            </Grid>
          ))}
        </Grid>
      </Card>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" mb={2}>
            IPO Schedule Timeline
          </Typography>
          <Grid container spacing={2}>
            {timeline.map((step, idx) => (
              <Grid item xs={6} sm={4} md={2.4} key={step.label}>
                <Box
                  sx={{
                    p: 1.8,
                    borderRadius: 1.5,
                    backgroundColor: '#0A0D09',
                    border: '1px solid #1F261D',
                  }}
                >
                  <Chip
                    size="small"
                    label={`0${idx + 1}`}
                    sx={{
                      height: 20,
                      fontSize: 10,
                      mb: 1,
                      backgroundColor: 'rgba(126, 255, 0, 0.12)',
                      color: '#7EFF00',
                    }}
                  />
                  <Typography variant="caption" color="text.secondary" display="block">
                    {step.label}
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={700} className="tabular-nums" mt={0.3}>
                    {step.date || 'TBA'}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" mb={0.4}>
                GMP Trend History (₹)
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                Updated: {gmp.lastUpdated || 'TBA'}
              </Typography>
              <Box sx={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {gmp.history && gmp.history.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={gmp.history}>
                      <defs>
                        <linearGradient id="nexaGmpGrad" x1="0" y1="0" x2="0" y2="1">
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
                        fill="url(#nexaGmpGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Latest GMP: ₹{gmp.latest || 0} (historical trend not provided by API yet)
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" mb={0.4}>
                Subscription Breakdown (x)
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                Total Demand: {subscription.total || 0}x
              </Typography>
              <Box sx={{ height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { name: 'QIB', value: subscription.qib || 0 },
                      { name: 'NII', value: subscription.nii || 0 },
                      { name: 'Retail', value: subscription.retail || 0 },
                      { name: 'Total', value: subscription.total || 0 },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1F261D" />
                    <XAxis dataKey="name" stroke="#768471" fontSize={12} />
                    <YAxis stroke="#768471" fontSize={12} tickFormatter={(v) => `${v}x`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0E120D',
                        border: '1px solid #293326',
                        borderRadius: 8,
                      }}
                    />
                    <Bar dataKey="value" name="Subscription (x)" fill="#7EFF00" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" mb={1.5}>
                Company Overview & Issue Objectives
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }} mb={2.5}>
                {ipo.overview}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" fontWeight={700} mb={1}>
                Key Objectives
              </Typography>
              <List dense>
                {ipo.objectives && ipo.objectives.length > 0 ? (
                  ipo.objectives.map((obj, idx) => (
                    <ListItem key={idx} disableGutters sx={{ gap: 1.2 }}>
                      <CheckCircleOutlineIcon sx={{ color: '#7EFF00', fontSize: 18 }} />
                      <ListItemText primary={obj} primaryTypographyProps={{ variant: 'body2' }} />
                    </ListItem>
                  ))
                ) : (
                  <ListItem disableGutters>
                    <ListItemText
                      primary="Detailed objectives are not available for this IPO from the API yet."
                      primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                    />
                  </ListItem>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" mb={2}>
                Financials & Registrar
              </Typography>
              <Stack spacing={1.2}>
                {[
                  ['Revenue', `₹${ipo.financials?.revenueCr || 0} Cr`],
                  ['Net Profit (PAT)', `₹${ipo.financials?.patCr || 0} Cr`],
                  ['ROE / P/E Ratio', `${ipo.financials?.roePercent || 0}% / ${ipo.financials?.peRatio || 0}x`],
                  ['Lead Managers', (ipo.leadManagers || []).join(', ') || 'TBA'],
                  ['Registrar', allotment.registrarName || 'Official Registrar'],
                ].map(([k, v]) => (
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    key={k}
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
                    <Typography variant="body2" fontWeight={600} className="tabular-nums" textAlign="right">
                      {v}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

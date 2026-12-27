import { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { ipoApi } from '../services/api';
import { CategoryChip, GainChip } from '../components/StatusChips';

export default function ListingPerformancePage() {
  const [ipos, setIpos] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    ipoApi
      .getAll({ status: 'Listed', category })
      .then((res) => setIpos(res.ipos || []))
      .finally(() => setLoading(false));
  }, [category]);

  const chartData = ipos.map((i) => ({
    name: i.symbol || i.companyName.split(' ')[0],
    listingGainPercent: i.listingPerformance?.listingGainPercent || 0,
    currentGainPercent: i.listingPerformance?.currentGainPercent || 0,
  }));

  const avgListing = ipos.length
    ? (
        ipos.reduce((s, i) => s + (i.listingPerformance?.listingGainPercent || 0), 0) / ipos.length
      ).toFixed(2)
    : '0.00';

  const positiveCount = ipos.filter(
    (i) => (i.listingPerformance?.listingGainPercent || 0) >= 0
  ).length;

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography
            variant="caption"
            sx={{ color: '#7EFF00', fontWeight: 700, letterSpacing: '0.1em' }}
          >
            IPONEXA DEBUT TRACK RECORD
          </Typography>
          <Typography variant="h4" mt={0.5}>
            IPO Listing Performance
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Compare issue price vs listing day debut price, listing gain/loss, and current CMP.
          </Typography>
        </Box>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={category}
          onChange={(_, v) => v && setCategory(v)}
          sx={{
            backgroundColor: '#0A0D09',
            '& .MuiToggleButton-root': {
              borderColor: '#232C20',
              color: '#8E9B89',
              px: 2,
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
      </Stack>

      <Card sx={{ mb: 3.5, overflow: 'hidden' }}>
        <Grid container>
          {[
            { label: 'TOTAL LISTED IPOS', value: ipos.length },
            {
              label: 'AVG LISTING GAIN',
              value: Number(avgListing) >= 0 ? `+${avgListing}%` : `${avgListing}%`,
              accent: true,
            },
            { label: 'POSITIVE DEBUTS', value: `${positiveCount} / ${ipos.length}` },
          ].map((stat, idx) => (
            <Grid
              item
              xs={12}
              sm={4}
              key={stat.label}
              sx={{
                p: 2.8,
                borderRight: { sm: idx < 2 ? '1px solid #1F261D' : 'none' },
                borderBottom: { xs: idx < 2 ? '1px solid #1F261D' : 'none', sm: 'none' },
              }}
            >
              <Typography variant="caption" sx={{ color: '#768471', fontWeight: 700, letterSpacing: '0.07em' }}>
                {stat.label}
              </Typography>
              <Typography
                variant="h4"
                className="tabular-nums"
                sx={{ mt: 0.6, color: stat.accent ? '#7EFF00' : '#F4F7F2' }}
              >
                {stat.value}
              </Typography>
            </Grid>
          ))}
        </Grid>
      </Card>

      <Card sx={{ mb: 3.5 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" mb={2}>
            Historical Listing Gain / Loss (%)
          </Typography>
          <Box sx={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F261D" />
                <XAxis dataKey="name" stroke="#768471" fontSize={12} />
                <YAxis stroke="#768471" fontSize={12} tickFormatter={(v) => `${v}%`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0E120D',
                    border: '1px solid #293326',
                    borderRadius: 8,
                  }}
                />
                <Bar dataKey="listingGainPercent" name="Listing Gain (%)" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.listingGainPercent >= 0 ? '#7EFF00' : '#FF4D4D'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>

      <Card>
        {loading ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <CircularProgress sx={{ color: '#7EFF00' }} />
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Company</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Listing Date</TableCell>
                  <TableCell align="right">Issue Price</TableCell>
                  <TableCell align="right">Listing Price</TableCell>
                  <TableCell align="right">Listing Gain</TableCell>
                  <TableCell align="right">Current CMP</TableCell>
                  <TableCell align="right">Total Gain</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {ipos.map((ipo) => {
                  const lp = ipo.listingPerformance || {};
                  return (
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
                        <Typography variant="caption" color="text.secondary">
                          {ipo.sector}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <CategoryChip category={ipo.category} />
                      </TableCell>
                      <TableCell className="tabular-nums">{ipo.dates.listingDate}</TableCell>
                      <TableCell align="right" className="tabular-nums">
                        ₹{lp.issuePrice}
                      </TableCell>
                      <TableCell align="right" className="tabular-nums" sx={{ fontWeight: 700 }}>
                        ₹{lp.listingPrice}
                      </TableCell>
                      <TableCell align="right">
                        <GainChip value={lp.listingGainPercent} />
                      </TableCell>
                      <TableCell align="right" className="tabular-nums">
                        ₹{lp.cmp}
                      </TableCell>
                      <TableCell align="right">
                        <GainChip value={lp.currentGainPercent} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
}

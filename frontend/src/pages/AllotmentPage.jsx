import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { ipoApi } from '../services/api';

export default function AllotmentPage() {
  const [ipos, setIpos] = useState([]);
  const [slug, setSlug] = useState('');
  const [searchBy, setSearchBy] = useState('PAN');
  const [identifier, setIdentifier] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    ipoApi.getAll({}).then((res) => {
      const list = res.ipos || [];
      setIpos(list);
      const closedOrListed = list.find((i) => i.status === 'Closed') || list[0];
      if (closedOrListed) setSlug(closedOrListed.slug);
    });
  }, []);

  const selectedIpo = ipos.find((i) => i.slug === slug);

  const handleCheck = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    if (!identifier.trim()) {
      setError(`Please enter your ${searchBy} number.`);
      return;
    }
    setChecking(true);
    try {
      const res = await ipoApi.checkAllotment({ slug, searchBy, identifier });
      setResult(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not check allotment status.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <Box>
      <Box mb={3}>
        <Typography
          variant="caption"
          sx={{ color: '#7EFF00', fontWeight: 700, letterSpacing: '0.1em' }}
        >
          IPONEXA REGISTRAR CHECK
        </Typography>
        <Typography variant="h4" mt={0.5}>
          IPO Allotment Status Checker
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          Check allotment status by PAN, Application Number, or DP Client ID and open official registrar portals.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card sx={{ borderTop: '2px solid #7EFF00' }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Typography variant="h6" mb={2.5}>
                Check Your Allotment
              </Typography>

              <Box component="form" onSubmit={handleCheck}>
                <Stack spacing={2.5}>
                  <TextField
                    select
                    label="Select IPO"
                    value={slug}
                    onChange={(e) => {
                      setSlug(e.target.value);
                      setResult(null);
                    }}
                    fullWidth
                  >
                    {ipos.map((ipo) => (
                      <MenuItem key={ipo._id} value={ipo.slug}>
                        {ipo.companyName} ({ipo.status} • {ipo.category})
                      </MenuItem>
                    ))}
                  </TextField>

                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      SEARCH BY
                    </Typography>
                    <RadioGroup row value={searchBy} onChange={(e) => setSearchBy(e.target.value)}>
                      <FormControlLabel value="PAN" control={<Radio />} label="PAN" />
                      <FormControlLabel value="Application No" control={<Radio />} label="Application No" />
                      <FormControlLabel value="DP Client ID" control={<Radio />} label="DP / Client ID" />
                    </RadioGroup>
                  </Box>

                  <TextField
                    label={`Enter ${searchBy}`}
                    placeholder={searchBy === 'PAN' ? 'e.g. ABCDE1234F' : 'Enter identifier'}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    fullWidth
                  />

                  {error && <Alert severity="error">{error}</Alert>}

                  <Button type="submit" variant="contained" size="large" disabled={checking || !slug}>
                    {checking ? 'Checking...' : 'Check Allotment Status'}
                  </Button>
                </Stack>
              </Box>

              {result && (
                <Box
                  mt={3}
                  p={2.5}
                  borderRadius={1.5}
                  sx={{ backgroundColor: '#0A0D09', border: '1px solid #293326' }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center" mb={1}>
                    {result.status === 'ALLOTTED' && <CheckCircleIcon sx={{ color: '#7EFF00' }} />}
                    {result.status === 'NOT_ALLOTTED' && <CancelIcon sx={{ color: '#FF4D4D' }} />}
                    {result.status === 'PENDING' && <ScheduleIcon sx={{ color: '#FACC15' }} />}
                    <Typography variant="h6">
                      {result.status === 'ALLOTTED'
                        ? `Allotted (${result.sharesAllotted} Shares)`
                        : result.status === 'NOT_ALLOTTED'
                          ? 'Not Allotted (0 Shares)'
                          : 'Allotment Awaited'}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" mb={1.8}>
                    {result.note}
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    endIcon={<OpenInNewIcon />}
                    href={result.registrar.officialStatusUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Verify on {result.registrar.name}
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Typography variant="h6" mb={2.5}>
                Registrar & Schedule Details
              </Typography>
              {selectedIpo ? (
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" color="text.secondary">
                      Allotment Status
                    </Typography>
                    <Chip
                      size="small"
                      label={selectedIpo.allotment.isAllotmentOut ? 'Allotment Out' : 'Awaited'}
                      sx={{
                        backgroundColor: selectedIpo.allotment.isAllotmentOut
                          ? 'rgba(126, 255, 0, 0.12)'
                          : 'rgba(250, 204, 21, 0.12)',
                        color: selectedIpo.allotment.isAllotmentOut ? '#7EFF00' : '#FACC15',
                      }}
                    />
                  </Stack>
                  <Divider />
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 1.5,
                      backgroundColor: '#0A0D09',
                      border: '1px solid #1F261D',
                    }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      REGISTRAR
                    </Typography>
                    <Typography variant="subtitle1" fontWeight={700}>
                      {selectedIpo.allotment.registrarName}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      HELPDESK EMAIL
                    </Typography>
                    <Typography variant="body2">
                      {selectedIpo.allotment.registrarEmail || 'N/A'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      HELPDESK PHONE
                    </Typography>
                    <Typography variant="body2">
                      {selectedIpo.allotment.registrarPhone || 'N/A'}
                    </Typography>
                  </Box>
                  <Divider />
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Allotment Date
                    </Typography>
                    <Typography variant="body2" fontWeight={600} className="tabular-nums">
                      {selectedIpo.dates.allotmentDate}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Listing Date
                    </Typography>
                    <Typography variant="body2" fontWeight={600} className="tabular-nums">
                      {selectedIpo.dates.listingDate}
                    </Typography>
                  </Stack>
                  <Button
                    variant="outlined"
                    endIcon={<OpenInNewIcon />}
                    href={selectedIpo.allotment.officialStatusUrl}
                    target="_blank"
                    rel="noreferrer"
                    fullWidth
                    sx={{ mt: 1 }}
                  >
                    Open Official Registrar Link
                  </Button>
                </Stack>
              ) : (
                <Typography color="text.secondary">
                  Select an IPO to view registrar details.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

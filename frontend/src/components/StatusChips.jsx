import { Box, Chip } from '@mui/material';

export function StatusChip({ status }) {
  const styles = {
    Open: {
      bg: 'rgba(126, 255, 0, 0.12)',
      color: '#7EFF00',
      border: 'rgba(126, 255, 0, 0.35)',
      dot: '#7EFF00',
      pulse: true,
    },
    Upcoming: {
      bg: 'rgba(226, 232, 223, 0.08)',
      color: '#E2E8DF',
      border: 'rgba(226, 232, 223, 0.22)',
      dot: '#E2E8DF',
      pulse: false,
    },
    Closed: {
      bg: 'rgba(250, 204, 21, 0.12)',
      color: '#FACC15',
      border: 'rgba(250, 204, 21, 0.3)',
      dot: '#FACC15',
      pulse: false,
    },
    Listed: {
      bg: 'rgba(163, 230, 53, 0.12)',
      color: '#BEF264',
      border: 'rgba(163, 230, 53, 0.28)',
      dot: '#BEF264',
      pulse: false,
    },
  };
  const s = styles[status] || styles.Upcoming;

  return (
    <Chip
      size="small"
      icon={
        <Box
          component="span"
          className={s.pulse ? 'live-dot' : ''}
          sx={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: s.dot,
            ml: '8px !important',
            mr: '-2px !important',
          }}
        />
      }
      label={status}
      sx={{
        backgroundColor: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
        fontSize: 11,
        height: 24,
        borderRadius: '6px',
      }}
    />
  );
}

export function CategoryChip({ category }) {
  const isMainboard = category === 'Mainboard';
  return (
    <Chip
      size="small"
      label={category}
      sx={{
        backgroundColor: isMainboard ? 'rgba(255, 255, 255, 0.06)' : 'rgba(126, 255, 0, 0.08)',
        color: isMainboard ? '#E2E8DF' : '#B6FF66',
        border: `1px solid ${isMainboard ? '#293326' : 'rgba(126, 255, 0, 0.25)'}`,
        fontSize: 10.5,
        height: 23,
        borderRadius: '6px',
        letterSpacing: '0.02em',
      }}
    />
  );
}

export function GainChip({ value, suffix = '%' }) {
  const num = Number(value || 0);
  const positive = num >= 0;
  return (
    <Chip
      size="small"
      label={`${positive ? '+' : ''}${num.toFixed(2)}${suffix}`}
      className="tabular-nums"
      sx={{
        backgroundColor: positive ? 'rgba(126, 255, 0, 0.12)' : 'rgba(255, 77, 77, 0.12)',
        color: positive ? '#7EFF00' : '#FF4D4D',
        border: `1px solid ${positive ? 'rgba(126, 255, 0, 0.3)' : 'rgba(255, 77, 77, 0.3)'}`,
        fontSize: 11,
        height: 23,
        borderRadius: '6px',
      }}
    />
  );
}

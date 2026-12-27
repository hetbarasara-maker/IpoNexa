import { Box, Typography } from '@mui/material';

export default function IpoNexaLogo({ size = 34, showWordmark = true, wordmarkSize = 20 }) {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.2 }}>
      <Box
        component="svg"
        viewBox="0 0 100 100"
        sx={{
          width: size,
          height: size,
          flexShrink: 0,
          display: 'block',
          filter: 'drop-shadow(0 0 10px rgba(126, 255, 0, 0.25))',
        }}
        aria-label="IpoNexa Logo"
      >
        {/* Left vertical pillar */}
        <polygon points="15,82 34,82 34,22 15,34" fill="#7EFF00" />
        {/* Top folded ribbon */}
        <polygon points="34,22 52,12 63,19 63,36" fill="#8FFF1A" />
        {/* Right vertical pillar */}
        <polygon points="66,18 85,18 85,66 66,78" fill="#7EFF00" />
        {/* Bottom folded ribbon */}
        <polygon points="66,78 48,88 37,81 37,64" fill="#6BE600" />
      </Box>

      {showWordmark && (
        <Typography
          sx={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: wordmarkSize,
            letterSpacing: '-0.03em',
            lineHeight: 1,
            color: '#F4F7F2',
          }}
        >
          Ipo
          <Box component="span" sx={{ color: '#7EFF00' }}>
            Nexa
          </Box>
        </Typography>
      )}
    </Box>
  );
}

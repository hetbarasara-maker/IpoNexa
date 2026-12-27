import { useEffect, useState } from 'react';
import { Box } from '@mui/material';

function getInitials(name) {
  return (name || 'IPO')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export default function CompanyLogo({
  name,
  logoUrl,
  size = 36,
  fontSize = 12,
  borderRadius = 1.5,
  variant = 'dark',
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [logoUrl]);

  const showImage = Boolean(logoUrl && !imgFailed);

  if (showImage) {
    return (
      <Box
        sx={{
          width: size,
          height: size,
          minWidth: size,
          borderRadius,
          backgroundColor: '#FFFFFF',
          border: '1px solid #293326',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          p: size >= 48 ? 0.75 : 0.45,
        }}
      >
        <Box
          component="img"
          src={logoUrl}
          alt={`${name || 'Company'} logo`}
          loading="lazy"
          onError={() => setImgFailed(true)}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
          }}
        />
      </Box>
    );
  }

  const isAccent = variant === 'accent';

  return (
    <Box
      sx={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius,
        backgroundColor: isAccent ? '#7EFF00' : '#161D14',
        border: isAccent ? 'none' : '1px solid #263123',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize,
        fontWeight: 700,
        color: isAccent ? '#070907' : '#7EFF00',
        fontFamily: "'Space Grotesk', sans-serif",
      }}
    >
      {getInitials(name)}
    </Box>
  );
}

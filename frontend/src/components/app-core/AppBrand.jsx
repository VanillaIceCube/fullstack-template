import { Box } from '@mui/material';

export const appName = 'Full Stack Template';

export default function AppBrand({ masthead = false }) {
  return (
    <Box
      component="span"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        fontWeight: 700,
        fontSize: masthead ? { xs: 17, sm: 20 } : { xs: 'clamp(14px, 4vw, 15px)', sm: 18 },
        lineHeight: 1.2,
        letterSpacing: '-0.03em',
      }}
    >
      <Box
        component="img"
        alt=""
        src={import.meta.env.BASE_URL + 'fullstacktemplate-mark.svg'}
        sx={{ width: masthead ? 34 : { xs: 26, sm: 30 }, flexShrink: 0 }}
      />
      {appName}
    </Box>
  );
}

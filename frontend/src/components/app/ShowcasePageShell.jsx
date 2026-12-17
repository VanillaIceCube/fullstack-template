import { surfaceInset } from '../../theme';
import { Box, Container, Divider, Paper, Stack, Typography } from '@mui/material';

export default function ShowcasePageShell({ title, description, children }) {
  return (
    <Container component="main" maxWidth="md" sx={{ py: { xs: 3, sm: 5 } }}>
      <Typography component="h1" variant="h4">
        {title}
      </Typography>
      {description && (
        <Typography color="text.secondary" sx={{ mt: 1, maxWidth: '65ch' }}>
          {description}
        </Typography>
      )}
      <Stack spacing={2} sx={{ mt: 3 }}>
        {children}
      </Stack>
    </Container>
  );
}

export function ShowcasePanel({ compact = false, children }) {
  return (
    <Stack
      component={Paper}
      variant="outlined"
      divider={<Divider />}
      sx={{ p: surfaceInset, gap: surfaceInset, maxWidth: compact ? 440 : undefined }}
    >
      {children}
    </Stack>
  );
}

export function ShowcaseRow({ title, description, children }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      sx={{ gap: 2, alignItems: { xs: 'flex-start', sm: 'center' } }}
    >
      <Box sx={{ flex: 1 }}>
        <Typography component="h2" variant="h6">
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {description}
          </Typography>
        )}
      </Box>
      {children}
    </Stack>
  );
}

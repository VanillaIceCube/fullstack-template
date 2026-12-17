import AppBrand from './AppBrand';
import { Box, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router';
import styles from './AuthForm.module.css';

export function AuthField({ slotProps, ...props }) {
  return (
    <TextField
      fullWidth
      variant="outlined"
      slotProps={{
        ...slotProps,
        inputLabel: {
          shrink: true,
          sx: {
            position: 'static',
            transform: 'none',
            fontSize: 14,
            fontWeight: 600,
            mb: 0.75,
            color: 'text.primary',
          },
        },
        input: { notched: false, sx: { height: 48 } },
      }}
      {...props}
    />
  );
}

export function AuthLink({ to, children }) {
  return (
    <RouterLink className={styles.link} to={to}>
      {children}
    </RouterLink>
  );
}

export default function AuthForm({
  title,
  onSubmit,
  isSubmitting,
  submitLabel,
  footer,
  children,
  embedded = false,
}) {
  return (
    <Box component={embedded ? 'section' : 'main'} className={embedded ? undefined : styles.page}>
      <Paper
        variant="outlined"
        sx={{ width: '100%', maxWidth: 444, mx: 'auto', overflow: 'hidden' }}
      >
        <Box className="blueprint-masthead" sx={{ px: { xs: 2, sm: 4 }, py: { xs: 2, sm: 2.5 } }}>
          <AppBrand masthead />
        </Box>
        <Box
          component="form"
          sx={{ px: { xs: 2, sm: 4 }, pt: 3, pb: footer ? 1.5 : 3 }}
          aria-label={title}
          autoComplete={embedded ? 'off' : 'on'}
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <Typography component={embedded ? 'h2' : 'h1'} variant="h4" sx={{ mb: 3 }}>
            {title}
          </Typography>
          <Stack spacing={2}>
            {children}
            <Button fullWidth type="submit" disabled={isSubmitting} variant="contained">
              {submitLabel}
            </Button>
          </Stack>
          {footer && (
            <Typography variant="body2" color="text.secondary" className={styles.footer}>
              {footer}
            </Typography>
          )}
        </Box>
      </Paper>
    </Box>
  );
}

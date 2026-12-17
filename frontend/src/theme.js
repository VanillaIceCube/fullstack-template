import { createTheme } from '@mui/material/styles';

const colors = {
  canvas: '#f1f5f9',
  surface: '#ffffff',
  ink: '#142338',
  secondary: '#475569',
  rule: '#cbd5e1',
  control: '#64748b',
  action: '#1849c6',
  hover: '#123a9f',
};
export const surfaceInset = { xs: 2, sm: 3 };

const overlay = {
  border: '1px solid ' + colors.rule,
  borderRadius: 10,
  boxShadow: '0 8px 32px rgb(20 35 56 / 14%)',
};

export default createTheme({
  palette: {
    primary: { main: colors.action, dark: colors.hover, contrastText: colors.surface },
    text: { primary: colors.ink, secondary: colors.secondary },
    background: { default: colors.canvas, paper: colors.surface },
    divider: colors.rule,
    error: { main: '#b42318' },
    success: { main: '#166534' },
  },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
    h4: {
      fontSize: 'clamp(1.625rem, 3vw, 2rem)',
      lineHeight: 1.2,
      letterSpacing: '-0.035em',
      fontWeight: 700,
    },
    h6: { fontSize: '1.125rem', lineHeight: 1.35, fontWeight: 650, letterSpacing: '-0.02em' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 6 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':root': {
          '--page-background': colors.canvas,
          '--page-text': colors.ink,
          '--surface-background': colors.surface,
          '--surface-text': colors.ink,
          '--secondary-text': colors.secondary,
          '--divider': colors.rule,
          '--action': colors.action,
        },
        '.blueprint-masthead': {
          color: colors.surface,
          backgroundColor: colors.action,
          backgroundImage:
            'linear-gradient(#ffffff19 1px, transparent 1px), linear-gradient(90deg, #ffffff19 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        },
        ':focus-visible, .MuiButtonBase-root.Mui-focusVisible': {
          outline: '2px solid ' + colors.action,
          outlineOffset: 2,
          boxShadow: '0 0 0 2px ' + colors.surface,
        },
      },
    },
    MuiPaper: { styleOverrides: { outlined: { borderRadius: overlay.borderRadius } } },
    MuiDialog: {
      styleOverrides: {
        paper: {
          '&.app-dialog': {
            ...overlay,
            '--rule': 'var(--divider)',
            '--inset': 'var(--page-background)',
            '--gutter': 'clamp(12px, 3.8vw, 22px)',
            boxSizing: 'border-box',
            width: 'min(500px, calc(100% - 24px))',
            maxWidth: 'none',
            maxHeight: 'calc(100dvh - 24px)',
            margin: 12,
            '& > header': {
              display: 'flex',
              flexShrink: 0,
              alignItems: 'center',
              minHeight: 62,
              gap: 10,
              marginInline: 'var(--gutter)',
              borderBottom: '1px solid var(--rule)',
              '& .dialog-icon': {
                display: 'grid',
                placeItems: 'center',
                width: 34,
                height: 34,
                flexShrink: 0,
                border: '1px solid var(--rule)',
                borderRadius: 10,
                background: 'var(--inset)',
              },
              '& .MuiDialogTitle-root': { flex: 1, padding: 0, fontWeight: 700 },
              '& .MuiIconButton-root': { width: 44, height: 44, color: 'inherit' },
            },
            backgroundColor: 'var(--surface-background)',
            color: 'var(--surface-text)',
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 44 } },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: colors.surface,
          color: colors.ink,
          boxShadow: 'none',
          borderBottom: '1px solid ' + colors.rule,
          '& .MuiIconButton-root': { width: 44, height: 44 },
        },
      },
    },
    MuiPopover: { styleOverrides: { paper: overlay } },
    MuiMenu: { styleOverrides: { paper: overlay } },
    MuiTextField: {
      styleOverrides: {
        root: {
          variants: [
            { props: { variant: 'outlined' }, style: { backgroundColor: colors.surface } },
          ],
        },
      },
    },
    MuiOutlinedInput: { styleOverrides: { notchedOutline: { borderColor: colors.control } } },
  },
});

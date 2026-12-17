import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { Button, Container, Paper, Typography } from '@mui/material';
import { Link } from 'react-router';
import { componentLinks } from '../../components/app-core/AppNavigationDrawer';
import styles from './HomePage.module.css';

export default function HomePage({ onOpenDrawer }) {
  return (
    <Container component="main" maxWidth="md" sx={{ py: { xs: 3, sm: 6 } }}>
      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <div className={styles.intro}>
          <Typography variant="h4" component="h1">
            Explore components
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1.5, maxWidth: '52ch' }}>
            Try the calendar and see how the app displays status messages.
          </Typography>
        </div>
        <nav className={styles.links} aria-label="Components">
          {componentLinks.map(({ label, to, Icon }) => (
            <Link key={to} to={to}>
              <span>
                <Icon />
              </span>
              {label}
              <ChevronRight fontSize="small" />
            </Link>
          ))}
        </nav>
      </Paper>
      <Button
        onClick={onOpenDrawer}
        endIcon={<ArrowForwardRounded />}
        sx={{ display: 'flex', mx: 'auto', mt: 1.5 }}
      >
        All pages and services
      </Button>
    </Container>
  );
}

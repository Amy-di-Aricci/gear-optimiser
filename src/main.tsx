import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { ThemeProvider } from '@emotion/react';
import { theme } from './theme/index.ts';
import { CssBaseline } from '@mui/material';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createPersistOptions, createQueryClient } from './data/queryClient.ts';

const queryClient = createQueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PersistQueryClientProvider client={queryClient} persistOptions={createPersistOptions()}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </PersistQueryClientProvider>
  </StrictMode>,
);

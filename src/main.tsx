import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Roboto served from our own site instead of Google Fonts, so visitors'
// IP addresses aren't sent to Google. Only the weights the UI uses.
import '@fontsource/roboto/200.css';
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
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

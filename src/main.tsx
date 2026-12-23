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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </StrictMode>,
);

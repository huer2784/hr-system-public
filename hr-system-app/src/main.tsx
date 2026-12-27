import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './css/index.css'
import App from './App.tsx'
import { BrowserRouter } from 'react-router-dom'
import { SessionProvider } from './context/SessionProvider'
import {
  QueryClient,
  QueryClientProvider
} from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './css/theme.ts'
import { AuthProvider } from './context/AuthProvider.tsx'

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <StrictMode>
      <ThemeProvider theme={theme}>
        <CssBaseline/>

        <QueryClientProvider client={queryClient}>
          <SessionProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </SessionProvider>
        </QueryClientProvider>

      </ThemeProvider>
    </StrictMode>
  </BrowserRouter>
)

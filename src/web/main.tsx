import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from '@web/context/AuthContext';
import { ErrorBoundary } from '@web/components/ErrorBoundary';
import { App } from '@web/App';
import '@web/styles/designSystem.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>
);

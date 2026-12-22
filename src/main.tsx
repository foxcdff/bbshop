import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import '@fontsource-variable/manrope';
import '@fontsource/playfair-display/cyrillic-400.css';
import '@fontsource/playfair-display/cyrillic-500.css';
import '@fontsource/playfair-display/cyrillic-600.css';
import '@fontsource/playfair-display/cyrillic-700.css';
import '@fontsource/playfair-display/cyrillic-400-italic.css';
import '@fontsource/playfair-display/latin-400.css';
import '@fontsource/playfair-display/latin-500.css';
import '@fontsource/playfair-display/latin-600.css';
import '@fontsource/playfair-display/latin-700.css';
import '@fontsource/playfair-display/latin-400-italic.css';

import './styles/base.css';
import './styles/site.css';
import './styles/site-booking.css';
import './styles/site-sections.css';
import './styles/admin.css';
import './styles/admin-dashboard.css';
import './styles/admin-crm.css';

import { App } from './App';
import { AppStoreProvider } from './store/AppStore';
import { AuthProvider } from './store/AuthContext';
import { UiProvider } from './store/UiContext';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

createRoot(container).render(
  <StrictMode>
    <BrowserRouter basename="/bbshop">
      <AppStoreProvider>
        <AuthProvider>
          <UiProvider>
            <App />
          </UiProvider>
        </AuthProvider>
      </AppStoreProvider>
    </BrowserRouter>
  </StrictMode>,
);

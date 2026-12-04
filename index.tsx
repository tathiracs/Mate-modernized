import React from 'react';
import ReactDOM from 'react-dom/client';
import { AuthProvider, Storage } from '@asgardeo/auth-react';
import App from './App';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element');

const config = window.mateConfig;
const clientID = config?.asgardeoClientId || import.meta.env.VITE_ASGARDEO_CLIENT_ID;
const baseUrl = config?.asgardeoBaseUrl || import.meta.env.VITE_ASGARDEO_BASE_URL;
const root = ReactDOM.createRoot(rootElement);

if (!clientID || !baseUrl || clientID.includes('<') || baseUrl.includes('<')) {
  root.render(<div role="alert" className="p-10 text-center">Sign-in is unavailable because Asgardeo is not configured.</div>);
} else {
  root.render(
    <AuthProvider config={{
      clientID, baseUrl,
      signInRedirectURL: config?.signInRedirectUrl || import.meta.env.VITE_ASGARDEO_SIGN_IN_REDIRECT_URL || window.location.origin,
      signOutRedirectURL: config?.signOutRedirectUrl || import.meta.env.VITE_ASGARDEO_SIGN_OUT_REDIRECT_URL || window.location.origin,
      scope: ['openid', 'profile', 'email'],
      // Restore the SDK session in this tab after a reload.
      storage: Storage.SessionStorage,
      disableAutoSignIn: false
    }}>
      <React.StrictMode>
        <App />
      </React.StrictMode>
    </AuthProvider>
  );
}

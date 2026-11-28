import React from 'react';
import ReactDOM from 'react-dom/client';
import { AuthProvider } from '@asgardeo/auth-react';
import App from './App';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element');

const clientID = import.meta.env.VITE_ASGARDEO_CLIENT_ID;
const baseUrl = import.meta.env.VITE_ASGARDEO_BASE_URL;
const root = ReactDOM.createRoot(rootElement);

if (!clientID || !baseUrl || clientID.includes('<') || baseUrl.includes('<')) {
  root.render(<div role="alert" className="p-10 text-center">Sign-in is not configured. Set the Asgardeo values in .env.local using .env.example, then restart the app.</div>);
} else {
  root.render(
    <React.StrictMode>
      <AuthProvider config={{
        clientID, baseUrl,
        signInRedirectURL: import.meta.env.VITE_ASGARDEO_SIGN_IN_REDIRECT_URL || window.location.origin,
        signOutRedirectURL: import.meta.env.VITE_ASGARDEO_SIGN_OUT_REDIRECT_URL || window.location.origin,
        scope: ['openid', 'profile', 'email']
      }}>
        <App />
      </AuthProvider>
    </React.StrictMode>
  );
}

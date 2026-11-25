import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import { GoogleOAuthProvider } from '@react-oauth/google';

const fetchOriginal = window.fetch;
window.fetch = (url, options = {}) => {
  const token = localStorage.getItem("token");
  if (token && typeof url === "string" && url.startsWith("/api")) {
    options = {
      ...options,
      headers: { ...options.headers, Authorization: `Bearer ${token}` },
    };
  }
  return fetchOriginal(url, options);
};

createRoot(document.getElementById('root')).render(
  <GoogleOAuthProvider clientId='283197397130-n94tu6fp5sdfoimkruadar40j2l2k7ea.apps.googleusercontent.com'>
    <StrictMode>
      <App />
    </StrictMode>
  </GoogleOAuthProvider>
)

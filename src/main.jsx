import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import { GoogleOAuthProvider } from '@react-oauth/google';

const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '283197397130-n94tu6fp5sdfoimkruadar40j2l2k7ea.apps.googleusercontent.com';

//rutas publicas: nunca deben llevar token (un token vencido las haria fallar)
const RUTAS_SIN_TOKEN = [
  '/api/v1/usuarios/login',
  '/api/v1/usuarios/login/google',
];

const esPublica = (url, options) => {
  const metodo = (options.method || 'GET').toUpperCase();
  return (
    RUTAS_SIN_TOKEN.includes(url) ||
    (metodo === 'POST' && ['/api/v1/usuarios', '/api/v1/comentarios'].includes(url))
  );
};

const fetchOriginal = window.fetch;
window.fetch = async (url, options = {}) => {
  const esApi = typeof url === "string" && url.startsWith("/api");
  const token = localStorage.getItem("token");
  const llevaToken = esApi && token && !esPublica(url, options);

  if (llevaToken) {
    options = {
      ...options,
      headers: { ...options.headers, Authorization: `Bearer ${token}` },
    };
  }

  const response = await fetchOriginal(url, options);

  //token vencido o invalido: se limpia la sesion y se manda al login
  if (llevaToken && response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  }

  return response;
};

createRoot(document.getElementById('root')).render(
  <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
    <StrictMode>
      <App />
    </StrictMode>
  </GoogleOAuthProvider>
)
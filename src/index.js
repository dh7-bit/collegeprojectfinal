import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import Router from './router';
import reportWebVitals from './reportWebVitals';
import { GoogleOAuthProvider } from '@react-oauth/google';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <GoogleOAuthProvider clientId="201401421130-kjf7mhdu3ibou24p2063lnvs8kelf1lb.apps.googleusercontent.com">
    <React.StrictMode>
      <Router />
    </React.StrictMode>
  </GoogleOAuthProvider>
);

reportWebVitals();
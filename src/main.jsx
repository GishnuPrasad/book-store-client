import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google';
import ShareContext from './contextAPI/ShareContext.jsx'
import RouteGaurdContext from './contextAPI/RouteGaurdContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
     <GoogleOAuthProvider clientId='301128517888-q02t5ig8lijktl3g02esstlmfkc011er.apps.googleusercontent.com'> 
      <ShareContext>
        <RouteGaurdContext>
          <App />
        </RouteGaurdContext>
      </ShareContext>
      </GoogleOAuthProvider>
    </BrowserRouter>
  </StrictMode>,
)

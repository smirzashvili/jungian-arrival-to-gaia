import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/style.css'
import App from './App.jsx'
import { BrowserRouter as Router } from 'react-router-dom';
import { AudioProvider } from './context/AudioContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

createRoot(document.getElementById('root')).render(
  // <StrictMode>

    <AudioProvider>
      <Router>
        <AuthProvider>
          <App />
        </AuthProvider>
      </Router>
    </AudioProvider>
  // </StrictMode>,
)

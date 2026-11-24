import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/style.css'
import App from './App.jsx'
import { BrowserRouter as Router } from 'react-router-dom';
import { AudioProvider } from './context/AudioContext.jsx';
import { SessionProvider } from './context/SessionContext.jsx';

createRoot(document.getElementById('root')).render(
  // <StrictMode>
    <AudioProvider>
      <Router>
        <App />
      </Router>
    </AudioProvider>
  // </StrictMode>,
)

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'
import { MechanicProvider } from './contexts/MechanicContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <MechanicProvider>
          <App />
        </MechanicProvider>
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>,
)
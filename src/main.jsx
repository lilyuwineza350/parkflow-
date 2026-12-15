import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { ParkingProvider } from './context/ParkingContext.jsx'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ParkingProvider>
      <App />
    </ParkingProvider>
  </React.StrictMode>
)

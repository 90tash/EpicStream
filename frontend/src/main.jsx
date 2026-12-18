import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import './components/cardInteraction.css'
import App from './App.jsx'
import './components/glassSurfaces.css'
import {BrowserRouter} from 'react-router-dom'



 
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App/>
    </BrowserRouter>

  </React.StrictMode>
)

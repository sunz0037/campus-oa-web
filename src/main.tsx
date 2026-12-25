import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AiProvider } from './store/AiContext'
import { AppProvider } from './store/AppContext'
import './styles/prototype.css'
import './styles/extra.css'

document.body.setAttribute('data-theme', 'morning')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <AiProvider>
          <App />
        </AiProvider>
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
)

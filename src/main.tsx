import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { FamilyDataProvider } from './state/FamilyDataProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <FamilyDataProvider>
        <App />
      </FamilyDataProvider>
    </BrowserRouter>
  </StrictMode>,
)

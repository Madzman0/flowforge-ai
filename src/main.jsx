import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import ToastRegion from './components/ui/ToastRegion.jsx'
import { DemoProvider } from './context/DemoContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <DemoProvider>
        <App />
        <ToastRegion />
      </DemoProvider>
    </ThemeProvider>
  </StrictMode>,
)

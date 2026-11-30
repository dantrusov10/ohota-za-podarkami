import { createRoot } from 'react-dom/client'
import App from './App'
import { ErrorBoundary } from './components/ErrorBoundary'
import { applyLiteClass } from './lib/device'
import './styles/global.css'

applyLiteClass()

// Без StrictMode: двойной mount убивает WebGL-контекст Canvas на части телефонов
createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
)

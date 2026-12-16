import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import CartProvider from './context/CartProvider.jsx'
import AuthProvider from './context/AuthProvider.jsx'
import SiteContentProvider from './context/SiteContentProvider.jsx'
import PageErrorBoundary from './components/common/PageErrorBoundary.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PageErrorBoundary>
    <BrowserRouter>
      <SiteContentProvider>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </SiteContentProvider>
    </BrowserRouter>
    </PageErrorBoundary>
  </StrictMode>,
)

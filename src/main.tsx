import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register and update Service Worker for Bizmart Store PWA
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registration) => {
        registration.update().catch(() => {});
      })
      .catch((err) => {
        console.warn('Service worker registration skipped:', err);
      });
  });
}

createRoot(document.getElementById('root')!).render(<App />);

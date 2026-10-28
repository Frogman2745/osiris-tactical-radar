import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ToastProvider } from './context/ToastContext';
import { LiveWildfireProvider } from './context/LiveWildfireContext';
import { GlobalNotificationToastContainer } from './components/GlobalNotificationToastContainer';

createRoot(document.getElementById('root')!).render(
  <ToastProvider>
    <LiveWildfireProvider>
      <App />
      <GlobalNotificationToastContainer />
    </LiveWildfireProvider>
  </ToastProvider>
);



import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { startUpdateWatcher } from './utils/appUpdate';
import './index.css';

startUpdateWatcher();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

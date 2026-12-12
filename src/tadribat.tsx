import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { TadribatBookApp } from './TadribatBookApp';
import './index.css';

createRoot(document.getElementById('tadribat-root')!).render(
  <StrictMode>
    <TadribatBookApp />
  </StrictMode>
);

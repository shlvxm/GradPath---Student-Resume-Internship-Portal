
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

/**
 * PRODUCTION HARDENING: Safety Patch for document.elementFromPoint
 * Prevents "The provided double value is non-finite" TypeError which causes blank screens.
 */
const originalElementFromPoint = document.elementFromPoint.bind(document);
document.elementFromPoint = (x: number, y: number): Element | null => {
  if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) {
    console.warn(`[Safe Guard] document.elementFromPoint called with non-finite coordinates: x=${x}, y=${y}`);
    return null;
  }
  try {
    return originalElementFromPoint(x, y);
  } catch (e) {
    return null;
  }
};

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

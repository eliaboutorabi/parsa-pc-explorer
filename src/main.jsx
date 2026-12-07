import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Once the entry loads, keep the child's original chapter link in the address bar.
const entryUrl = new URL(window.location.href);
if (entryUrl.searchParams.has('book-retry')) {
  entryUrl.searchParams.delete('book-retry');
  window.history.replaceState(window.history.state, '', entryUrl);
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

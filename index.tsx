import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  // StrictMode can sometimes cause issues with older DnD libs in dev, 
  // but @hello-pangea/dnd handles it well.
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
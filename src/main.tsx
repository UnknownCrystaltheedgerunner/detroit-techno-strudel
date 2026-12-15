import React from 'react';
import ReactDOM from 'react-dom/client';
import { ProductRoot } from './ProductRoot';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ProductRoot />
  </React.StrictMode>,
);

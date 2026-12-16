import React from 'react';
import ReactDOM from 'react-dom/client';
import { installStrudelAudioBridge } from './audio/strudelAudioBridge';
import { ProductRoot } from './ProductRoot';
import './styles.css';

installStrudelAudioBridge();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <ProductRoot />
  </React.StrictMode>,
);

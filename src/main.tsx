import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './MapApp';
import { styles } from './styles';
import { mapShellStyles } from './map-shell-styles';
import { tokens } from './design/tokens';

const style = document.createElement('style');
style.textContent = styles + mapShellStyles;
document.head.append(style);
document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tokens.colors.brand);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
);

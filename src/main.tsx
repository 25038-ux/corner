import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './MapApp';
import './i18n';
import { styles } from './styles';
import { mapShellStyles } from './map-shell-styles';
import { tokens } from './design/tokens';

const style = document.createElement('style');
style.textContent = styles + mapShellStyles;
document.head.append(style);
document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tokens.colors.brand);
const favicon = document.createElement('link');
const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${tokens.colors.brand}"/><path d="M32 50S15 40 15 28a10 10 0 0 1 17-7 10 10 0 0 1 17 7c0 12-17 22-17 22Z" fill="${tokens.colors.accent}" stroke="${tokens.colors.textPrimary}" stroke-width="3" stroke-linejoin="round"/></svg>`;
favicon.rel = 'icon'; favicon.type = 'image/svg+xml'; favicon.href = `data:image/svg+xml,${encodeURIComponent(mark)}`;
document.head.append(favicon);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
);

import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
 
import { registerLocaleData } from '@angular/common';
import localeEs   from '@angular/common/locales/es';
import localeEsPe from '@angular/common/locales/es-PE';
 
// Registrar ambos: 'es' (usado en pipes del template) y 'es-PE' (locale regional)
registerLocaleData(localeEs,   'es');
registerLocaleData(localeEsPe, 'es-PE');

import { getBrand } from './app/utils/brand';

// PWA multi-marca: el meta theme-color de index.html se ajusta a la marca activa.
const themeColors: Record<string, string> = {
  ivan: '#20291F',
  merruic: '#0B2A3B',
  vma: '#FC001C',
};
document
  .querySelector('meta[name="theme-color"]')
  ?.setAttribute('content', themeColors[getBrand()] || themeColors['ivan']);

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
 
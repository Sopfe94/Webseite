import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.gross-apps.de',
  output: 'static',
  // keine eingebetteten Stile, damit die CSP ohne 'unsafe-inline' auskommt
  build: { inlineStylesheets: 'never' },
  // kleine Schriftdateien nicht als data:-Adresse einbetten (CSP)
  vite: { build: { assetsInlineLimit: 0 } },
  // Leerzeichen wie bisher behandeln (Astro 7 verschluckt sonst welche vor Links und Fettdruck)
  compressHTML: true,
});

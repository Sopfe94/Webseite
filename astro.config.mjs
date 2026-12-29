import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.gross-apps.de',
  output: 'static',
  // keine eingebetteten Stile, damit die CSP ohne 'unsafe-inline' auskommt
  build: { inlineStylesheets: 'never' },
  // Leerzeichen wie bisher behandeln (Astro 7 verschluckt sonst welche vor Links und Fettdruck)
  compressHTML: true,
});

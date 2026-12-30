import type { ThemeMeta } from '../types';

// Ids match design/themes/1-swiss-minimal/tokens.md (colour sets b, c, d; fonts 2, 3).
//
// Font imports for Home.astro:
//   "1" Inter                     import '@fontsource-variable/inter';
//   "2" Archivo                   import '@fontsource-variable/archivo';
//   "3" Hanken Grotesk + Plex     import '@fontsource-variable/hanken-grotesk';
//                                 import '@fontsource/ibm-plex-mono/400.css';
const meta: ThemeMeta = {
  id: 'swiss-minimal',
  number: 1,
  name: 'Swiss minimal',
  summary: 'White, strict grid, large type, logo blue as the only accent',
  colorSets: [
    { id: 'a', label: 'White', swatches: ['#ffffff', '#111820', '#0c61c2'] },
    { id: 'b', label: 'Paper', swatches: ['#f7f5f0', '#1a1917', '#0c61c2'] },
    { id: 'c', label: 'Poster', swatches: ['#0c61c2', '#ffffff', '#dce9f8'] },
    { id: 'd', label: 'Ink', swatches: ['#0b1118', '#f2f5f8', '#6aa9ee'] },
  ],
  fontPairings: [
    { id: '1', label: 'Inter' },
    { id: '2', label: 'Archivo' },
    { id: '3', label: 'Hanken Grotesk + IBM Plex Mono' },
  ],
};

export default meta;

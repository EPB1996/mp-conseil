import type { ThemeMeta } from '../types';

// Ids "poster" and "journal" match design/themes/2-alpine/tokens.md.
//
// Font imports for Home.astro:
//   "figtree"  Figtree                        import '@fontsource-variable/figtree';
//   "poster"   Bricolage Grotesque + Source   import '@fontsource-variable/bricolage-grotesque';
//                                             import '@fontsource-variable/source-sans-3';
//   "journal"  Newsreader + Hanken Grotesk    import '@fontsource-variable/newsreader';
//                                             import '@fontsource-variable/hanken-grotesk';
const meta: ThemeMeta = {
  id: 'alpine',
  number: 2,
  name: 'Alpine',
  summary: 'Stylised mountain ridges, seasonal colours on scroll',
  colorSets: [
    { id: 'four-seasons', label: 'Four Seasons' },
    { id: 'one-day', label: 'One day', swatches: ['#f3eff6', '#7d83a8', '#36547f'] },
    { id: 'glacier', label: 'Glacier', swatches: ['#f4f8fc', '#7fa5cb', '#3a5a85'] },
    { id: 'granite', label: 'Granite', swatches: ['#f6f7f8', '#9aa2ab', '#56616e'] },
  ],
  fontPairings: [
    { id: 'figtree', label: 'Figtree' },
    { id: 'poster', label: 'Poster' },
    { id: 'journal', label: 'Journal' },
  ],
};

export default meta;

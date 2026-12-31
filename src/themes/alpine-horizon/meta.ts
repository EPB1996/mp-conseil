import type { ThemeMeta } from '../types';

// Colour sets and font pairings are the same as in Alpine.
//
// Font imports for Home.astro:
//   "figtree"  Figtree                        import '@fontsource-variable/figtree';
//   "poster"   Bricolage Grotesque + Source   import '@fontsource-variable/bricolage-grotesque';
//                                             import '@fontsource-variable/source-sans-3';
//   "journal"  Newsreader + Hanken Grotesk    import '@fontsource-variable/newsreader';
//                                             import '@fontsource-variable/hanken-grotesk';
const meta: ThemeMeta = {
  id: 'alpine-horizon',
  number: 5,
  name: 'Alpine horizon',
  summary: 'The same range draws back to a low horizon; content rises from behind it through one year',
  colorSets: [
    { id: 'four-seasons', label: 'Four Seasons', swatches: ['#eef4fa', '#7fa77f', '#c77b45', '#0c61c2'] },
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

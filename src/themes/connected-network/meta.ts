import type { ThemeMeta } from '../types';

// Token values: design/themes/3-connected-network/tokens.md (it writes
// data-theme='network'; use data-theme="connected-network" here).
//
// Font imports for Home.astro:
//   "red-hat"  Red Hat Display + Text            import '@fontsource-variable/red-hat-display';
//                                                import '@fontsource-variable/red-hat-text';
//   "sora"     Sora + Source Sans 3              import '@fontsource-variable/sora';
//                                                import '@fontsource-variable/source-sans-3';
//   "lexend"   Lexend + Atkinson Hyperlegible    import '@fontsource-variable/lexend';
//              Next                              import '@fontsource-variable/atkinson-hyperlegible-next';
const meta: ThemeMeta = {
  id: 'connected-network',
  number: 3,
  name: 'Connected network',
  summary: 'Dark blue, the LinkedIn banner’s glowing network',
  colorSets: [
    { id: 'banner-night', label: 'Banner night', swatches: ['#050c13', '#0d1f38', '#68b7d9'] },
    { id: 'graphite', label: 'Graphite', swatches: ['#0e1114', '#181d22', '#6fb4f0'] },
    { id: 'deep-brand-blue', label: 'Deep brand blue', swatches: ['#06214a', '#0a3372', '#8fd0f0'] },
  ],
  fontPairings: [
    { id: 'red-hat', label: 'Red Hat' },
    { id: 'sora', label: 'Sora + Source Sans 3' },
    { id: 'lexend', label: 'Lexend + Atkinson' },
  ],
};

export default meta;

// Every folder under src/themes/ with a meta.ts (default export: ThemeMeta) and
// a Home.astro is a theme. They are found automatically and ordered by
// meta.number, so adding a theme needs no edit here.
import type { ThemeMeta } from './types';
import type { Lang, Texts } from '../i18n/ui';

export type HomeComponent = (props: { lang: Lang; t: Texts }) => any;

export interface Theme {
  meta: ThemeMeta;
  Home: HomeComponent;
}

const metas = import.meta.glob<ThemeMeta>('./*/meta.ts', { eager: true, import: 'default' });
const homes = import.meta.glob<HomeComponent>('./*/Home.astro', { eager: true, import: 'default' });

export const themes: Theme[] = Object.entries(metas)
  .map(([path, meta]) => ({ meta, Home: homes[path.replace('meta.ts', 'Home.astro')] }))
  .sort((a, b) => a.meta.number - b.meta.number);

export const getTheme = (id: string): Theme | undefined => themes.find((theme) => theme.meta.id === id);

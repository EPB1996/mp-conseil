// All site text lives here: one block per language, same keys in each.
export const languages = {
  de: 'Deutsch',
  fr: 'Français',
  it: 'Italiano',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;

// Placeholder until the owner confirms the main language.
export const defaultLang: Lang = 'fr';

export const ui: Record<Lang, { title: string; tagline: string; soon: string }> = {
  de: {
    title: 'MP Conseil',
    tagline: 'Beratung',
    soon: 'Die neue Website ist in Arbeit.',
  },
  fr: {
    title: 'MP Conseil',
    tagline: 'Conseil',
    soon: 'Le nouveau site est en préparation.',
  },
  it: {
    title: 'MP Conseil',
    tagline: 'Consulenza',
    soon: 'Il nuovo sito è in preparazione.',
  },
  en: {
    title: 'MP Conseil',
    tagline: 'Consulting',
    soon: 'The new website is on its way.',
  },
};

export interface ThemeOption {
  /** Value of data-colors / data-fonts and of the query string. */
  id: string;
  label: string;
}

export interface ColorSet extends ThemeOption {
  /** Optional sample colours, shown on the overview page only. */
  swatches?: string[];
}

export interface ThemeMeta {
  /** Folder name, route segment and value of data-theme. */
  id: string;
  number: number;
  name: string;
  summary: string;
  /** The first entry is the default. */
  colorSets: ColorSet[];
  /** The first entry is the default. */
  fontPairings: ThemeOption[];
}

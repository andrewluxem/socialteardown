// Industry keys are part of the content contract. Keys are what the pipeline
// writes; labels are what the site shows. Same keys and labels as the shared
// brand registry's data/industries.json.
export const INDUSTRIES = {
  ecommerce: 'E-commerce',
  fashion: 'Fashion',
  beauty: 'Beauty & personal care',
  outdoor: 'Outdoor & sporting goods',
  food: 'Food',
  travel: 'Travel',
  home: 'Home',
  saas: 'SaaS',
  media: 'Media',
  finance: 'Finance',
  health: 'Health',
  other: 'Other',
} as const;

export type IndustryKey = keyof typeof INDUSTRIES;

export const INDUSTRY_KEYS = Object.keys(INDUSTRIES) as [IndustryKey, ...IndustryKey[]];

export function industryLabel(key: IndustryKey): string {
  return INDUSTRIES[key];
}

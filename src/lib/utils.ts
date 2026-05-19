import { Prospect, FilterState, MaterialType } from '@/types';

export function applyFilters(prospects: Prospect[], filters: FilterState): Prospect[] {
  return prospects.filter(p => {
    if (filters.regions.length > 0 && !filters.regions.includes(p.region)) return false;
    if (filters.countries.length > 0 && !filters.countries.some(c => p.country.toLowerCase().includes(c.toLowerCase()))) return false;
    if (filters.cities.length > 0 && !filters.cities.some(c => p.city.toLowerCase().includes(c.toLowerCase()))) return false;
    if (filters.materialTypes.length > 0 && !p.materialCategories.some(m => filters.materialTypes.includes(m))) return false;
    if (filters.companySizes.length > 0 && !filters.companySizes.includes(p.companySize)) return false;
    if (filters.pastSponsor !== 'all' && p.pastZakSponsor !== filters.pastSponsor) return false;
    if (p.relevanceScore < filters.minRelevanceScore) return false;
    if (filters.sourceSignals.length > 0 && !p.sourceSignals.some(s => filters.sourceSignals.includes(s))) return false;
    return true;
  });
}

export function getDefaultFilters(): FilterState {
  return {
    regions: [],
    countries: [],
    cities: [],
    materialTypes: [],
    companySizes: [],
    pastSponsor: 'all',
    minRelevanceScore: 1,
    sourceSignals: [],
  };
}

export function getMaterialTagColor(material: MaterialType): { bg: string; text: string } {
  const map: Record<MaterialType, { bg: string; text: string }> = {
    'glass': { bg: 'var(--color-tag-glass-bg)', text: 'var(--color-tag-glass-text)' },
    'metal cladding': { bg: 'var(--color-tag-metal-bg)', text: 'var(--color-tag-metal-text)' },
    'stone': { bg: 'var(--color-tag-stone-bg)', text: 'var(--color-tag-stone-text)' },
    'terracotta': { bg: 'var(--color-tag-terra-bg)', text: 'var(--color-tag-terra-text)' },
    'EIFS/stucco': { bg: 'var(--color-tag-default-bg)', text: 'var(--color-tag-default-text)' },
    'roofing': { bg: 'var(--color-tag-default-bg)', text: 'var(--color-tag-default-text)' },
    'solar/BIPV': { bg: 'var(--color-tag-solar-bg)', text: 'var(--color-tag-solar-text)' },
    'sealants/coatings': { bg: 'var(--color-tag-default-bg)', text: 'var(--color-tag-default-text)' },
    'hardware/fixings': { bg: 'var(--color-tag-default-bg)', text: 'var(--color-tag-default-text)' },
    'software/BIM': { bg: 'var(--color-tag-default-bg)', text: 'var(--color-tag-default-text)' },
    'other': { bg: 'var(--color-tag-default-bg)', text: 'var(--color-tag-default-text)' },
  };
  return map[material] || map['other'];
}

export function getScoreColor(score: number): { bg: string; text: string } {
  if (score >= 8) return { bg: 'var(--color-score-high-bg)', text: 'var(--color-score-high)' };
  if (score >= 5) return { bg: 'var(--color-score-mid-bg)', text: 'var(--color-score-mid)' };
  return { bg: 'var(--color-score-low-bg)', text: 'var(--color-score-low)' };
}

export function generateLogoFallback(companyName: string): string {
  return companyName
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
}

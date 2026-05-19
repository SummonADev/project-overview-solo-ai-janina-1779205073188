export type Region = 'North America' | 'Europe' | 'LATAM' | 'Asia-Pacific' | 'Middle East';

export type MaterialType =
  | 'glass'
  | 'metal cladding'
  | 'stone'
  | 'terracotta'
  | 'EIFS/stucco'
  | 'roofing'
  | 'solar/BIPV'
  | 'sealants/coatings'
  | 'hardware/fixings'
  | 'software/BIM'
  | 'other';

export type CompanySize = 'startup' | 'mid-market' | 'enterprise';

export type PastSponsor = 'yes' | 'no' | 'unknown';

export type SourceSignal =
  | 'LinkedIn'
  | 'press release'
  | 'AIA webinar'
  | 'project specification'
  | 'industry newsletter'
  | 'event speaker list';

export interface Prospect {
  id: string;
  companyName: string;
  logoUrl?: string;
  materialCategories: MaterialType[];
  hqLocation: string;
  country: string;
  city: string;
  region: Region;
  companySize: CompanySize;
  companySizeEstimate: string;
  relevanceScore: number;
  relevanceRationale: string;
  pastZakSponsor: PastSponsor;
  sourceSignals: SourceSignal[];
  prospectSummary: string;
  fullProfile?: string;
  talkingPoints?: string[];
  website?: string;
  linkedinUrl?: string;
  recentActivity?: string;
}

export interface FilterState {
  regions: Region[];
  countries: string[];
  cities: string[];
  materialTypes: MaterialType[];
  companySizes: CompanySize[];
  pastSponsor: PastSponsor | 'all';
  minRelevanceScore: number;
  sourceSignals: SourceSignal[];
}

export interface SearchState {
  query: string;
  isLoading: boolean;
  error: string | null;
  hasSearched: boolean;
}

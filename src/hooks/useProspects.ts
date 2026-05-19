import { useState, useCallback } from 'react';
import { Prospect, FilterState, SearchState } from '@/types';
import { searchMockProspects, getMockProspects } from '@/lib/mockProspects';
import { applyFilters, getDefaultFilters } from '@/lib/utils';

function generateFullProfileLocal(prospect: Prospect): { fullProfile: string; talkingPoints: string[] } {
  const fullProfile = [
    `${prospect.companyName} is a ${prospect.companySizeEstimate} company headquartered in ${prospect.hqLocation}, operating in the ${prospect.region} market. Specialising in ${prospect.materialCategories.join(', ')}, the company serves architects, facade contractors, and building envelope specifiers.`,
    prospect.prospectSummary,
    `${prospect.recentActivity ?? `${prospect.companyName} continues to expand its product portfolio and market presence in the building facade sector.`} Their relevance score of ${prospect.relevanceScore}/10 reflects a strong alignment with the ZAK World of Facades audience, which comprises senior architects and facade engineers responsible for major specification decisions.`,
    `As a potential sponsor at ZAK World of Facades, ${prospect.companyName} would gain direct access to decision-makers actively specifying products in their core material categories. Their presence at the event would reinforce brand recognition in a targeted, high-quality professional environment.`,
  ].join('\n\n');

  const talkingPoints = [
    `ZAK World of Facades attracts senior architects and facade engineers — exactly the specifiers who influence purchasing decisions for ${prospect.materialCategories[0] ?? 'facade'} products.`,
    `Sponsorship includes a tabletop exhibition booth, giving ${prospect.companyName} a hands-on opportunity to showcase product samples to an engaged, relevant audience.`,
    `With events across multiple global cities, ZAK offers ${prospect.companyName} visibility in key markets aligned with their ${prospect.region} footprint.`,
    `Past sponsors report strong ROI from direct conversations with architects who go on to specify their products in live projects.`,
    `${prospect.recentActivity ?? 'Their recent product activity'} makes this an ideal moment to introduce their latest innovations to a new audience of facade specifiers.`,
  ];

  return { fullProfile, talkingPoints };
}

export function useProspects() {
  const [allProspects, setAllProspects] = useState<Prospect[]>([]);
  const [filters, setFilters] = useState<FilterState>(getDefaultFilters());
  const [searchState, setSearchState] = useState<SearchState>({
    query: '',
    isLoading: false,
    error: null,
    hasSearched: false,
  });
  const [drawerProspect, setDrawerProspect] = useState<Prospect | null>(null);
  const [isResearching, setIsResearching] = useState(false);

  const filteredProspects = applyFilters(allProspects, filters);

  const runSearch = useCallback(async (query: string) => {
    if (!query.trim()) return;

    setSearchState(prev => ({
      ...prev,
      query,
      isLoading: true,
      error: null,
      hasSearched: true,
    }));

    // Simulate a brief loading delay for UX
    await new Promise(resolve => setTimeout(resolve, 600));

    try {
      const results = searchMockProspects(query);
      setAllProspects(results);
      setSearchState(prev => ({ ...prev, isLoading: false }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error occurred';
      setSearchState(prev => ({ ...prev, isLoading: false, error: message }));
    }
  }, []);

  const loadAll = useCallback(() => {
    setAllProspects(getMockProspects());
    setSearchState(prev => ({ ...prev, hasSearched: true, query: 'All prospects' }));
  }, []);

  const openDrawer = useCallback((prospect: Prospect) => {
    setDrawerProspect(prospect);
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerProspect(null);
  }, []);

  const fetchFullProfile = useCallback(async (prospect: Prospect) => {
    if (prospect.fullProfile) {
      setDrawerProspect(prospect);
      return;
    }

    setIsResearching(true);
    // Simulate async generation
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      const { fullProfile, talkingPoints } = generateFullProfileLocal(prospect);
      const updated: Prospect = { ...prospect, fullProfile, talkingPoints };
      setAllProspects(prev =>
        prev.map(p => (p.id === prospect.id ? updated : p))
      );
      setDrawerProspect(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Profile generation failed';
      const updated: Prospect = {
        ...prospect,
        fullProfile: `Error generating profile: ${message}`,
        talkingPoints: [],
      };
      setDrawerProspect(updated);
    } finally {
      setIsResearching(false);
    }
  }, []);

  const updateFilters = useCallback((newFilters: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(getDefaultFilters());
  }, []);

  return {
    allProspects,
    filteredProspects,
    filters,
    searchState,
    drawerProspect,
    isResearching,
    runSearch,
    loadAll,
    openDrawer,
    closeDrawer,
    fetchFullProfile,
    updateFilters,
    resetFilters,
  };
}

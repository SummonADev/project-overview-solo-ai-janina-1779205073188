import { useState, useCallback } from 'react';
import { Prospect, FilterState, SearchState } from '@/types';
import { searchProspects, generateFullProfile } from '@/lib/anthropicClient';
import { applyFilters, getDefaultFilters } from '@/lib/utils';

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

    try {
      const results = await searchProspects(query);
      setAllProspects(results);
      setSearchState(prev => ({ ...prev, isLoading: false }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error occurred';
      setSearchState(prev => ({ ...prev, isLoading: false, error: message }));
    }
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
    try {
      const { fullProfile, talkingPoints } = await generateFullProfile(prospect);
      const updated: Prospect = { ...prospect, fullProfile, talkingPoints };
      setAllProspects(prev =>
        prev.map(p => (p.id === prospect.id ? updated : p))
      );
      setDrawerProspect(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Research failed';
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
    openDrawer,
    closeDrawer,
    fetchFullProfile,
    updateFilters,
    resetFilters,
  };
}

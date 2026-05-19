import styles from './ProspectingPage.module.css';
import { useProspects } from '@/hooks/useProspects';
import Header from '@/components/layout/Header';
import FilterSidebar from '@/components/filters/FilterSidebar';
import ProspectGrid from '@/components/prospects/ProspectGrid';
import CompanyDrawer from '@/components/drawer/CompanyDrawer';

export default function ProspectingPage() {
  const {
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
  } = useProspects();

  return (
    <div className={styles.page}>
      <Header
        onSearch={runSearch}
        isLoading={searchState.isLoading}
        query={searchState.query}
      />
      <div className={styles.body}>
        <aside className={styles.sidebar}>
          <FilterSidebar
            filters={filters}
            onChange={updateFilters}
            onReset={resetFilters}
            resultCount={filteredProspects.length}
          />
        </aside>
        <main className={styles.main}>
          <ProspectGrid
            prospects={filteredProspects}
            searchState={searchState}
            onOpenDrawer={openDrawer}
          />
        </main>
      </div>
      {drawerProspect && (
        <CompanyDrawer
          prospect={drawerProspect}
          onClose={closeDrawer}
          onResearch={fetchFullProfile}
          isResearching={isResearching}
        />
      )}
    </div>
  );
}

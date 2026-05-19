import { useState } from 'react';
import styles from './ProspectingPage.module.css';
import Header from '@/components/layout/Header';
import FilterSidebar from '@/components/filters/FilterSidebar';
import ProspectGrid from '@/components/prospects/ProspectGrid';
import CompanyDrawer from '@/components/drawer/CompanyDrawer';
import { useProspects } from '@/hooks/useProspects';
import { Menu, X } from 'lucide-react';

export default function ProspectingPage() {
  const {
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
  } = useProspects();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={styles.page}>
      <Header
        onSearch={runSearch}
        onLoadAll={loadAll}
        isLoading={searchState.isLoading}
        query={searchState.query}
      />
      <div className={styles.body}>
        <button
          className={styles.mobileMenuBtn}
          onClick={() => setSidebarOpen(prev => !prev)}
          aria-label="Toggle filters"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          <span>Filters</span>
        </button>

        <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
          <FilterSidebar
            filters={filters}
            onChange={updateFilters}
            onReset={resetFilters}
            resultCount={filteredProspects.length}
          />
        </aside>

        {sidebarOpen && (
          <div
            className={styles.sidebarOverlay}
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <main className={styles.main}>
          <ProspectGrid
            prospects={filteredProspects}
            searchState={searchState}
            onOpenDrawer={openDrawer}
            onLoadAll={loadAll}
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

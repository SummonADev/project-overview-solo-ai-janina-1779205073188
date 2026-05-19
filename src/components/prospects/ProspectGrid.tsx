import styles from './ProspectGrid.module.css';
import ProspectCard from './ProspectCard';
import { Prospect, SearchState } from '@/types';
import { Search, Loader2, AlertCircle, Building2 } from 'lucide-react';

type ProspectGridProps = {
  prospects: Prospect[];
  searchState: SearchState;
  onOpenDrawer: (prospect: Prospect) => void;
};

export default function ProspectGrid({ prospects, searchState, onOpenDrawer }: ProspectGridProps) {
  if (searchState.isLoading) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.loadingContainer}>
          <Loader2 size={40} className={styles.loadingSpinner} />
          <p className={styles.loadingTitle}>Researching prospects...</p>
          <p className={styles.loadingSubtitle}>
            Searching architecture blogs, LinkedIn, AIA webinars, industry newsletters, and project specifications.
          </p>
          <div className={styles.loadingSteps}>
            <div className={styles.loadingStep}>🔍 Scanning industry sources</div>
            <div className={styles.loadingStep}>🏢 Identifying matching companies</div>
            <div className={styles.loadingStep}>⭐ Scoring by facade relevance</div>
            <div className={styles.loadingStep}>📋 Checking ZAK sponsor history</div>
          </div>
        </div>
      </div>
    );
  }

  if (searchState.error) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.errorContainer}>
          <AlertCircle size={36} className={styles.errorIcon} />
          <p className={styles.errorTitle}>Search Failed</p>
          <p className={styles.errorMessage}>{searchState.error}</p>
          <p className={styles.errorHint}>
            Make sure your Anthropic API key is set as <code>VITE_ANTHROPIC_API_KEY</code> in your <code>.env</code> file.
          </p>
        </div>
      </div>
    );
  }

  if (!searchState.hasSearched) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.welcomeContainer}>
          <div className={styles.welcomeIcon}>
            <Building2 size={48} />
          </div>
          <h2 className={styles.welcomeTitle}>Find Sponsorship Prospects</h2>
          <p className={styles.welcomeSubtitle}>
            Search for building material companies to identify potential sponsors for ZAK World of Facades.
          </p>
          <div className={styles.exampleSearches}>
            <p className={styles.exampleLabel}>Try searching for:</p>
            <div className={styles.exampleTags}>
              {['glass facades', 'metal cladding USA', 'terracotta panels Europe', 'BIPV solar Germany', 'facade hardware fixings', 'curtain wall systems'].map(ex => (
                <span key={ex} className={styles.exampleTag}>{ex}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (prospects.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.noResultsContainer}>
          <Search size={36} className={styles.noResultsIcon} />
          <p className={styles.noResultsTitle}>No results match your filters</p>
          <p className={styles.noResultsSubtitle}>Try adjusting your filter criteria or run a new search.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      <div className={styles.gridHeader}>
        <span className={styles.resultCount}>
          {prospects.length} prospect{prospects.length !== 1 ? 's' : ''} found
        </span>
      </div>
      <div className={styles.cardList}>
        {prospects.map(prospect => (
          <ProspectCard
            key={prospect.id}
            prospect={prospect}
            onOpenDrawer={onOpenDrawer}
          />
        ))}
      </div>
    </div>
  );
}

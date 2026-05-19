import styles from './FilterSidebar.module.css';
import { FilterState, Region, MaterialType, CompanySize, SourceSignal, PastSponsor } from '@/types';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';

type FilterSidebarProps = {
  filters: FilterState;
  onChange: (updates: Partial<FilterState>) => void;
  onReset: () => void;
  resultCount: number;
};

const REGIONS: Region[] = ['North America', 'Europe', 'LATAM', 'Asia-Pacific', 'Middle East'];
const MATERIAL_TYPES: MaterialType[] = [
  'glass', 'metal cladding', 'stone', 'terracotta', 'EIFS/stucco',
  'roofing', 'solar/BIPV', 'sealants/coatings', 'hardware/fixings',
  'software/BIM', 'other'
];
const COMPANY_SIZES: { value: CompanySize; label: string }[] = [
  { value: 'startup', label: 'Startup (<50)' },
  { value: 'mid-market', label: 'Mid-market (50–500)' },
  { value: 'enterprise', label: 'Enterprise (500+)' },
];
const PAST_SPONSOR_OPTIONS: { value: PastSponsor | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'yes', label: 'Yes — past sponsor' },
  { value: 'no', label: 'No — not yet' },
  { value: 'unknown', label: 'Unknown' },
];
const SOURCE_SIGNALS: SourceSignal[] = [
  'LinkedIn', 'press release', 'AIA webinar',
  'project specification', 'industry newsletter', 'event speaker list'
];

function toggleArrayItem<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item];
}

export default function FilterSidebar({ filters, onChange, onReset, resultCount }: FilterSidebarProps) {
  return (
    <div className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <div className={styles.sidebarTitle}>
          <SlidersHorizontal size={16} />
          <span>Filters</span>
        </div>
        <div className={styles.resultBadge}>{resultCount} results</div>
      </div>

      <div className={styles.resetRow}>
        <button className={styles.resetBtn} onClick={onReset}>
          <RotateCcw size={12} />
          Reset all
        </button>
      </div>

      {/* Region */}
      <FilterSection title="Region">
        {REGIONS.map(region => (
          <CheckboxItem
            key={region}
            label={region}
            checked={filters.regions.includes(region)}
            onChange={() => onChange({ regions: toggleArrayItem(filters.regions, region) })}
          />
        ))}
      </FilterSection>

      {/* Country */}
      <FilterSection title="Country">
        <input
          type="text"
          className={styles.textInput}
          placeholder="Filter by country..."
          value={filters.countries[0] || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            onChange({ countries: e.target.value ? [e.target.value] : [] })
          }
        />
      </FilterSection>

      {/* City */}
      <FilterSection title="City">
        <input
          type="text"
          className={styles.textInput}
          placeholder="Filter by city..."
          value={filters.cities[0] || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            onChange({ cities: e.target.value ? [e.target.value] : [] })
          }
        />
      </FilterSection>

      {/* Material Type */}
      <FilterSection title="Material Type">
        {MATERIAL_TYPES.map(mat => (
          <CheckboxItem
            key={mat}
            label={mat.charAt(0).toUpperCase() + mat.slice(1)}
            checked={filters.materialTypes.includes(mat)}
            onChange={() => onChange({ materialTypes: toggleArrayItem(filters.materialTypes, mat) })}
          />
        ))}
      </FilterSection>

      {/* Company Size */}
      <FilterSection title="Company Size">
        {COMPANY_SIZES.map(({ value, label }) => (
          <CheckboxItem
            key={value}
            label={label}
            checked={filters.companySizes.includes(value)}
            onChange={() => onChange({ companySizes: toggleArrayItem(filters.companySizes, value) })}
          />
        ))}
      </FilterSection>

      {/* Past ZAK Sponsor */}
      <FilterSection title="Past ZAK Sponsor">
        <div className={styles.radioGroup}>
          {PAST_SPONSOR_OPTIONS.map(({ value, label }) => (
            <label key={value} className={styles.radioLabel}>
              <input
                type="radio"
                name="pastSponsor"
                value={value}
                checked={filters.pastSponsor === value}
                onChange={() => onChange({ pastSponsor: value })}
                className={styles.radioInput}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Relevance Score */}
      <FilterSection title={`Relevance Score ≥ ${filters.minRelevanceScore}`}>
        <input
          type="range"
          min={1}
          max={10}
          value={filters.minRelevanceScore}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            onChange({ minRelevanceScore: Number(e.target.value) })
          }
          className={styles.rangeInput}
        />
        <div className={styles.rangeLabels}>
          <span>1</span>
          <span>10</span>
        </div>
      </FilterSection>

      {/* Source Signal */}
      <FilterSection title="Source Signal">
        {SOURCE_SIGNALS.map(signal => (
          <CheckboxItem
            key={signal}
            label={signal}
            checked={filters.sourceSignals.includes(signal)}
            onChange={() => onChange({ sourceSignals: toggleArrayItem(filters.sourceSignals, signal) })}
          />
        ))}
      </FilterSection>
    </div>
  );
}

type FilterSectionProps = {
  title: string;
  children: React.ReactNode;
};

function FilterSection({ title, children }: FilterSectionProps) {
  return (
    <div className={styles.section}>
      <div className={styles.sectionTitle}>{title}</div>
      <div className={styles.sectionContent}>{children}</div>
    </div>
  );
}

type CheckboxItemProps = {
  label: string;
  checked: boolean;
  onChange: () => void;
};

function CheckboxItem({ label, checked, onChange }: CheckboxItemProps) {
  return (
    <label className={styles.checkboxLabel}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className={styles.checkboxInput}
      />
      <span className={styles.checkboxText}>{label}</span>
    </label>
  );
}

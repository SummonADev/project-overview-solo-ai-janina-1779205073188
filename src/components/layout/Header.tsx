import { useState } from 'react';
import styles from './Header.module.css';
import { Search, Loader2 } from 'lucide-react';

type HeaderProps = {
  onSearch: (query: string) => void;
  isLoading: boolean;
  query: string;
};

export default function Header({ onSearch, isLoading }: HeaderProps) {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSearch(inputValue.trim());
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <div className={styles.logo}>
          <span className={styles.logoZ}>Z</span>
          <span className={styles.logoAK}>AK</span>
        </div>
        <div className={styles.brandText}>
          <span className={styles.brandName}>ZAK World of Facades</span>
          <span className={styles.brandTagline}>Sponsorship Prospecting Tool</span>
        </div>
      </div>

      <form className={styles.searchForm} onSubmit={handleSubmit}>
        <div className={styles.searchInput}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            value={inputValue}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInputValue(e.target.value)}
            placeholder="Search by material, company type, city, or keyword..."
            disabled={isLoading}
            className={styles.input}
          />
          {isLoading && <Loader2 size={16} className={styles.spinner} />}
        </div>
        <button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          className={styles.searchBtn}
        >
          {isLoading ? 'Searching...' : 'Find Prospects'}
        </button>
      </form>
    </header>
  );
}

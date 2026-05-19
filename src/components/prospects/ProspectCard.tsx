import styles from './ProspectCard.module.css';
import { Prospect, MaterialType } from '@/types';
import { MapPin, Users, Star, ExternalLink, Microscope } from 'lucide-react';
import { getMaterialTagColor, getScoreColor, generateLogoFallback } from '@/lib/utils';
import clsx from 'clsx';

type ProspectCardProps = {
  prospect: Prospect;
  onOpenDrawer: (prospect: Prospect) => void;
};

export default function ProspectCard({ prospect, onOpenDrawer }: ProspectCardProps) {
  const scoreColors = getScoreColor(prospect.relevanceScore);

  return (
    <div className={styles.card}>
      <div className={styles.cardTop}>
        {/* Logo / Avatar */}
        <div className={styles.logoArea}>
          {prospect.logoUrl ? (
            <img
              src={prospect.logoUrl}
              alt={`${prospect.companyName} logo`}
              className={styles.logo}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className={styles.logoFallback}>
              {generateLogoFallback(prospect.companyName)}
            </div>
          )}
        </div>

        {/* Main info */}
        <div className={styles.mainInfo}>
          <div className={styles.nameRow}>
            <h3 className={styles.companyName}>{prospect.companyName}</h3>
            {prospect.pastZakSponsor === 'yes' && (
              <span className={styles.sponsorBadge}>✓ Past ZAK Sponsor</span>
            )}
          </div>

          <div className={styles.metaRow}>
            <span className={styles.meta}>
              <MapPin size={12} />
              {prospect.hqLocation}
            </span>
            <span className={styles.meta}>
              <Users size={12} />
              {prospect.companySizeEstimate || prospect.companySize}
            </span>
          </div>

          <div className={styles.tagsRow}>
            {prospect.materialCategories.map(mat => (
              <MaterialTag key={mat} material={mat} />
            ))}
          </div>
        </div>

        {/* Score */}
        <div
          className={styles.scoreBox}
          style={{
            background: scoreColors.bg,
            color: scoreColors.text,
          }}
        >
          <Star size={12} style={{ opacity: 0.7 }} />
          <span className={styles.scoreNumber}>{prospect.relevanceScore}</span>
          <span className={styles.scoreDenom}>/10</span>
        </div>
      </div>

      <p className={styles.rationale}>
        <span className={styles.rationaleLabel}>Why relevant: </span>
        {prospect.relevanceRationale}
      </p>

      <p className={styles.summary}>{prospect.prospectSummary}</p>

      <div className={styles.cardBottom}>
        <div className={styles.signals}>
          <span className={styles.signalsLabel}>Found via:</span>
          {prospect.sourceSignals.map(signal => (
            <span key={signal} className={styles.signalTag}>{signal}</span>
          ))}
        </div>

        <div className={styles.actions}>
          {prospect.website && (
            <a
              href={prospect.website}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.websiteLink}
            >
              <ExternalLink size={12} />
              Website
            </a>
          )}
          <button
            className={clsx(styles.researchBtn)}
            onClick={() => onOpenDrawer(prospect)}
          >
            <Microscope size={13} />
            Research
          </button>
        </div>
      </div>
    </div>
  );
}

type MaterialTagProps = { material: MaterialType };

function MaterialTag({ material }: MaterialTagProps) {
  const colors = getMaterialTagColor(material);
  return (
    <span
      className={styles.materialTag}
      style={{ background: colors.bg, color: colors.text }}
    >
      {material}
    </span>
  );
}

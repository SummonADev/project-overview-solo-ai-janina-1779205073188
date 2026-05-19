import { useEffect } from 'react';
import styles from './CompanyDrawer.module.css';
import { Prospect } from '@/types';
import {
  X,
  ExternalLink,
  MapPin,
  Users,
  Star,
  Loader2,
  Target,
  TrendingUp,
  CheckCircle2,
  Radio
} from 'lucide-react';
import { getMaterialTagColor, getScoreColor, generateLogoFallback } from '@/lib/utils';
import { MaterialType } from '@/types';

type CompanyDrawerProps = {
  prospect: Prospect;
  onClose: () => void;
  onResearch: (prospect: Prospect) => void;
  isResearching: boolean;
};

export default function CompanyDrawer({ prospect, onClose, onResearch, isResearching }: CompanyDrawerProps) {
  const scoreColors = getScoreColor(prospect.relevanceScore);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Prevent body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const hasProfile = Boolean(prospect.fullProfile);
  const isError = hasProfile && prospect.fullProfile?.startsWith('Error');

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} />
      <div className={styles.drawer} role="dialog" aria-modal="true">
        {/* Drawer Header */}
        <div className={styles.drawerHeader}>
          <div className={styles.headerLeft}>
            <div className={styles.headerLogo}>
              {generateLogoFallback(prospect.companyName)}
            </div>
            <div>
              <h2 className={styles.drawerTitle}>{prospect.companyName}</h2>
              <div className={styles.headerMeta}>
                <span><MapPin size={11} /> {prospect.hqLocation}</span>
                <span><Users size={11} /> {prospect.companySizeEstimate || prospect.companySize}</span>
              </div>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close drawer">
            <X size={20} />
          </button>
        </div>

        <div className={styles.drawerBody}>
          {/* Badges row */}
          <div className={styles.badgesRow}>
            <div
              className={styles.scorePill}
              style={{ background: scoreColors.bg, color: scoreColors.text }}
            >
              <Star size={13} />
              <span>{prospect.relevanceScore}/10 Relevance</span>
            </div>
            {prospect.pastZakSponsor === 'yes' && (
              <span className={styles.sponsorBadge}>✓ Past ZAK Sponsor</span>
            )}
            {prospect.website && (
              <a
                href={prospect.website}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.websiteLink}
              >
                <ExternalLink size={12} /> Visit Website
              </a>
            )}
          </div>

          {/* Material tags */}
          <div className={styles.tagsRow}>
            {prospect.materialCategories.map(mat => (
              <MaterialTagPill key={mat} material={mat} />
            ))}
          </div>

          {/* Source signals */}
          <div className={styles.signalsSection}>
            <div className={styles.sectionLabel}>
              <Radio size={13} /> Source Signals
            </div>
            <div className={styles.signalsList}>
              {prospect.sourceSignals.map(s => (
                <span key={s} className={styles.signalChip}>{s}</span>
              ))}
            </div>
          </div>

          {/* Prospect summary */}
          <div className={styles.summarySection}>
            <div className={styles.sectionLabel}>
              <Target size={13} /> Prospect Summary
            </div>
            <p className={styles.summaryText}>{prospect.prospectSummary}</p>
            <p className={styles.rationaleText}>
              <strong>Relevance rationale:</strong> {prospect.relevanceRationale}
            </p>
            {prospect.recentActivity && (
              <p className={styles.activityText}>
                <TrendingUp size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
                <strong>Recent activity:</strong> {prospect.recentActivity}
              </p>
            )}
          </div>

          {/* AI Research Section */}
          <div className={styles.profileSection}>
            <div className={styles.profileSectionHeader}>
              <div className={styles.sectionLabel}>
                <CheckCircle2 size={13} /> Full AI Profile & Talking Points
              </div>
              {!hasProfile && (
                <button
                  className={styles.generateBtn}
                  onClick={() => onResearch(prospect)}
                  disabled={isResearching}
                >
                  {isResearching ? (
                    <><Loader2 size={13} className={styles.btnSpinner} /> Generating...</>
                  ) : (
                    '🔬 Generate Full Profile'
                  )}
                </button>
              )}
            </div>

            {isResearching && !hasProfile && (
              <div className={styles.researchingState}>
                <Loader2 size={24} className={styles.researchSpinner} />
                <p>Conducting deep research on {prospect.companyName}...</p>
                <p className={styles.researchSubtext}>Searching web sources for company profile and sponsorship insights</p>
              </div>
            )}

            {hasProfile && !isError && (
              <div className={styles.profileContent}>
                <div className={styles.profileText}>
                  {prospect.fullProfile?.split('\n\n').map((para, i) => (
                    <p key={i} className={styles.profilePara}>{para}</p>
                  ))}
                </div>

                {prospect.talkingPoints && prospect.talkingPoints.length > 0 && (
                  <div className={styles.talkingPoints}>
                    <div className={styles.talkingPointsTitle}>💼 Sponsorship Talking Points</div>
                    <ol className={styles.talkingPointsList}>
                      {prospect.talkingPoints.map((point, i) => (
                        <li key={i} className={styles.talkingPoint}>{point}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}

            {isError && (
              <div className={styles.profileError}>
                <p>{prospect.fullProfile}</p>
                <button
                  className={styles.retryBtn}
                  onClick={() => onResearch({ ...prospect, fullProfile: undefined, talkingPoints: undefined })}
                >
                  Retry
                </button>
              </div>
            )}

            {!hasProfile && !isResearching && (
              <div className={styles.generatePrompt}>
                <p>Click <strong>Generate Full Profile</strong> to get a detailed AI-researched company profile, market positioning analysis, and personalised sponsorship talking points.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

type MaterialTagPillProps = { material: MaterialType };

function MaterialTagPill({ material }: MaterialTagPillProps) {
  const colors = getMaterialTagColor(material);
  return (
    <span
      style={{ background: colors.bg, color: colors.text }}
      className={styles.materialTag}
    >
      {material}
    </span>
  );
}

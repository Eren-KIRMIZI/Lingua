import { useEffect, useMemo, useState } from 'react';
import {
  BookMarked, MessageCircle, BookOpenText, PenLine, Headphones,
  AlertCircle, Compass, Layers3, ArrowRight,
} from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { CEFRLevel, LEVELS } from '../../core/types';
import {
  loadGrammarDataset, loadListeningDataset, loadMistakesDataset,
  loadReadingDataset, loadSpeakingDataset, loadWritingDataset,
} from '../../core/datasetLoaders';
import { useStore } from '../../core/store';
import { LevelBadge, TopBar } from '../../shared/ui';

/** Approved curriculum path sizes from docs/CURRICULUM_SPEC.md (P8). */
const PATH_COUNTS: Record<CEFRLevel, number> = {
  A1: 1247, A2: 1788, B1: 3021, B2: 3439, C1: 5350, C2: 7500,
};

type Counts = Record<CEFRLevel, Record<string, number>>;

const EMPTY_COUNTS: Counts = Object.fromEntries(
  LEVELS.map((level) => [level, {}]),
) as Counts;

export default function LevelRoadmapScreen() {
  const { t } = useI18n();
  const { push, back } = useNav();
  const currentLevel = useStore((s) => s.settings.currentLevel);
  const [counts, setCounts] = useState<Counts>(EMPTY_COUNTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    void Promise.all([
      loadGrammarDataset(), loadSpeakingDataset(), loadReadingDataset(),
      loadWritingDataset(), loadListeningDataset(), loadMistakesDataset(),
    ]).then(([grammar, speaking, reading, writing, listening, mistakes]) => {
      if (!alive) return;
      const next = {} as Counts;
      for (const level of LEVELS) {
        next[level] = {
          grammar: (grammar?.lessons ?? []).filter((x) => x.level === level).length,
          speaking: (speaking?.lessons ?? []).filter((x) => x.level === level).length,
          reading: (reading?.texts ?? []).filter((x) => x.level === level).length,
          writing: (writing?.tasks ?? []).filter((x) => x.level === level).length,
          listening: (listening?.items ?? []).filter((x) => x.level === level).length,
          mistakes: (mistakes?.mistakes ?? []).filter((x) => x.level === level).length,
          vocab: PATH_COUNTS[level],
        };
      }
      setCounts(next);
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  const totalByLevel = useMemo(() => {
    const out: Record<CEFRLevel, number> = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 };
    for (const level of LEVELS) {
      out[level] = Object.values(counts[level] ?? {}).reduce((sum, n) => sum + n, 0);
    }
    return out;
  }, [counts]);

  const moduleLinks = (level: CEFRLevel) => [
    { key: 'grammar', icon: BookMarked, route: { name: 'grammar' } as const },
    { key: 'speaking', icon: MessageCircle, route: { name: 'speaking' } as const },
    { key: 'reading', icon: BookOpenText, route: { name: 'reading' } as const },
    { key: 'writing', icon: PenLine, route: { name: 'writing' } as const },
    { key: 'listening', icon: Headphones, route: { name: 'listening' } as const },
    { key: 'mistakes', icon: AlertCircle, route: { name: 'mistakes' } as const },
  ];

  return (
    <div className="screen">
      <TopBar title={t('roadmap.title')} icon={<Layers3 size={19} />} onBack={back} />
      <div className="screen-body">
        <div className="reading-intro">
          <div className="reading-intro-icon"><Layers3 size={22} /></div>
          <div>
            <h2>{t('roadmap.subtitle')}</h2>
            <p>{t('roadmap.intro')}</p>
          </div>
        </div>

        <div className="roadmap-legend">
          <span>{t('roadmap.legendWords')}</span>
          <span>{t('roadmap.legendModules')}</span>
        </div>

        {loading ? <p className="modal-desc">{t('common.loading')}</p> : null}

        <div className="roadmap-list">
          {LEVELS.map((level) => (
            <section key={level} className={`roadmap-card level-border-${level.toLowerCase()}`}>
              <div className="roadmap-head">
                <LevelBadge level={level} solid />
                <div className="roadmap-head-text">
                  <h2>{t(`roadmap.levels.${level}`)}</h2>
                  <span>{t(`roadmap.descriptions.${level}`)}</span>
                </div>
                {currentLevel === level ? <span className="chip green">{t('roadmap.current')}</span> : null}
              </div>

              <div className="roadmap-stats">
                <span className="roadmap-stat vocab"><strong>{counts[level]?.vocab ?? PATH_COUNTS[level]}</strong> {t('roadmap.words')}</span>
                {moduleLinks(level).map(({ key, icon: Icon }) => (
                  <span key={key} className="roadmap-stat">
                    <Icon size={13} /> <strong>{counts[level]?.[key] ?? 0}</strong> {t(`topics.${key}`)}
                  </span>
                ))}
              </div>

              <div className="roadmap-actions">
                {moduleLinks(level).map(({ key, icon: Icon, route }) => (
                  <button key={key} className="roadmap-action" onClick={() => push(route)}>
                    <Icon size={14} /> {t(`topics.${key}`)} <ArrowRight size={13} />
                  </button>
                ))}
                <button
                  className="roadmap-action pack"
                  onClick={() => push({ name: 'topicPack', level })}
                >
                  <Compass size={14} /> {t('roadmap.topicPack')} <ArrowRight size={13} />
                </button>
              </div>

              <div className="roadmap-foot">{totalByLevel[level]} {t('roadmap.items')}</div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

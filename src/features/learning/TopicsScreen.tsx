import { useEffect, useMemo, useState } from 'react';
import { Compass, Filter } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { CEFRLevel, LEVELS } from '../../core/types';
import {
  loadGrammarDataset, loadListeningDataset, loadReadingDataset, loadSpeakingDataset, loadWritingDataset,
} from '../../core/datasetLoaders';
import { LevelBadge, TopBar } from '../../shared/ui';

type ModuleRoute = 'grammar' | 'speaking' | 'reading' | 'writing' | 'listening';

interface TopicEntry {
  label: string;
  route: ModuleRoute;
  count: number;
}

interface TopicBuckets {
  [level: string]: Map<string, TopicEntry>;
}

function add(buckets: TopicBuckets, level: string, label: string, route: ModuleRoute) {
  const key = `${route}:${label}`;
  const map = buckets[level] ?? new Map<string, TopicEntry>();
  const existing = map.get(key);
  map.set(key, { label, route, count: (existing?.count ?? 0) + 1 });
  buckets[level] = map;
}

export default function TopicsScreen() {
  const { t } = useI18n();
  const { push, back } = useNav();
  const [buckets, setBuckets] = useState<TopicBuckets>({});
  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState<CEFRLevel | 'all'>('all');

  useEffect(() => {
    let alive = true;
    void Promise.all([
      loadGrammarDataset(), loadSpeakingDataset(), loadReadingDataset(), loadWritingDataset(), loadListeningDataset(),
    ]).then(([grammar, speaking, reading, writing, listening]) => {
      if (!alive) return;
      const next: TopicBuckets = {};
      for (const lesson of grammar?.lessons ?? []) add(next, lesson.level, lesson.category, 'grammar');
      for (const lesson of speaking?.lessons ?? []) add(next, lesson.level, lesson.category, 'speaking');
      for (const text of reading?.texts ?? []) add(next, text.level, text.topic, 'reading');
      for (const task of writing?.tasks ?? []) add(next, task.level, task.topic, 'writing');
      for (const item of listening?.items ?? []) add(next, item.level, item.topic, 'listening');
      setBuckets(next);
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  const visibleLevels = useMemo(
    () => (level === 'all' ? LEVELS : [level]),
    [level],
  );

  return (
    <div className="screen">
      <TopBar title={t('topics.title')} icon={<Compass size={19} />} onBack={back} />
      <div className="screen-body">
        <div className="reading-intro">
          <div className="reading-intro-icon"><Compass size={22} /></div>
          <div>
            <h2>{t('topics.subtitle')}</h2>
            <p>{t('topics.intro')}</p>
          </div>
        </div>

        <div className="reading-filter">
          <span className="reading-filter-label"><Filter size={14} /> {t('topics.levelFilter')}</span>
          <div className="reading-levels">
            <button className={`chip ${level === 'all' ? 'on' : ''}`} onClick={() => setLevel('all')}>{t('common.all')}</button>
            {LEVELS.map((l) => (
              <button key={l} className={`chip level-${l.toLowerCase()} ${level === l ? 'on' : ''}`} onClick={() => setLevel(l)}>{l}</button>
            ))}
          </div>
        </div>

        {loading ? <p className="modal-desc">{t('common.loading')}</p> : null}
        {!loading && visibleLevels.every((l) => (buckets[l]?.size ?? 0) === 0) ? <p className="modal-desc">{t('topics.empty')}</p> : null}

        {visibleLevels.map((l) => {
          const entries = [...(buckets[l]?.values() ?? [])].sort((a, b) => a.label.localeCompare(b.label));
          if (entries.length === 0) return null;
          return (
            <section key={l} className="topics-section">
              <div className="topics-head"><LevelBadge level={l} solid /><span>{entries.length} {t('topics.count')}</span></div>
              <div className="topics-grid">
                {entries.map((entry) => (
                  <button key={`${entry.route}:${entry.label}`} className="topic-card" onClick={() => push({ name: 'topicPack', level: l, topic: entry.label })}>
                    <span className="topic-label">{entry.label}</span>
                    <span className="topic-meta">{t(`topics.${entry.route}`)} · {entry.count}</span>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Filter, Headphones } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { LEVELS, Level } from '../../core/types';
import { loadListeningDataset, ListeningItem } from '../../core/datasetLoaders';
import { useStore } from '../../core/store';
import { LevelBadge, TopBar } from '../../shared/ui';

export default function ListeningLibraryScreen() {
  const { t } = useI18n();
  const { push, back } = useNav();
  const currentLevel = useStore((s) => s.settings.currentLevel);
  const completed = useStore((s) => s.completedLessonIds);
  const [items, setItems] = useState<ListeningItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState<Level | 'all'>(currentLevel);

  useEffect(() => {
    let alive = true;
    void loadListeningDataset().then((ds) => {
      if (alive) {
        setItems(ds?.items ?? []);
        setLoading(false);
      }
    });
    return () => { alive = false; };
  }, []);

  const visible = useMemo(
    () => (level === 'all' ? items : items.filter((item) => item.level === level)),
    [items, level],
  );

  return (
    <div className="screen">
      <TopBar title={t('listening.title')} icon={<Headphones size={19} />} onBack={back} />
      <div className="screen-body">
        <div className="reading-intro">
          <div className="reading-intro-icon"><Headphones size={22} /></div>
          <div>
            <h2>{t('listening.subtitle')}</h2>
            <p>{t('listening.intro')}</p>
          </div>
        </div>

        <div className="reading-filter">
          <span className="reading-filter-label"><Filter size={14} /> {t('listening.levelFilter')}</span>
          <div className="reading-levels">
            <button className={`chip ${level === 'all' ? 'on' : ''}`} onClick={() => setLevel('all')}>{t('common.all')}</button>
            {LEVELS.map((l) => (
              <button key={l} className={`chip level-${l.toLowerCase()} ${level === l ? 'on' : ''}`} onClick={() => setLevel(l)}>{l}</button>
            ))}
          </div>
        </div>

        {loading ? <p className="modal-desc">{t('common.loading')}</p> : null}
        {!loading && visible.length === 0 ? <p className="modal-desc">{t('listening.empty')}</p> : null}

        <div className="reading-grid">
          {visible.map((item) => (
            <button
              key={item.id}
              className={`reading-card level-border-${item.level.toLowerCase()}`}
              onClick={() => push({ name: 'listeningDetail', id: item.id })}
            >
              <div className="reading-card-top">
                <LevelBadge level={item.level} solid />
                {completed.includes(item.id) ? <span className="reading-done"><CheckCircle2 size={16} /> {t('reading.completed')}</span> : null}
              </div>
              <h3>{item.title}</h3>
              <p className="reading-card-tr">{item.titleTr}</p>
              <div className="reading-card-meta">
                <span>{item.topic}</span>
                <span><Headphones size={13} /> {item.questions.length} {t('listening.questionsShort')}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

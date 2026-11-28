import { useEffect, useMemo, useState } from 'react';
import { BookOpenText, CheckCircle2, Clock3, Filter } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { LEVELS, Level } from '../../core/types';
import { loadReadingDataset, ReadingText } from '../../core/datasetLoaders';
import { useStore } from '../../core/store';
import { LevelBadge, TopBar } from '../../shared/ui';

export default function ReadingLibraryScreen() {
  const { t } = useI18n();
  const { push, back } = useNav();
  const currentLevel = useStore((s) => s.settings.currentLevel);
  const completed = useStore((s) => s.completedLessonIds);
  const [texts, setTexts] = useState<ReadingText[]>([]);
  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState<Level | 'all'>(currentLevel);

  useEffect(() => {
    let alive = true;
    void loadReadingDataset().then((ds) => {
      if (alive) {
        setTexts(ds?.texts ?? []);
        setLoading(false);
      }
    });
    return () => { alive = false; };
  }, []);

  const visible = useMemo(
    () => (level === 'all' ? texts : texts.filter((x) => x.level === level)),
    [texts, level],
  );

  return (
    <div className="screen">
      <TopBar title={t('reading.title')} icon={<BookOpenText size={19} />} onBack={back} />
      <div className="screen-body">
        <div className="reading-intro">
          <div className="reading-intro-icon"><BookOpenText size={22} /></div>
          <div>
            <h2>{t('reading.subtitle')}</h2>
            <p>{t('reading.intro')}</p>
          </div>
        </div>

        <div className="reading-filter">
          <span className="reading-filter-label"><Filter size={14} /> {t('reading.levelFilter')}</span>
          <div className="reading-levels">
            <button className={`chip ${level === 'all' ? 'on' : ''}`} onClick={() => setLevel('all')}>{t('common.all')}</button>
            {LEVELS.map((l) => (
              <button key={l} className={`chip level-${l.toLowerCase()} ${level === l ? 'on' : ''}`} onClick={() => setLevel(l)}>{l}</button>
            ))}
          </div>
        </div>

        {loading ? <p className="modal-desc">{t('common.loading')}</p> : null}
        {!loading && visible.length === 0 ? <p className="modal-desc">{t('reading.empty')}</p> : null}

        <div className="reading-grid">
          {visible.map((text) => {
            const done = completed.includes(text.id);
            return (
              <button key={text.id} className={`reading-card level-border-${text.level.toLowerCase()}`} onClick={() => push({ name: 'readingDetail', id: text.id })}>
                <div className="reading-card-top">
                  <LevelBadge level={text.level} solid />
                  {done ? <span className="reading-done"><CheckCircle2 size={16} /> {t('reading.completed')}</span> : null}
                </div>
                <h3>{text.title}</h3>
                <p className="reading-card-tr">{text.titleTr}</p>
                <div className="reading-card-meta">
                  <span>{text.topic}</span>
                  <span><Clock3 size={13} /> {text.minutes} {t('reading.minutes')}</span>
                  <span>{text.focusWords.length} {t('reading.words')}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

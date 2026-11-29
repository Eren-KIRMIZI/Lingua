import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Filter, PenLine } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { LEVELS, Level } from '../../core/types';
import { loadWritingDataset, WritingTask } from '../../core/datasetLoaders';
import { useStore } from '../../core/store';
import { LevelBadge, TopBar } from '../../shared/ui';

export default function WritingLibraryScreen() {
  const { t } = useI18n();
  const { push, back } = useNav();
  const currentLevel = useStore((s) => s.settings.currentLevel);
  const completed = useStore((s) => s.completedLessonIds);
  const [tasks, setTasks] = useState<WritingTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [level, setLevel] = useState<Level | 'all'>(currentLevel);

  useEffect(() => {
    let alive = true;
    void loadWritingDataset().then((ds) => {
      if (alive) {
        setTasks(ds?.tasks ?? []);
        setLoading(false);
      }
    });
    return () => { alive = false; };
  }, []);

  const visible = useMemo(
    () => (level === 'all' ? tasks : tasks.filter((item) => item.level === level)),
    [tasks, level],
  );

  return (
    <div className="screen">
      <TopBar title={t('writing.title')} icon={<PenLine size={19} />} onBack={back} />
      <div className="screen-body">
        <div className="reading-intro">
          <div className="reading-intro-icon"><PenLine size={22} /></div>
          <div>
            <h2>{t('writing.subtitle')}</h2>
            <p>{t('writing.intro')}</p>
          </div>
        </div>

        <div className="reading-filter">
          <span className="reading-filter-label"><Filter size={14} /> {t('writing.levelFilter')}</span>
          <div className="reading-levels">
            <button className={`chip ${level === 'all' ? 'on' : ''}`} onClick={() => setLevel('all')}>{t('common.all')}</button>
            {LEVELS.map((l) => (
              <button key={l} className={`chip level-${l.toLowerCase()} ${level === l ? 'on' : ''}`} onClick={() => setLevel(l)}>{l}</button>
            ))}
          </div>
        </div>

        {loading ? <p className="modal-desc">{t('common.loading')}</p> : null}
        {!loading && visible.length === 0 ? <p className="modal-desc">{t('writing.empty')}</p> : null}

        <div className="reading-grid">
          {visible.map((task) => (
            <button
              key={task.id}
              className={`reading-card level-border-${task.level.toLowerCase()}`}
              onClick={() => push({ name: 'writingDetail', id: task.id })}
            >
              <div className="reading-card-top">
                <LevelBadge level={task.level} solid />
                {completed.includes(task.id) ? <span className="reading-done"><CheckCircle2 size={16} /> {t('reading.completed')}</span> : null}
              </div>
              <h3>{task.title}</h3>
              <p className="reading-card-tr">{task.titleTr}</p>
              <div className="reading-card-meta">
                <span>{task.topic}</span>
                <span><PenLine size={13} /> ~{task.targetWords} {t('writing.words')}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

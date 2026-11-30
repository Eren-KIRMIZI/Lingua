import { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, Filter } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { useStore } from '../../core/store';
import { CEFRLevel, LEVELS, type CanDoStatus } from '../../core/types';
import { loadCandoDataset, type CandoDescriptor } from '../../core/datasetLoaders';
import { LevelBadge, TopBar } from '../../shared/ui';

const STATUSES: CanDoStatus[] = ['notYet', 'developing', 'confident'];

export default function CanDoScreen() {
  const { t, lang } = useI18n();
  const { back } = useNav();
  const currentLevel = useStore((s) => s.settings.currentLevel);
  const selections = useStore((s) => s.canDoSelfAssessment);
  const setCanDoStatus = useStore((s) => s.setCanDoStatus);
  const [descriptors, setDescriptors] = useState<CandoDescriptor[]>([]);
  const [level, setLevel] = useState<CEFRLevel | 'all'>(currentLevel ?? 'all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    void loadCandoDataset().then((dataset) => {
      if (!alive) return;
      setDescriptors(dataset?.descriptors ?? []);
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  const visible = useMemo(
    () => descriptors.filter((item) => level === 'all' || item.level === level),
    [descriptors, level],
  );
  const marked = visible.filter((item) => Boolean(selections[item.id])).length;

  return (
    <div className="screen">
      <TopBar title={t('canDo.title')} icon={<BadgeCheck size={19} />} onBack={back} />
      <div className="screen-body">
        <div className="reading-intro">
          <div className="reading-intro-icon"><BadgeCheck size={22} /></div>
          <div>
            <h2>{t('canDo.subtitle')}</h2>
            <p>{t('canDo.intro')}</p>
          </div>
        </div>

        <div className="reading-filter">
          <span className="reading-filter-label"><Filter size={14} /> {t('canDo.levelFilter')}</span>
          <div className="reading-levels">
            <button className={`chip ${level === 'all' ? 'on' : ''}`} onClick={() => setLevel('all')}>{t('common.all')}</button>
            {LEVELS.map((l) => (
              <button key={l} className={`chip level-${l.toLowerCase()} ${level === l ? 'on' : ''}`} onClick={() => setLevel(l)}>{l}</button>
            ))}
          </div>
        </div>

        {visible.length > 0 ? (
          <div className="cando-progress">{t('canDo.progress', { n: marked, total: visible.length })}</div>
        ) : null}

        {loading ? <p className="modal-desc">{t('common.loading')}</p> : null}
        {!loading && visible.length === 0 ? <p className="modal-desc">{t('canDo.empty')}</p> : null}

        {visible.map((item) => {
          const selected = selections[item.id];
          return (
            <section className="cando-card" key={item.id}>
              <div className="cando-head">
                <span className="cando-skill">{t(`canDo.skills.${item.skill}`)}</span>
                <LevelBadge level={item.level} />
              </div>
              <strong className="cando-text">{lang === 'en' ? item.descriptorEn : item.descriptorTr}</strong>
              <span className="cando-alt">{lang === 'en' ? item.descriptorTr : item.descriptorEn}</span>
              <p className="cando-reflection">{lang === 'en' ? item.reflectionEn : item.reflectionTr}</p>
              <div className="cando-statuses">
                {STATUSES.map((status) => (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={selected === status}
                    className={`chip ${selected === status ? 'on' : ''}`}
                    onClick={() => setCanDoStatus(item.id, status)}
                  >
                    {t(`canDo.statuses.${status}`)}
                  </button>
                ))}
              </div>
            </section>
          );
        })}

        <p className="pack-note">{t('canDo.note')}</p>
      </div>
    </div>
  );
}

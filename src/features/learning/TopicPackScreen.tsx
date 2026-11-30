import { useEffect, useMemo, useState } from 'react';
import { Compass, ArrowRight, Layers3 } from 'lucide-react';
import { useNav, Route } from '../../app/navigation';
import { useI18n } from '../../localization';
import { CEFRLevel } from '../../core/types';
import {
  loadGrammarDataset, loadListeningDataset, loadReadingDataset, loadSpeakingDataset,
  loadThemesDataset, loadWritingDataset, type Theme, type ThemeModule,
} from '../../core/datasetLoaders';
import { LevelBadge, TopBar } from '../../shared/ui';

type ModuleKey = ThemeModule;

function routeFor(module: ThemeModule, id: string): Route {
  switch (module) {
    case 'grammar': return { name: 'grammar', lessonId: id };
    case 'speaking': return { name: 'speaking', lessonId: id };
    case 'reading': return { name: 'readingDetail', id };
    case 'writing': return { name: 'writingDetail', id };
    case 'listening': return { name: 'listeningDetail', id };
  }
}

interface PackItem {
  id: string;
  module: ModuleKey;
  topic: string;
  title: string;
  titleTr: string;
  objective?: string;
  route: Route;
}

export default function TopicPackScreen(
  { level, topic, themeId }: { level: CEFRLevel; topic?: string; themeId?: string },
) {
  const { t, lang } = useI18n();
  const { push, back } = useNav();
  const [items, setItems] = useState<PackItem[]>([]);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    void Promise.all([
      loadGrammarDataset(), loadSpeakingDataset(), loadReadingDataset(),
      loadWritingDataset(), loadListeningDataset(), loadThemesDataset(),
    ]).then(([grammar, speaking, reading, writing, listening, themeData]) => {
      if (!alive) return;
      const selectedTheme = themeId
        ? (themeData?.themes ?? []).find((item) => item.id === themeId && item.level === level) ?? null
        : null;
      setTheme(selectedTheme);
      const next: PackItem[] = [];
      for (const lesson of (grammar?.lessons ?? []).filter((x) => x.level === level)) {
        next.push({
          id: lesson.id, module: 'grammar', topic: lesson.category,
          title: lesson.title, titleTr: lesson.titleTr, objective: lesson.learningObjectiveTr,
          route: { name: 'grammar', lessonId: lesson.id },
        });
      }
      for (const lesson of (speaking?.lessons ?? []).filter((x) => x.level === level)) {
        next.push({
          id: lesson.id, module: 'speaking', topic: lesson.category,
          title: lesson.title, titleTr: lesson.titleTr, objective: lesson.learningObjectiveTr,
          route: { name: 'speaking', lessonId: lesson.id },
        });
      }
      for (const text of (reading?.texts ?? []).filter((x) => x.level === level)) {
        next.push({
          id: text.id, module: 'reading', topic: text.topic,
          title: text.title, titleTr: text.titleTr,
          route: { name: 'readingDetail', id: text.id },
        });
      }
      for (const task of (writing?.tasks ?? []).filter((x) => x.level === level)) {
        next.push({
          id: task.id, module: 'writing', topic: task.topic,
          title: task.title, titleTr: task.titleTr, objective: task.learningObjectiveTr,
          route: { name: 'writingDetail', id: task.id },
        });
      }
      for (const item of (listening?.items ?? []).filter((x) => x.level === level)) {
        next.push({
          id: item.id, module: 'listening', topic: item.topic,
          title: item.title, titleTr: item.titleTr, objective: item.learningObjectiveTr,
          route: { name: 'listeningDetail', id: item.id },
        });
      }
      if (selectedTheme) {
        next.length = 0;
        for (const link of selectedTheme.items) {
          next.push({
            id: link.id, module: link.module, topic: link.topic,
            title: link.title, titleTr: link.titleTr,
            objective: link.learningObjectiveTr || undefined,
            route: routeFor(link.module, link.id),
          });
        }
      }
      setItems(next);
      setLoading(false);
    });
    return () => { alive = false; };
  }, [level, themeId]);

  const groups = useMemo(() => {
    const filtered = theme ? items : (topic ? items.filter((item) => item.topic === topic) : items);
    const map = new Map<string, PackItem[]>();
    for (const item of filtered) {
      const key = theme ? t(`topics.${item.module}`) : item.topic;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [items, topic, theme, t]);

  const title = theme
    ? (lang === 'en' ? theme.title : theme.titleTr)
    : topic ?? t('topicPack.allTopics');
  const intro = theme
    ? (lang === 'en' ? theme.objectiveEn : `${theme.summaryTr} ${theme.objectiveTr}`)
    : t('topicPack.intro');
  const note = theme ? t('themePack.note') : t('topicPack.note');

  return (
    <div className="screen">
      <TopBar title={t(theme ? 'themePack.title' : 'topicPack.title')} icon={<Compass size={19} />} onBack={back} />
      <div className="screen-body">
        <div className="reading-intro">
          <div className="reading-intro-icon"><Compass size={22} /></div>
          <div>
            <h2>{title}</h2>
            <p>{intro}</p>
          </div>
        </div>

        <div className="pack-head">
          <LevelBadge level={level} solid />
          <span>{groups.reduce((sum, [, list]) => sum + list.length, 0)} {t('topicPack.items')}</span>
          <button className="chip" onClick={() => push({ name: 'levelRoadmap' })}>
            <Layers3 size={13} /> {t('roadmap.title')}
          </button>
        </div>

        {loading ? <p className="modal-desc">{t('common.loading')}</p> : null}
        {!loading && groups.length === 0 ? <p className="modal-desc">{t('topicPack.empty')}</p> : null}

        {groups.map(([label, list]) => (
          <section key={label} className="pack-section">
            <div className="pack-section-head">
              <h2>{label}</h2>
              <span>{list.length} {t('topicPack.items')}</span>
            </div>
            <div className="pack-list">
              {list.map((item) => (
                <button key={`${item.module}:${item.id}`} className="pack-card" onClick={() => push(item.route)}>
                  <span className={`pack-module ${item.module}`}>{t(`topics.${item.module}`)}</span>
                  <span className="pack-card-body">
                    <strong>{item.title}</strong>
                    <span className="pack-card-tr">{item.titleTr}</span>
                    {item.objective ? <span className="pack-objective">{item.objective}</span> : null}
                  </span>
                  <ArrowRight size={15} className="pack-arrow" />
                </button>
              ))}
            </div>
          </section>
        ))}

        <p className="pack-note">{note}</p>
      </div>
    </div>
  );
}

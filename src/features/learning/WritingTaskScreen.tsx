import { useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, Eye, EyeOff, ListChecks, PenLine } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { useStore } from '../../core/store';
import { loadWritingDataset, WritingTask } from '../../core/datasetLoaders';
import { buildLookupIndex, lookupToken } from '../../core/wordLookup';
import { LevelBadge, TopBar } from '../../shared/ui';
import { toast } from '../../shared/toastStore';

export default function WritingTaskScreen({ id }: { id: string }) {
  const { t } = useI18n();
  const { push, back } = useNav();
  const words = useStore((s) => s.words);
  const markLessonCompleted = useStore((s) => s.markLessonCompleted);
  const completed = useStore((s) => s.completedLessonIds);
  const [task, setTask] = useState<WritingTask | null>(null);
  const [checked, setChecked] = useState<number[]>([]);
  const [showModel, setShowModel] = useState(false);

  useEffect(() => {
    let alive = true;
    void loadWritingDataset().then((ds) => {
      if (alive) setTask(ds?.tasks.find((item) => item.id === id) ?? null);
    });
    return () => { alive = false; };
  }, [id]);

  const lookup = useMemo(() => buildLookupIndex(words), [words]);

  if (!task) {
    return (
      <div className="screen">
        <TopBar title={t('writing.title')} onBack={back} />
        <div className="screen-body"><p className="modal-desc">{t('common.loading')}</p></div>
      </div>
    );
  }

  const toggle = (index: number) => {
    setChecked((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]));
  };

  const finish = () => {
    if (checked.length !== task.checklistTr.length) {
      toast(t('writing.checkAllFirst'), 'info');
      return;
    }
    markLessonCompleted(task.id, { correct: checked.length, total: task.checklistTr.length });
  };

  return (
    <div className={`screen writing-screen level-border-${task.level.toLowerCase()}`}>
      <TopBar
        title={t('writing.title')}
        onBack={back}
        right={<button className="topbar-btn" onClick={() => setShowModel((v) => !v)} aria-label={t('writing.modelAnswer')}>
          {showModel ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>}
      />
      <div className="screen-body write-body">
        <div className="write-head">
          <div className="read-head-top">
            <LevelBadge level={task.level} solid />
            <span className="read-topic">{task.topic}</span>
            {completed.includes(task.id) ? <CheckCircle2 className="read-done" size={17} /> : null}
          </div>
          <h1>{task.title}</h1>
          <p className="read-head-tr">{task.titleTr}</p>
          <p className="read-hint">{t('writing.noAutoScore')}</p>
        </div>

        <section className="write-section">
          <h2>{t('writing.prompt')}</h2>
          <p className="write-prompt">{task.promptTr}</p>
          <p className="write-target">{t('writing.target', { n: task.targetWords })}</p>
        </section>

        <section className="write-section">
          <h2>{t('writing.plan')}</h2>
          <ol className="write-steps">
            {task.structureTr.map((step, i) => <li key={i}>{step}</li>)}
          </ol>
        </section>

        <section className="write-section">
          <h2><ListChecks size={16} /> {t('writing.selfCheck')}</h2>
          <div className="write-checklist">
            {task.checklistTr.map((item, i) => (
              <button
                key={i}
                className={`write-check ${checked.includes(i) ? 'on' : ''}`}
                onClick={() => toggle(i)}
                aria-pressed={checked.includes(i)}
              >
                <span className={`mini-cb ${checked.includes(i) ? 'on' : ''}`}>
                  {checked.includes(i) ? <Check size={11} strokeWidth={3.2} /> : null}
                </span>
                {item}
              </button>
            ))}
          </div>
          <button className="btn primary sm" onClick={finish} disabled={completed.includes(task.id)}>
            <CheckCircle2 size={15} /> {completed.includes(task.id) ? t('reading.completed') : t('writing.finish')}
          </button>
        </section>

        <section className="write-section">
          <h2>{t('writing.focusWords')}</h2>
          <div className="read-chips">
            {task.focusWords.map((fw) => (
              <span key={fw} className="chip">
                {fw}{lookupToken(lookup, fw) ? <Check size={12} /> : null}
              </span>
            ))}
          </div>
        </section>

        {task.focusGrammar.length > 0 ? (
          <section className="write-section">
            <h2>{t('reading.focusGrammar')}</h2>
            <div className="read-chips">
              {task.focusGrammar.map((gid) => (
                <button key={gid} className="chip" onClick={() => push({ name: 'grammar', lessonId: gid })}>{gid}</button>
              ))}
            </div>
          </section>
        ) : null}

        {showModel ? (
          <section className="write-section write-model">
            <h2><PenLine size={16} /> {t('writing.modelAnswer')}</h2>
            <p className="write-model-en">{task.modelAnswerEn}</p>
            <p className="write-model-tr">{task.modelAnswerTr}</p>
            <p className="read-hint">{t('writing.modelNote')}</p>
          </section>
        ) : (
          <button className="btn outline block" onClick={() => setShowModel(true)}>
            <Eye size={15} /> {t('writing.showModel')}
          </button>
        )}

        <section className="write-section">
          <h2>{t('writing.objective')}</h2>
          <p className="modal-desc">{task.learningObjectiveTr}</p>
          <p className="modal-desc">{task.communicativeFunctionTr}</p>
        </section>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen, CheckCircle2, XCircle, Volume2, AlertTriangle, Sparkles, ArrowLeft, ChevronRight,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { loadGrammarDataset, GrammarDataset } from '../../core/datasetLoaders';
import { GrammarCategory, GrammarLesson, LEVELS, Level } from '../../core/types';
import { LevelBadge, TopBar } from '../../shared/ui';
import { speakEnglish } from '../../core/audio';
import { toast } from '../../shared/toastStore';

export default function GrammarScreen({
  initialCategory,
  initialLessonId,
}: {
  initialCategory?: GrammarCategory;
  initialLessonId?: string;
}) {
  const { t } = useI18n();
  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);
  const completedIds = useStore((s) => s.completedLessonIds);
  const markLessonCompleted = useStore((s) => s.markLessonCompleted);
  const { back, push } = useNav();

  const [dataset, setDataset] = useState<GrammarDataset | null>(null);
  const [levelFilter, setLevelFilter] = useState<'all' | Level>('all');
  const [catFilter, setCatFilter] = useState<'all' | GrammarCategory>(initialCategory ?? 'all');
  const [activeLesson, setActiveLesson] = useState<GrammarLesson | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    void loadGrammarDataset().then((d) => {
      setDataset(d);
      if (d && initialLessonId) {
        const found = d.lessons.find((l) => l.id === initialLessonId);
        if (found) setActiveLesson(found);
      }
    });
  }, [initialLessonId]);

  const lessons = useMemo(() => {
    if (!dataset) return [];
    return dataset.lessons.filter((l) => {
      if (levelFilter !== 'all' && l.level !== levelFilter) return false;
      if (catFilter !== 'all' && l.category !== catFilter) return false;
      return true;
    });
  }, [dataset, levelFilter, catFilter]);

  const speak = (text: string) =>
    speakEnglish(text, settings.ttsRate, settings.ttsAccent, () => toast(t('common.audioMissing'), 'err'));

  const pickAnswer = (qIdx: number, optIdx: number) => {
    if (!activeLesson || answers[qIdx] !== undefined) return;
    const next = { ...answers, [qIdx]: optIdx };
    setAnswers(next);
    if (Object.keys(next).length === activeLesson.quiz.length) {
      const correct = activeLesson.quiz.reduce((n, q, qi) => n + (next[qi] === q.answerIndex ? 1 : 0), 0);
      markLessonCompleted(activeLesson.id, { correct, total: activeLesson.quiz.length });
    }
  };

  const openWord = (wordStr: string) => {
    const match = words.find((w) => w.word.toLowerCase() === wordStr.toLowerCase());
    if (match) {
      push({ name: 'wordDetail', id: match.id });
    } else {
      speak(wordStr);
    }
  };

  if (activeLesson) {
    const isDone = completedIds.includes(activeLesson.id);
    return (
      <div className="screen">
        <TopBar
          title={activeLesson.titleTr}
          icon={<BookOpen size={18} />}
          onBack={() => { setActiveLesson(null); setAnswers({}); }}
        />
        <div className="screen-body no-nav">
          <div className="card detail-hero anim-in">
            <div className="detail-meta" style={{ marginBottom: '0.5rem' }}>
              <LevelBadge level={activeLesson.level} solid />
              <span className="lingua-pos-tag">
                {dataset?.categories.find((c) => c.id === activeLesson.category)?.nameTr ?? activeLesson.category}
              </span>
              {isDone ? <span className="chip green"><CheckCircle2 size={12} /> {t('learn.completed')}</span> : null}
            </div>
            <div className="detail-word lingua-word-serif" style={{ fontSize: '1.35rem', lineHeight: 1.25 }}>
              {activeLesson.title}
            </div>
            <p className="muted" style={{ fontSize: '0.84rem', marginTop: '0.45rem', lineHeight: 1.55 }}>
              {activeLesson.summaryTr}
            </p>
            <div style={{ marginTop: '0.7rem' }}>
              <div className="detail-section-title">{t('grammar.objective')}</div>
              <p className="muted" style={{ fontSize: '0.82rem', lineHeight: 1.5 }}>{activeLesson.learningObjectiveTr}</p>
              <div className="detail-section-title" style={{ marginTop: '0.45rem' }}>{t('grammar.communicativeFunction')}</div>
              <p className="muted" style={{ fontSize: '0.82rem', lineHeight: 1.5 }}>{activeLesson.communicativeFunctionTr}</p>
            </div>
            <div className="grammar-formula-box">{activeLesson.formula}</div>
          </div>

          <div className="card detail-section anim-in-1">
            <div className="detail-section-title">{t('grammar.coreRules')}</div>
            <ul className="editorial-list">
              {activeLesson.rulesTr.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          <div className="card detail-section anim-in-1">
            <div className="detail-section-title">{t('common.examples')}</div>
            {activeLesson.examples.map((ex, i) => (
              <div className="example-item" key={i}>
                <div className="example-de">
                  <button onClick={() => speak(ex.en)} aria-label={t('common.listen')}><Volume2 size={14} /></button>
                  <span>“{ex.en}”</span>
                </div>
                <div className="example-tr">{ex.tr}</div>
                {ex.highlight ? <div className="lingua-ipa" style={{ fontSize: '0.7rem', marginTop: '0.2rem' }}>{t('grammar.focus', { text: ex.highlight })}</div> : null}
                {ex.explanationTr ? <div className="muted-3" style={{ fontSize: '0.74rem', marginTop: '0.2rem' }}>{ex.explanationTr}</div> : null}
              </div>
            ))}
          </div>

          {activeLesson.commonMistakes.length > 0 ? (
            <div className="card detail-section anim-in-2">
              <div className="detail-section-title"><AlertTriangle size={13} /> {t('grammar.commonMistakes')}</div>
              {activeLesson.commonMistakes.map((m, i) => (
                <div key={i} className="issue-card" style={{ marginBottom: i < activeLesson.commonMistakes.length - 1 ? '0.65rem' : 0 }}>
                  <div className="issue-diff">
                    <span className="issue-wrong">✕ {m.wrong}</span>
                    <span className="issue-right">✓ {m.right}</span>
                  </div>
                  <p className="muted" style={{ fontSize: '0.78rem', marginTop: '0.35rem', lineHeight: 1.45 }}>{m.whyTr}</p>
                </div>
              ))}
            </div>
          ) : null}

          {activeLesson.wordConnections && activeLesson.wordConnections.length > 0 ? (
            <div className="card detail-section">
              <div className="detail-section-title"><Sparkles size={13} /> {t('grammar.relatedWords')}</div>
              <div className="tag-wrap">
                {activeLesson.wordConnections.map((w) => (
                  <button key={w} className="relation-chip syn" onClick={() => openWord(w)}>
                    {w}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {activeLesson.quiz.length > 0 ? (
            <div className="card detail-section anim-in-2">
              <div className="detail-section-title">{t('grammar.miniExercise')}</div>
              {activeLesson.quiz.map((q, qi) => {
                const picked = answers[qi];
                const answered = picked !== undefined;
                return (
                  <div key={qi} style={{ marginBottom: qi < activeLesson.quiz.length - 1 ? '1.1rem' : 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.55rem' }}>{qi + 1}. {q.prompt}</div>
                    <div className="quiz-options">
                      {q.options.map((opt, oi) => (
                        <button
                          key={opt}
                          className={`quiz-option ${answered ? (oi === q.answerIndex ? 'correct' : picked === oi ? 'wrong' : 'dim') : ''}`}
                          onClick={() => pickAnswer(qi, oi)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {answered ? (
                      <div className={`quiz-feedback ${picked === q.answerIndex ? 'ok' : 'bad'}`} style={{ marginTop: '0.55rem' }}>
                        <div className="quiz-feedback-title">
                          {picked === q.answerIndex ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                          {picked === q.answerIndex ? t('learn.wellDone') : t('common.wrong')}
                        </div>
                        <div className="quiz-feedback-body">{q.explanationTr}</div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <TopBar title={t('grammar.title')} icon={<BookOpen size={18} />} onBack={back} />
      <div className="screen-body no-nav">
        <p className="muted anim-in" style={{ fontSize: '0.84rem', margin: '0.85rem 0' }}>
          {t('grammar.subtitle')}
        </p>

        <div className="filter-row anim-in-1">
          <button className={`filter-chip ${levelFilter === 'all' ? 'active' : ''}`} onClick={() => setLevelFilter('all')}>{t('common.all')}</button>
          {LEVELS.map((l) => (
            <button key={l} className={`filter-chip ${levelFilter === l ? 'active' : ''}`} onClick={() => setLevelFilter(levelFilter === l ? 'all' : l)}>{l}</button>
          ))}
        </div>

        {dataset ? (
          <div className="type-scroll" style={{ marginBottom: '0.85rem' }}>
            <button className={`type-chip ${catFilter === 'all' ? 'on' : ''}`} onClick={() => setCatFilter('all')}>{t('grammar.allTopics')}</button>
            {dataset.categories.map((c) => (
              <button key={c.id} className={`type-chip ${catFilter === c.id ? 'on' : ''}`} onClick={() => setCatFilter(catFilter === c.id ? 'all' : c.id)}>
                {c.nameTr}
              </button>
            ))}
          </div>
        ) : null}

        {!dataset ? (
          <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>{t('common.loading')}</div>
        ) : (
          lessons.map((l) => {
            const done = completedIds.includes(l.id);
            return (
              <button key={l.id} className="card practice-card anim-in" style={{ marginBottom: '0.6rem', width: '100%', textAlign: 'left' }} onClick={() => { setActiveLesson(l); setAnswers({}); }}>
                <LevelBadge level={l.level} solid />
                <div className="practice-card-body">
                  <div className="practice-card-title">
                    {l.titleTr}
                    {done ? <CheckCircle2 size={15} style={{ color: 'var(--green)' }} /> : null}
                  </div>
                  <div className="practice-card-desc">{l.summaryTr}</div>
                </div>
                <ChevronRight size={18} className="muted-3" />
              </button>
            );
          })
        )}

        <button className="btn outline block" style={{ marginTop: '0.6rem' }} onClick={back}>
          <ArrowLeft size={16} /> {t('grammar.backToLearn')}
        </button>
      </div>
    </div>
  );
}

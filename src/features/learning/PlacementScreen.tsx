import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, GraduationCap, RotateCcw, Sparkles } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { useStore } from '../../core/store';
import { GrammarLesson, LEVELS } from '../../core/types';
import { loadGrammarDataset } from '../../core/datasetLoaders';
import {
  buildPlacementQuestions, nextPlacementQuestion, scorePlacement,
  PLACEMENT_SAMPLE_SIZE, PlacementAnswer, PlacementQuestion,
} from '../../core/placement';
import { LevelBadge, TopBar } from '../../shared/ui';
import { toast } from '../../shared/toastStore';

type Phase = 'intro' | 'quiz' | 'result';

export default function PlacementScreen() {
  const { t } = useI18n();
  const { back } = useNav();
  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const [phase, setPhase] = useState<Phase>('intro');
  const [questions, setQuestions] = useState<PlacementQuestion[]>([]);
  const [answers, setAnswers] = useState<PlacementAnswer[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [lessons, setLessons] = useState<GrammarLesson[]>([]);

  useEffect(() => {
    let alive = true;
    void loadGrammarDataset().then((ds) => { if (alive) setLessons(ds?.lessons ?? []); });
    return () => { alive = false; };
  }, []);

  const current = useMemo(
    () => questions.find((q) => q.id === activeId) ?? nextPlacementQuestion(questions, answers),
    [questions, answers, activeId],
  );
  const result = useMemo(() => (phase === 'result' ? scorePlacement(questions, answers) : null), [phase, questions, answers]);
  const chosen = current ? answers.find((a) => a.questionId === current.id)?.answerIndex : undefined;
  const stepIndex = current ? LEVELS.indexOf(current.level) : 0;

  const start = () => {
    const built = buildPlacementQuestions(words, lessons);
    if (built.length < 6) {
      toast(t('common.loading'), 'info');
      return;
    }
    setQuestions(built);
    setAnswers([]);
    setActiveId(built[0]?.id ?? null);
    setRevealed(false);
    setPhase('quiz');
  };

  const answer = (index: number) => {
    if (!current || chosen !== undefined) return;
    setAnswers((prev) => [...prev, { questionId: current.id, answerIndex: index }]);
    setRevealed(true);
  };

  const advance = () => {
    const next = nextPlacementQuestion(questions, answers);
    setRevealed(false);
    if (!next) setPhase('result');
    else setActiveId(next.id);
  };

  return (
    <div className="screen">
      <TopBar title={t('placement.title')} icon={<GraduationCap size={19} />} onBack={back} />
      <div className="screen-body placement-body">
        {phase === 'intro' ? (
          <div className="placement-intro">
            <div className="placement-hero"><Sparkles size={34} /></div>
            <h1>{t('placement.title')}</h1>
            <p>{t('placement.intro')}</p>
            <p className="placement-detail">{t('placement.introDetail')}</p>
            <p className="placement-detail">{t('placement.sampleNote', { n: PLACEMENT_SAMPLE_SIZE })}</p>
            <p className="placement-current">{t('placement.current', { level: settings.currentLevel })}</p>
            <button className="btn primary wide" onClick={start}>{t('placement.start')} <ArrowRight size={17} /></button>
          </div>
        ) : null}

        {phase === 'quiz' && current ? (
          <div className="placement-quiz">
            <div className="placement-progress">
              <span>{t('placement.question', { i: answers.length + 1, n: questions.length || 18 })}</span>
              <div className="placement-progress-track"><span style={{ width: `${(answers.length / Math.max(1, questions.length)) * 100}%` }} /></div>
            </div>
            <div className="placement-level-row">
              <LevelBadge level={current.level} solid />
              <span>{t('placement.levelPassed', { level: LEVELS[Math.max(0, stepIndex - 1)] })}</span>
            </div>
            {current.context ? <p className="placement-context">{current.context}</p> : null}
            <h2 className="placement-prompt">{current.prompt}</h2>
            <div className="placement-options">
              {current.options.map((opt, oi) => (
                <button
                  key={oi}
                  className={`placement-option ${chosen === oi ? 'picked' : ''} ${revealed && oi === current.answerIndex ? 'correct' : ''} ${revealed && chosen === oi && oi !== current.answerIndex ? 'wrong' : ''}`}
                  disabled={chosen !== undefined}
                  onClick={() => answer(oi)}
                >{opt}</button>
              ))}
            </div>
            {revealed ? (
              <div className={`placement-feedback ${chosen === current.answerIndex ? 'ok' : 'no'}`}>
                <b>{chosen === current.answerIndex ? t('placement.correct') : t('placement.wrong')}</b>
                <p>{current.explanationTr}</p>
                <button className="btn primary sm" onClick={advance}>
                  {nextPlacementQuestion(questions, answers) ? t('common.next') : t('placement.finish')}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {phase === 'result' && result ? (
          <div className="placement-result">
            <div className="placement-hero"><CheckCircle2 size={34} /></div>
            <h1>{t('placement.result', { level: result.level })}</h1>
            <p>{t('placement.resultDesc', { correct: result.correct, total: result.total })}</p>
            {result.preliminary ? (
              <p className="placement-detail">
                <span className="chip">{t('placement.sampleBadge')}</span>{' '}
                {t('placement.sampleNote', { n: result.sampleSizePerLevel })}
              </p>
            ) : null}
            <div className="placement-levels">
              {LEVELS.map((l) => {
                const s = result.byLevel[l];
                return s.total > 0 ? (
                  <div className={`placement-level-row result level-${l.toLowerCase()}`} key={l}>
                    <LevelBadge level={l} solid />
                    <span>{s.correct}/{s.total}</span>
                    {s.passed ? <CheckCircle2 size={15} /> : null}
                  </div>
                ) : null;
              })}
            </div>
            <button
              className="btn primary wide"
              onClick={() => {
                updateSettings({ currentLevel: result.level });
                toast(t('placement.saved'), 'ok');
                back();
              }}
            >{t('placement.save')}</button>
            <button className="btn outline wide" onClick={start}><RotateCcw size={16} /> {t('placement.retake')}</button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

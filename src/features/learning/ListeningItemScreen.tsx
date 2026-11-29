import { useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, Eye, EyeOff, Headphones, X } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { useStore } from '../../core/store';
import { loadListeningDataset, ListeningItem } from '../../core/datasetLoaders';
import { buildLookupIndex, lookupToken } from '../../core/wordLookup';
import { speakEnglish } from '../../core/audio';
import { LevelBadge, TopBar } from '../../shared/ui';
import { toast } from '../../shared/toastStore';

export default function ListeningItemScreen({ id }: { id: string }) {
  const { t } = useI18n();
  const { back } = useNav();
  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);
  const markLessonCompleted = useStore((s) => s.markLessonCompleted);
  const completed = useStore((s) => s.completedLessonIds);
  const [item, setItem] = useState<ListeningItem | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    let alive = true;
    void loadListeningDataset().then((ds) => {
      if (alive) setItem(ds?.items.find((entry) => entry.id === id) ?? null);
    });
    return () => { alive = false; };
  }, [id]);

  const lookup = useMemo(() => buildLookupIndex(words), [words]);

  useEffect(() => {
    if (!item || completed.includes(item.id)) return;
    if (item.questions.length === 0 || Object.keys(answers).length !== item.questions.length) return;
    const correct = item.questions.reduce((n, q) => n + (answers[q.id] === q.answerIndex ? 1 : 0), 0);
    markLessonCompleted(item.id, { correct, total: item.questions.length });
  }, [answers, item, completed, markLessonCompleted]);

  if (!item) {
    return (
      <div className="screen">
        <TopBar title={t('listening.title')} onBack={back} />
        <div className="screen-body"><p className="modal-desc">{t('common.loading')}</p></div>
      </div>
    );
  }

  const speak = () => {
    const ok = speakEnglish(item.transcript, settings.ttsRate, settings.ttsAccent, () => toast(t('learn.ttsMissing'), 'err'));
    if (!ok) toast(t('learn.ttsMissing'), 'err');
  };

  const answer = (qid: string, index: number) => {
    setAnswers((prev) => (prev[qid] !== undefined ? prev : { ...prev, [qid]: index }));
  };

  return (
    <div className={`screen listening-screen level-border-${item.level.toLowerCase()}`}>
      <TopBar
        title={t('listening.title')}
        onBack={back}
        right={<button className="topbar-btn" onClick={() => setShowTranscript((v) => !v)} aria-label={t('listening.transcript')}>
          {showTranscript ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>}
      />
      <div className="screen-body listen-body">
        <div className="write-head">
          <div className="read-head-top">
            <LevelBadge level={item.level} solid />
            <span className="read-topic">{item.topic}</span>
            {completed.includes(item.id) ? <CheckCircle2 className="read-done" size={17} /> : null}
          </div>
          <h1>{item.title}</h1>
          <p className="read-head-tr">{item.titleTr}</p>
          <p className="read-hint">{t('listening.noAutoScore')}</p>
        </div>

        <button className="btn gradient block" onClick={speak}>
          <Headphones size={17} /> {t('listening.play')}
        </button>

        <section className="write-section">
          <h2>{t('listening.questions')}</h2>
          <p className="read-progress">{t('reading.progress', { n: Object.keys(answers).length, total: item.questions.length })}</p>
          {item.questions.map((q) => {
            const chosen = answers[q.id];
            const answered = chosen !== undefined;
            const right = chosen === q.answerIndex;
            return (
              <div key={q.id} className="listen-question">
                <p className="listen-prompt">{q.promptTr}</p>
                <div className="listen-options">
                  {q.optionsTr.map((option, i) => (
                    <button
                      key={i}
                      className={`listen-option ${answered && i === q.answerIndex ? 'right' : ''} ${answered && chosen === i && !right ? 'wrong' : ''}`}
                      onClick={() => answer(q.id, i)}
                      disabled={answered}
                    >
                      {answered && i === q.answerIndex ? <Check size={14} /> : null}
                      {answered && chosen === i && !right ? <X size={14} /> : null}
                      {option}
                    </button>
                  ))}
                </div>
                {answered ? <p className="listen-explain">{q.explanationTr}</p> : null}
              </div>
            );
          })}
        </section>

        <section className="write-section">
          <h2>{t('listening.focusWords')}</h2>
          <div className="read-chips">
            {item.focusWords.map((fw) => (
              <span key={fw} className="chip">
                {fw}{lookupToken(lookup, fw) ? <Check size={12} /> : null}
              </span>
            ))}
          </div>
        </section>

        {showTranscript ? (
          <section className="write-section">
            <h2>{t('listening.transcript')}</h2>
            <p className="listen-transcript">{item.transcript}</p>
            <p className="write-model-tr">{item.transcriptTr}</p>
          </section>
        ) : (
          <button className="btn outline block" onClick={() => setShowTranscript(true)}>
            <Eye size={15} /> {t('listening.showTranscript')}
          </button>
        )}

        <section className="write-section">
          <h2>{t('writing.objective')}</h2>
          <p className="modal-desc">{item.learningObjectiveTr}</p>
          <p className="modal-desc">{item.communicativeFunctionTr}</p>
        </section>
      </div>
    </div>
  );
}

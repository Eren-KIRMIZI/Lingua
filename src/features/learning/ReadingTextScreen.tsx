import { useEffect, useMemo, useState } from 'react';
import { BookOpenText, Check, CheckCircle2, Eye, EyeOff, Volume2, X } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning } from '../../localization';
import { useStore } from '../../core/store';
import { LEVELS } from '../../core/types';
import { loadReadingDataset, ReadingText } from '../../core/datasetLoaders';
import { buildLookupIndex, lookupToken, tokenizeText } from '../../core/wordLookup';
import { ipaToTurkishGuide } from '../../core/phoneticTr';
import { speakEnglish } from '../../core/audio';
import { toast } from '../../shared/toastStore';
import { LevelBadge, PosBadge, TopBar } from '../../shared/ui';

interface Selection {
  paragraph: number;
  token: number;
  wordId: string;
}

function HighlightedExample({ en, highlight }: { en: string; highlight: string }) {
  if (!highlight || !en.toLowerCase().includes(highlight.toLowerCase())) return <>{en}</>;
  const at = en.toLowerCase().indexOf(highlight.toLowerCase());
  return (
    <>
      {en.slice(0, at)}<mark className="read-highlight">{en.slice(at, at + highlight.length)}</mark>{en.slice(at + highlight.length)}
    </>
  );
}

export default function ReadingTextScreen({ id }: { id: string }) {
  const { t, lang } = useI18n();
  const meaning = useMeaning();
  const { push, back } = useNav();
  const words = useStore((s) => s.words);
  const settings = useStore((s) => s.settings);
  const addToReviewList = useStore((s) => s.addToReviewList);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const markLessonCompleted = useStore((s) => s.markLessonCompleted);
  const completed = useStore((s) => s.completedLessonIds);
  const [text, setText] = useState<ReadingText | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    let alive = true;
    void loadReadingDataset().then((ds) => {
      if (alive) setText(ds?.texts.find((x) => x.id === id) ?? null);
    });
    return () => { alive = false; };
  }, [id]);

  const lookup = useMemo(() => buildLookupIndex(words), [words]);
  const wordById = useMemo(() => new Map(words.map((w) => [w.id, w])), [words]);
  const selectedWord = selection ? wordById.get(selection.wordId) ?? null : null;
  const inWords = selectedWord ? selectedWord.favorite || selectedWord.srs.due !== null : false;

  useEffect(() => {
    if (text && text.questions.length > 0 && Object.keys(answers).length === text.questions.length && !completed.includes(text.id)) {
      const correct = text.questions.reduce((n, q) => n + (answers[q.id] === q.answerIndex ? 1 : 0), 0);
      markLessonCompleted(text.id, { correct, total: text.questions.length });
    }
  }, [answers, text, completed, markLessonCompleted]);

  if (!text) {
    return (
      <div className="screen">
        <TopBar title={t('reading.title')} onBack={back} />
        <div className="screen-body"><p className="modal-desc">{t('common.loading')}</p></div>
      </div>
    );
  }

  const answerQuestion = (qid: string, index: number) => {
    setAnswers((prev) => (prev[qid] !== undefined ? prev : { ...prev, [qid]: index }));
  };

  const next = LEVELS[LEVELS.indexOf(text.level) + 1];
  const speak = (value: string) => speakEnglish(value, settings.ttsRate, settings.ttsAccent, () => toast(t('learn.ttsMissing'), 'err'));

  return (
    <div className={`screen reading-screen level-border-${text.level.toLowerCase()}`}>
      <TopBar
        title={t('reading.title')}
        onBack={back}
        right={<button className="topbar-btn" onClick={() => setShowTranslation((v) => !v)} aria-label={t('reading.translation')}>
          {showTranslation ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>}
      />
      <div className="screen-body read-body">
        <div className="read-head">
          <div className="read-head-top">
            <LevelBadge level={text.level} solid />
            <span className="read-topic">{text.topic}</span>
            {completed.includes(text.id) ? <CheckCircle2 className="read-done" size={17} /> : null}
          </div>
          <h1>{text.title}</h1>
          <p className="read-head-tr">{text.titleTr}</p>
          <div className="read-tools">
            <button className="btn outline sm" onClick={() => speak(text.paragraphs.join(' '))}><Volume2 size={15} /> {t('reading.listen')}</button>
            <button className="btn outline sm" onClick={() => setShowTranslation((v) => !v)}>
              {showTranslation ? <EyeOff size={15} /> : <Eye size={15} />}
              {showTranslation ? t('reading.hideTranslation') : t('reading.translation')}
            </button>
          </div>
          <p className="read-hint">{t('reading.wordHint')}</p>
        </div>

        <article className="read-article">
          {text.paragraphs.map((paragraph, pi) => (
            <div className="read-paragraph" key={pi}>
              <p>
                {tokenizeText(paragraph).map((token) => {
                  const resolved = token.word ? lookupToken(lookup, token.value) : null;
                  const active = selection?.paragraph === pi && selection.token === token.id;
                  return resolved ? (
                    <button
                      key={token.id}
                      className={`read-word ${active ? 'active' : ''}`}
                      onClick={() => setSelection({ paragraph: pi, token: token.id, wordId: resolved })}
                    >{token.value}</button>
                  ) : <span key={token.id}>{token.value}</span>;
                })}
              </p>
              {showTranslation ? <p className="read-translation">{text.translations[pi]}</p> : null}
            </div>
          ))}
        </article>

        <section className="read-section">
          <h2>{t('reading.focusWords')}</h2>
          <div className="read-chips">
            {text.focusWords.map((fw) => {
              const wid = lookupToken(lookup, fw);
              return (
                <button key={fw} className="chip" disabled={!wid} onClick={() => wid && setSelection({ paragraph: -1, token: -1, wordId: wid })}>
                  {fw}{wid ? <Check size={12} /> : null}
                </button>
              );
            })}
          </div>
        </section>

        {text.focusGrammar.length > 0 ? (
          <section className="read-section">
            <h2>{t('reading.focusGrammar')}</h2>
            <div className="read-chips">
              {text.focusGrammar.map((gid) => (
                <button key={gid} className="chip" onClick={() => push({ name: 'grammar', lessonId: gid })}>{gid}</button>
              ))}
            </div>
          </section>
        ) : null}

        <section className="read-section">
          <h2>{t('reading.questions')}</h2>
          <p className="read-progress">{t('reading.progress', { n: Object.keys(answers).length, total: text.questions.length })}</p>
          {text.questions.map((q) => {
            const chosen = answers[q.id];
            const answered = chosen !== undefined;
            return (
              <div className={`read-question ${answered ? (chosen === q.answerIndex ? 'right' : 'wrong') : ''}`} key={q.id}>
                <h3>{q.promptTr}</h3>
                <div className="read-options">
                  {q.optionsTr.map((opt, oi) => (
                    <button
                      key={oi}
                      className={`read-option ${chosen === oi ? 'picked' : ''} ${answered && oi === q.answerIndex ? 'correct' : ''}`}
                      disabled={answered}
                      onClick={() => answerQuestion(q.id, oi)}
                    >{opt}</button>
                  ))}
                </div>
                {answered ? <p className="read-explanation">{q.explanationTr}</p> : null}
              </div>
            );
          })}
        </section>

        {next ? (
          <button className="btn primary wide" onClick={() => push({ name: 'readingDetail', id: `read-${next.toLowerCase()}-01` })}>
            {t('common.next')} · {next}
          </button>
        ) : null}
      </div>

      {selection && selectedWord ? (
        <div className="read-lookup-scrim" onClick={() => setSelection(null)}>
          <div className="read-lookup-card" onClick={(e) => e.stopPropagation()}>
            <div className="read-lookup-head">
              <div className="read-lookup-title">
                <h2>{selectedWord.word}</h2>
                <span className="read-lookup-phonetic">{selectedWord.phonetic}</span>
                {selectedWord.phonetic ? <span className="read-lookup-guide">{ipaToTurkishGuide(selectedWord.phonetic)}</span> : null}
              </div>
              <button className="topbar-btn" onClick={() => setSelection(null)} aria-label={t('reading.close')}><X size={18} /></button>
            </div>
            <div className="read-lookup-badges">
              <LevelBadge level={selectedWord.level} solid />
              <PosBadge partOfSpeech={selectedWord.partOfSpeech} />
              <span className="read-lookup-label">{t('reading.meaning')}</span>
            </div>
            <p className="read-lookup-meaning">{meaning(selectedWord)}</p>
            {selectedWord.meanings[0]?.en && lang === 'en' ? <p className="read-lookup-en">{selectedWord.meanings[0].en}</p> : null}
            {selectedWord.examples[0] ? (
              <div className="read-lookup-context">
                <span className="read-lookup-label">{t('reading.sentenceInContext')}</span>
                <p><HighlightedExample en={selectedWord.examples[0].en} highlight={selectedWord.examples[0].highlight ?? selectedWord.word} /></p>
                <p className="read-lookup-tr">{selectedWord.examples[0].tr}</p>
              </div>
            ) : null}
            <div className="read-lookup-actions">
              <button className="btn outline sm" onClick={() => speak(selectedWord.word)}><Volume2 size={15} /> {t('reading.pronunciation')}</button>
              <button
                className={`btn ${inWords ? 'ghost' : 'primary'} sm`}
                disabled={inWords}
                onClick={() => {
                  if (!selectedWord.favorite) toggleFavorite(selectedWord.id);
                  addToReviewList([selectedWord.id]);
                  toast(t('reading.saved'), 'ok');
                }}
              >{inWords ? <><Check size={15} /> {t('reading.inWords')}</> : <>{t('reading.addToWords')} +</>}</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

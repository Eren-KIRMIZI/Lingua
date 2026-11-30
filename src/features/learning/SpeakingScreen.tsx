import { useEffect, useMemo, useState } from 'react';
import {
  MessageSquare, Volume2, Eye, EyeOff, CheckCircle2, ChevronRight, Mic, Sparkles,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { loadSpeakingDataset, SpeakingDataset } from '../../core/datasetLoaders';
import { LEVELS, Level, SpeakingCategory, SpeakingLesson } from '../../core/types';
import { LevelBadge, TopBar, PronunciationLine } from '../../shared/ui';
import { speakEnglish } from '../../core/audio';
import { toast } from '../../shared/toastStore';

export default function SpeakingScreen({
  initialCategory,
  initialLessonId,
}: {
  initialCategory?: SpeakingCategory;
  initialLessonId?: string;
}) {
  const { t } = useI18n();
  const settings = useStore((s) => s.settings);
  const completedIds = useStore((s) => s.completedLessonIds);
  const markLessonCompleted = useStore((s) => s.markLessonCompleted);
  const { back } = useNav();

  const [dataset, setDataset] = useState<SpeakingDataset | null>(null);
  const [levelFilter, setLevelFilter] = useState<'all' | Level>('all');
  const [catFilter, setCatFilter] = useState<'all' | SpeakingCategory>(initialCategory ?? 'all');
  const [active, setActive] = useState<SpeakingLesson | null>(null);
  const [showTr, setShowTr] = useState(true);
  const [revealedSamples, setRevealedSamples] = useState<Set<number>>(new Set());

  useEffect(() => {
    void loadSpeakingDataset().then((d) => {
      setDataset(d);
      if (d && initialLessonId) {
        const found = d.lessons.find((l) => l.id === initialLessonId);
        if (found) setActive(found);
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

  if (active) {
    const isDone = completedIds.includes(active.id);
    return (
      <div className="screen">
        <TopBar
          title={active.titleTr}
          icon={<MessageSquare size={18} />}
          onBack={() => { setActive(null); setRevealedSamples(new Set()); }}
        />
        <div className="screen-body no-nav">
          <div className="card detail-hero anim-in">
            <div className="detail-meta" style={{ marginBottom: '0.5rem' }}>
              <LevelBadge level={active.level} solid />
              <span className="lingua-pos-tag">
                {dataset?.categories.find((c) => c.id === active.category)?.nameTr ?? active.category}
              </span>
              {isDone ? <span className="chip green"><CheckCircle2 size={12} /> {t('speaking.practiced')}</span> : null}
            </div>
            <div className="detail-word lingua-word-serif" style={{ fontSize: '1.35rem', lineHeight: 1.25 }}>
              {active.title}
            </div>
            <p className="muted" style={{ fontSize: '0.84rem', marginTop: '0.45rem', lineHeight: 1.55 }}>
              {active.contextTr}
            </p>
            <div style={{ marginTop: '0.7rem' }}>
              <div className="detail-section-title">{t('grammar.objective')}</div>
              <p className="muted" style={{ fontSize: '0.82rem', lineHeight: 1.5 }}>{active.learningObjectiveTr}</p>
              <div className="detail-section-title" style={{ marginTop: '0.45rem' }}>{t('grammar.communicativeFunction')}</div>
              <p className="muted" style={{ fontSize: '0.82rem', lineHeight: 1.5 }}>{active.communicativeFunctionTr}</p>
            </div>
          </div>

          <div className="card detail-section anim-in-1">
            <div className="detail-section-title">{t('speaking.keyPhrases')}</div>
            {active.keyPhrases.map((p, i) => (
              <div key={i} className="example-item">
                <div className="example-de">
                  <button onClick={() => speak(p.en)} aria-label={t('common.listen')}><Volume2 size={14} /></button>
                  <span style={{ fontWeight: 700 }}>{p.en}</span>
                </div>
                {p.phonetic ? <PronunciationLine phonetic={p.phonetic} compact /> : null}
                <div className="example-tr">{p.tr}</div>
                {p.tipTr ? <div className="muted-3" style={{ fontSize: '0.74rem', marginTop: '0.2rem' }}>💡 {p.tipTr}</div> : null}
              </div>
            ))}
          </div>

          <div className="card detail-section anim-in-1">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
              <div className="detail-section-title" style={{ margin: 0 }}>{t('speaking.dialogueShadowing')}</div>
              <button className="link-btn" style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => setShowTr((v) => !v)}>
                {showTr ? <EyeOff size={14} /> : <Eye size={14} />} {showTr ? t('speaking.hideTranslation') : t('speaking.showTranslation')}
              </button>
            </div>
            {active.dialogue.map((turn, i) => (
              <div key={i} className={`dialogue-bubble ${turn.role === 'self' || turn.speaker === 'You' || turn.speaker === 'Eren' ? 'patient' : ''}`}>
                <div className="dialogue-head">
                  <span>{turn.speaker}</span>
                  <button className="icon-btn sm" onClick={() => speak(turn.en)} aria-label={t('common.listen')}><Volume2 size={14} /></button>
                </div>
                <div className="dialogue-en">{turn.en}</div>
                {showTr ? <div className="dialogue-tr">{turn.tr}</div> : null}
                {turn.noteTr ? <div className="muted-3" style={{ fontSize: '0.72rem', marginTop: '0.3rem' }}>📝 {turn.noteTr}</div> : null}
              </div>
            ))}
          </div>

          {active.pronunciationFocus ? (
            <div className="card detail-section anim-in-2">
              <div className="detail-section-title"><Mic size={13} /> {t('speaking.pronunciationFocus')}</div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{active.pronunciationFocus.pattern}</div>
              <div className="lingua-ipa" style={{ margin: '0.2rem 0 0.45rem' }}>{active.pronunciationFocus.ipa}</div>
              <p className="muted" style={{ fontSize: '0.82rem', lineHeight: 1.5, marginBottom: '0.6rem' }}>
                {active.pronunciationFocus.tipTr}
              </p>
              <div className="tag-wrap">
                {active.pronunciationFocus.words.map((w) => (
                  <button key={w} className="relation-chip syn" onClick={() => speak(w)}>
                    <Volume2 size={12} style={{ marginRight: '0.25rem', verticalAlign: 'middle' }} />{w}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="card detail-section anim-in-2">
            <div className="detail-section-title"><Sparkles size={13} /> {t('speaking.yourTurn')}</div>
            {active.practicePrompts.map((pr, i) => {
              const shown = revealedSamples.has(i);
              return (
                <div key={i}>
                  <p style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.6rem', lineHeight: 1.5 }}>
                    {pr.promptTr}
                  </p>
                  {!shown ? (
                    <button
                      className="btn outline"
                      onClick={() => setRevealedSamples((prev) => new Set([...prev, i]))}
                    >
                      <Eye size={15} /> {t('speaking.showSampleAnswer')}
                    </button>
                  ) : (
                    <div className="rule-ex-box">
                      <div className="example-de">
                        <button onClick={() => speak(pr.sampleAnswerEn)} aria-label={t('common.listen')}><Volume2 size={14} /></button>
                        <span>“{pr.sampleAnswerEn}”</span>
                      </div>
                      <div className="example-tr">{pr.sampleAnswerTr}</div>
                    </div>
                  )}
                </div>
              );
            })}
            <button
              className="btn gradient block"
              style={{ marginTop: '0.9rem' }}
              onClick={() => {
                markLessonCompleted(active.id);
                toast(t('speaking.practiceCompleted'));
              }}
            >
              <CheckCircle2 size={16} /> {isDone ? t('speaking.markPracticedAgain') : t('speaking.completePractice')}
            </button>
            <p className="muted-3" style={{ fontSize: '0.7rem', marginTop: '0.45rem', lineHeight: 1.4 }}>
              {t('speaking.practiceNote')}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <TopBar title={t('speaking.title')} icon={<MessageSquare size={18} />} onBack={back} />
      <div className="screen-body no-nav">
        <p className="muted anim-in" style={{ fontSize: '0.84rem', margin: '0.85rem 0' }}>
          {t('speaking.subtitle')}
        </p>

        <div className="filter-row anim-in-1">
          <button className={`filter-chip ${levelFilter === 'all' ? 'active' : ''}`} onClick={() => setLevelFilter('all')}>{t('common.all')}</button>
          {LEVELS.map((l) => (
            <button key={l} className={`filter-chip ${levelFilter === l ? 'active' : ''}`} onClick={() => setLevelFilter(levelFilter === l ? 'all' : l)}>{l}</button>
          ))}
        </div>

        {dataset ? (
          <div className="type-scroll" style={{ marginBottom: '0.85rem' }}>
            <button className={`type-chip ${catFilter === 'all' ? 'on' : ''}`} onClick={() => setCatFilter('all')}>{t('speaking.allAreas')}</button>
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
              <button key={l.id} className="card practice-card anim-in" style={{ marginBottom: '0.6rem', width: '100%', textAlign: 'left' }} onClick={() => setActive(l)}>
                <LevelBadge level={l.level} solid />
                <div className="practice-card-body">
                  <div className="practice-card-title">
                    {l.titleTr}
                    {done ? <CheckCircle2 size={15} style={{ color: 'var(--green)' }} /> : null}
                  </div>
                  <div className="practice-card-desc">{l.contextTr}</div>
                </div>
                <ChevronRight size={18} className="muted-3" />
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

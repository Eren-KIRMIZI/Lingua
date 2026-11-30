import { useState } from 'react';
import {
  BookOpen, Volume2, Heart, Pencil, Trash2, Share2, Clock, Bookmark,
  ChevronRight, CheckCircle2, GraduationCap,
} from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n, useMeaning } from '../../localization';
import { DAY, startOfDay, WordFamilyRole } from '../../core/types';
import { LevelBadge, PosBadge, TopBar, ConfirmModal, Modal, PronunciationLine, statusOf } from '../../shared/ui';
import { speakEnglish } from '../../core/audio';
import { toast } from '../../shared/toastStore';

const POS_TO_GRAMMAR_LESSON: Record<string, { labelKey: string; lessonId: string }> = {
  noun: { labelKey: 'detail.grammarNouns', lessonId: 'gram-nouns-a1' },
  verb: { labelKey: 'detail.grammarVerbs', lessonId: 'gram-verbs-b1' },
  adjective: { labelKey: 'detail.grammarAdjAdv', lessonId: 'gram-adj-adv-a2' },
  adverb: { labelKey: 'detail.grammarAdjAdv', lessonId: 'gram-adj-adv-a2' },
  preposition: { labelKey: 'detail.grammarPrepositions', lessonId: 'gram-prep-a2' },
  conjunction: { labelKey: 'detail.grammarRelative', lessonId: 'gram-complex-b2-relative' },
  pronoun: { labelKey: 'detail.grammarPronouns', lessonId: 'gram-pronouns-a2' },
  determiner: { labelKey: 'detail.grammarQuantifiers', lessonId: 'gram-pronouns-a2' },
  phrasal: { labelKey: 'detail.grammarVerbs', lessonId: 'gram-verbs-b1' },
  phrase: { labelKey: 'detail.grammarQuestions', lessonId: 'gram-questions-b1' },
};

const SENSE_LABEL_KEYS: Record<string, string> = {
  primary: 'detail.sensePrimary',
  secondary: 'detail.senseSecondary',
  figurative: 'detail.senseFigurative',
};

const FAMILY_ROLE_LABELS: Record<WordFamilyRole, string> = {
  root: 'common.famRoot',
  inflection: 'common.famInflection',
  derivation: 'common.famDerivation',
  compound: 'common.famCompound',
  phrase: 'common.famPhrase',
};

export default function WordDetailScreen({ id }: { id: string }) {
  const { t, lang } = useI18n();
  const meaning = useMeaning();
  const words = useStore((s) => s.words);
  const collections = useStore((s) => s.collections);
  const settings = useStore((s) => s.settings);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const deleteWords = useStore((s) => s.deleteWords);
  const undoDelete = useStore((s) => s.undoDelete);
  const addToReviewList = useStore((s) => s.addToReviewList);
  const assignToCollection = useStore((s) => s.assignToCollection);
  const { push, back } = useNav();
  const [confirmDel, setConfirmDel] = useState(false);
  const [colPicker, setColPicker] = useState(false);

  const w = words.find((x) => x.id === id);
  if (!w) {
    return (
      <div className="screen">
        <TopBar title={t('detail.title')} onBack={back} />
        <div className="screen-body"><p className="modal-desc" style={{ padding: '2rem 0' }}>{t('words.noResults')}</p></div>
      </div>
    );
  }

  const speak = (text: string) => speakEnglish(text, settings.ttsRate, settings.ttsAccent, () => toast(t('learn.ttsMissing'), 'err'));
  const state = statusOf(w);
  const accuracy = w.stats.reviews > 0 ? Math.round((w.stats.correct / w.stats.reviews) * 100) : 0;
  const wordCols = collections.filter((c) => c.wordIds.includes(w.id));
  const family = w.wordFamily;
  const familyMemberNames = family?.members ?? [];
  const familyMembers = family
    ? words.filter((x) => familyMemberNames.some((m) => m.toLowerCase() === x.word.toLowerCase()))
    : [];
  const locales = { tr: 'tr-TR', en: 'en-US' };
  const fmtDate = (ts: number) => new Date(ts).toLocaleDateString(locales[lang], { day: 'numeric', month: 'short' });

  const dueLabel = () => {
    if (w.srs.due === null) return t('detail.notReviewed');
    const now = Date.now();
    if (w.srs.due <= now) return t('detail.dueNow');
    if (w.srs.due < startOfDay(now) + DAY) return t('detail.dueToday');
    return t('detail.dueIn', { n: Math.ceil((w.srs.due - now) / DAY) });
  };

  const share = async () => {
    const text = `${w.word}${w.phonetic ? ` (${w.phonetic})` : ''} [${w.level}] — ${meaning(w)}${w.examples[0] ? `\n"${w.examples[0].en}"` : ''}\n\nLingua`;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); toast(t('detail.copied')); }
    } catch { /* user cancelled */ }
  };

  const grammarRows: [string, string][] = [];
  if (w.grammar?.noun) {
    if (w.grammar.noun.plural) grammarRows.push([t('common.plural'), w.grammar.noun.plural]);
    if (typeof w.grammar.noun.countable === 'boolean') {
      grammarRows.push([t('editor.countable'), w.grammar.noun.countable ? t('detail.countableC') : t('detail.uncountableU')]);
    }
  }
  if (w.grammar?.verb) {
    const v = w.grammar.verb;
    if (v.thirdPerson) grammarRows.push([t('editor.thirdPerson'), v.thirdPerson]);
    if (v.pastSimple) grammarRows.push([t('editor.pastSimple'), v.pastSimple]);
    if (v.pastParticiple) grammarRows.push([t('editor.pastParticiple'), v.pastParticiple]);
    if (v.gerund) grammarRows.push([t('editor.gerund'), v.gerund]);
    const flags = [v.irregular && t('editor.irregular'), v.phrasal && t('editor.phrasal')].filter(Boolean);
    if (flags.length) grammarRows.push([t('detail.forms'), flags.join(' · ')]);
  }
  if (w.grammar?.adjective) {
    const a = w.grammar.adjective;
    if (a.comparative) grammarRows.push([t('editor.comparative'), a.comparative]);
    if (a.superlative) grammarRows.push([t('editor.superlative'), a.superlative]);
  }
  if (w.grammar?.adverb) {
    const adv = w.grammar.adverb;
    if (adv.derivedFrom) grammarRows.push([t('detail.baseAdjective'), adv.derivedFrom]);
    if (adv.position) grammarRows.push([t('detail.sentencePosition'), adv.position]);
  }
  if (w.grammar?.other?.patternTr) {
    grammarRows.push([t('detail.usagePattern'), w.grammar.other.patternTr]);
  }

  const grammarLesson = POS_TO_GRAMMAR_LESSON[w.partOfSpeech];

  return (
    <div className="screen">
      <TopBar title={t('detail.title')} icon={<BookOpen size={19} />} onBack={back} solidProfile />
      <div className="screen-body no-nav">
        <div className="card detail-hero anim-in">
          <div className="detail-meta" style={{ marginBottom: '0.5rem' }}>
            <LevelBadge level={w.level} solid />
            <PosBadge partOfSpeech={w.partOfSpeech} />
            <span className={`chip ${state === 'learned' ? 'green' : state === 'struggling' ? 'rose' : ''}`}>{t(`common.${state}`)}</span>
          </div>
          <div className="detail-word-row">
            <span className="detail-word lingua-word-serif">{w.word}</span>
            <button className="icon-btn" onClick={() => speak(w.word)} aria-label={t('learn.playAudio')}><Volume2 size={17} /></button>
            <button className={`icon-btn ${w.favorite ? 'fav' : 'fav-off'}`} onClick={() => toggleFavorite(w.id)} aria-label={t('common.favorites')}>
              <Heart size={17} fill={w.favorite ? 'currentColor' : 'none'} />
            </button>
          </div>
          {(w.phonetic || w.pronunciation) ? (
            <div style={{ marginBottom: '0.55rem' }}>
              <PronunciationLine phonetic={w.phonetic} pronunciation={w.pronunciation} />
            </div>
          ) : null}
          <div className="detail-actions">
            <button className="btn outline" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem' }} onClick={() => push({ name: 'wordEditor', id: w.id })}>
              <Pencil size={14} /> {t('common.edit')}
            </button>
            <button className="btn outline" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem' }} onClick={share}>
              <Share2 size={14} /> {t('detail.share')}
            </button>
            <button className="btn outline" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem' }} onClick={() => { addToReviewList([w.id]); toast(t('detail.addedToReview')); }}>
              <Clock size={14} /> {t('detail.addToReviewList')}
            </button>
            <button className="btn danger-outline" style={{ padding: '0.55rem 0.9rem', fontSize: '0.8rem' }} onClick={() => setConfirmDel(true)}>
              <Trash2 size={14} /> {t('common.delete')}
            </button>
          </div>
        </div>

        <div className="card detail-section anim-in-1">
          <div className="detail-section-title">
            {w.meanings[0]?.senseType && SENSE_LABEL_KEYS[w.meanings[0].senseType]
              ? t(SENSE_LABEL_KEYS[w.meanings[0].senseType])
              : t('detail.primaryMeaning')}
          </div>
          <div className="detail-meaning">{w.meanings[0]?.tr}</div>
          {w.meanings[0]?.en ? <div className="detail-meaning-en">{w.meanings[0].en}</div> : null}
          {w.meanings.length > 1 ? (
            <>
              <div className="detail-section-title" style={{ marginTop: '0.9rem' }}>{t('detail.altMeanings')}</div>
              {w.meanings.slice(1).map((m) => (
                <div className="sense-item" key={m.id}>
                  <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>{m.tr}</span>
                  {m.senseType && SENSE_LABEL_KEYS[m.senseType] ? (
                    <span className="sense-context">{t(SENSE_LABEL_KEYS[m.senseType])}</span>
                  ) : null}
                  {m.context ? <span className="sense-context">{m.context}</span> : null}
                  {m.en ? <div className="detail-meaning-en">{m.en}</div> : null}
                </div>
              ))}
            </>
          ) : null}
        </div>

        {(w.usageNotes?.turkishTrap || w.usageNotes?.falseFriend || w.usageNotes?.registerNote) ? (
          <div className="card detail-section anim-in-1">
            <div className="detail-section-title">{t('detail.usageWarnings')}</div>
            {w.usageNotes.turkishTrap ? (
              <p style={{ fontSize: '0.85rem', lineHeight: 1.55, color: 'var(--text-2)', marginBottom: '0.35rem' }}>
                <strong>{t('detail.turkishTrap')}</strong> {w.usageNotes.turkishTrap}
              </p>
            ) : null}
            {w.usageNotes.falseFriend ? (
              <p style={{ fontSize: '0.85rem', lineHeight: 1.55, color: 'var(--rose-text)', marginBottom: '0.35rem' }}>
                <strong>{t('detail.falseFriend')}</strong> {w.usageNotes.falseFriend}
              </p>
            ) : null}
            {w.usageNotes.registerNote ? (
              <p style={{ fontSize: '0.84rem', lineHeight: 1.5, color: 'var(--text-3)' }}>
                <strong>{t('detail.registerNote')}</strong> {w.usageNotes.registerNote}
              </p>
            ) : null}
          </div>
        ) : null}

        {(w.frequencyBand || w.usageGoal || family) ? (
          <div className="card detail-section anim-in-2">
            <div className="detail-section-title">{t('detail.metadata')}</div>
            <div className="tag-wrap">
              {w.frequencyBand ? (
                <span className="chip gray">{t('words.frequency')}: {t(`common.${w.frequencyBand}`)}</span>
              ) : null}
              {w.usageGoal ? (
                <span className="chip gray">{t('words.usageGoal')}: {t(`common.${w.usageGoal}`)}</span>
              ) : null}
              {family ? (
                <span className="chip gray">{t('words.familyRole')}: {t(FAMILY_ROLE_LABELS[family.role])}</span>
              ) : null}
              {family ? (
                <span className="chip gray">{t('detail.familyRoot')}: {family.root}</span>
              ) : null}
            </div>
            {familyMemberNames.length > 0 ? (
              <>
                <div className="field-label" style={{ marginTop: '0.7rem' }}>{t('detail.familyMembers')}</div>
                <div className="tag-wrap" style={{ marginTop: '0.35rem' }}>
                  {familyMemberNames.map((member) => {
                    const match = familyMembers.find((x) => x.word.toLowerCase() === member.toLowerCase());
                    return match && match.id !== w.id ? (
                      <button key={match.id} className="relation-chip" onClick={() => push({ name: 'wordDetail', id: match.id })}>
                        {member}
                      </button>
                    ) : (
                      <span key={match?.id ?? member} className="relation-chip syn">{member}</span>
                    );
                  })}
                </div>
              </>
            ) : null}
          </div>
        ) : null}

        {w.collocations.length > 0 ? (
          <div className="card detail-section anim-in-2">
            <div className="detail-section-title">{t('detail.collocations')}</div>
            <div className="tag-wrap">
              {w.collocations.map((c) => <span key={c} className="relation-chip syn">{c}</span>)}
            </div>
          </div>
        ) : null}

        {grammarRows.length > 0 ? (
          <div className="card detail-section anim-in-2">
            <div className="detail-section-title">{w.partOfSpeech === 'verb' ? t('detail.conjugation') : t('editor.grammar')}</div>
            <table className="grammar-table">
              <tbody>
                {grammarRows.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}
              </tbody>
            </table>
          </div>
        ) : null}

        {w.examples.length > 0 ? (
          <div className="card detail-section anim-in-2">
            <div className="detail-section-title">{t('common.examples')}</div>
            {w.examples.map((e) => (
              <div className="example-item" key={e.id}>
                <div className="example-de">
                  <button onClick={() => speak(e.en)} aria-label={t('learn.playAudio')}><Volume2 size={14} /></button>
                  <span>"{e.en}"</span>
                </div>
                {e.tr ? <div className="example-tr">{e.tr}</div> : null}
              </div>
            ))}
          </div>
        ) : null}

        {(w.synonyms.length > 0 || w.antonyms.length > 0 || w.relatedWords.length > 0) ? (
          <div className="card detail-section">
            <div className="detail-section-title">{t('detail.relations')}</div>
            <div className="tag-wrap">
              {w.synonyms.map((s) => <span key={'s' + s} className="relation-chip syn">≈ {s}</span>)}
              {w.antonyms.map((s) => <span key={'a' + s} className="relation-chip ant">↔ {s}</span>)}
              {w.relatedWords.map((s) => <span key={'r' + s} className="relation-chip">{s}</span>)}
            </div>
          </div>
        ) : null}

        {(w.tags.length > 0 || wordCols.length > 0) ? (
          <div className="card detail-section">
            <div className="detail-section-title">{t('detail.tags')} · {t('common.collections')}</div>
            <div className="tag-wrap">
              {w.tags.map((tag) => <span key={tag} className="chip gray">#{tag}</span>)}
              {wordCols.map((c) => (
                <button key={c.id} className="chip" style={{ background: c.color + '22', color: c.color }} onClick={() => push({ name: 'collectionDetail', id: c.id })}>
                  <Bookmark size={11} /> {c.name}
                </button>
              ))}
              <button className="chip gray" onClick={() => setColPicker(true)}>+ {t('detail.moveToCollection')}</button>
            </div>
          </div>
        ) : (
          <div className="card detail-section">
            <button className="add-inline" onClick={() => setColPicker(true)}><Bookmark size={14} /> {t('detail.moveToCollection')}</button>
          </div>
        )}

        {w.notes ? (
          <div className="card detail-section">
            <div className="detail-section-title">{t('detail.notes')}</div>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--text-2)' }}>{w.notes}</p>
          </div>
        ) : null}

        {/* Grammar lesson shortcut */}
        {grammarLesson ? (
          <div className="card detail-section">
            <div className="detail-section-title">{t('detail.relatedGrammarTopic')}</div>
            <button
              className="practice-card"
              style={{ marginTop: '0.4rem' }}
              onClick={() => push({ name: 'grammar', lessonId: grammarLesson.lessonId })}
            >
              <GraduationCap size={18} style={{ color: 'var(--primary)', flexShrink: 0 }} />
              <span className="practice-card-body">
                <span className="practice-card-title">{t(grammarLesson.labelKey)}</span>
                <div className="practice-card-desc">{t('detail.grammarLessonLink')}</div>
              </span>
              <ChevronRight size={15} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
            </button>
          </div>
        ) : null}

        <div className="card detail-section">
          <div className="detail-section-title">{t('detail.learningStatus')}</div>
          <div className="learn-state-row">
            <span className={`status-dot ${state}`} style={{ width: '0.7rem', height: '0.7rem' }} />
            <span className="learn-state-label">{t(`common.${state}`)}</span>
            <span className="chip gray" style={{ marginLeft: 'auto' }}>{dueLabel()}</span>
          </div>
          <table className="grammar-table" style={{ marginTop: '0.6rem' }}>
            <tbody>
              <tr><td>{t('detail.lastReview')}</td><td>{w.srs.lastReview ? fmtDate(w.srs.lastReview) : '—'}</td></tr>
              <tr><td>{t('detail.nextReview')}</td><td>{w.srs.due ? fmtDate(w.srs.due) : '—'}</td></tr>
              <tr><td>{t('detail.performance')}</td><td>{t('detail.reviewsCount', { n: w.stats.reviews })} · {t('detail.accuracy', { n: accuracy })}</td></tr>
            </tbody>
          </table>
          {w.stats.reviews > 0 ? (
            <div className="perf-bar"><div className="perf-fill" style={{ width: `${accuracy}%` }} /></div>
          ) : null}
          <button className="btn gradient block" style={{ marginTop: '0.9rem' }} onClick={() => push({ name: 'session', mode: 'flashcard', wordIds: [w.id] })}>
            <CheckCircle2 size={16} /> {t('home.startReview')}
          </button>
        </div>
      </div>

      {confirmDel ? (
        <ConfirmModal
          title={t('common.delete')} desc={t('detail.deleteWordConfirm', { w: w.word })}
          confirmLabel={t('common.delete')} danger
          onConfirm={() => {
            deleteWords([w.id]);
            back();
            toast(t('words.wordDeleted'), 'ok', t('common.undo'), undoDelete);
          }}
          onClose={() => setConfirmDel(false)}
        />
      ) : null}

      {colPicker ? (
        <Modal title={t('detail.moveToCollection')} onClose={() => setColPicker(false)}>
          {collections.length === 0 ? <p className="modal-desc">{t('collections.emptyDesc')}</p> : collections.map((c) => (
            <button key={c.id} className="lang-option" onClick={() => { assignToCollection(c.id, [w.id]); toast(t('common.saved')); setColPicker(false); }}>
              <span className="legend-dot" style={{ background: c.color, width: '0.8rem', height: '0.8rem' }} />
              {c.name}
              {c.wordIds.includes(w.id) ? <CheckCircle2 size={17} className="check" /> : <ChevronRight size={16} style={{ marginLeft: 'auto', color: 'var(--text-3)' }} />}
            </button>
          ))}
        </Modal>
      ) : null}
    </div>
  );
}

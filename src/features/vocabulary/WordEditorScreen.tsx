import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen, Languages, Shapes, MessageSquare, Link2, Tag, Mic, GraduationCap,
  Plus, X, Save, AlertTriangle, ExternalLink, Search,
} from 'lucide-react';
import { useStore, newWord } from '../../core/store';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import {
  LEVELS, WORD_TYPES, Word, WordType, foldEnglishSearch, normalizeEnglish, uid,
} from '../../core/types';
import { TopBar, Modal, Switch } from '../../shared/ui';
import { toast } from '../../shared/toastStore';

export default function WordEditorScreen({ id }: { id?: string }) {
  const { t } = useI18n();
  const words = useStore((s) => s.words);
  const collections = useStore((s) => s.collections);
  const addWord = useStore((s) => s.addWord);
  const updateWord = useStore((s) => s.updateWord);
  const addMeaning = useStore((s) => s.addMeaning);
  const assignToCollection = useStore((s) => s.assignToCollection);
  const { back, push } = useNav();

  const existing = id ? words.find((w) => w.id === id) : undefined;
  const [draft, setDraft] = useState<Word>(() => (existing ? structuredClone(existing) : newWord()));
  const [mode, setMode] = useState<'quick' | 'detailed'>('quick');
  const [dirty, setDirty] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [dupOpen, setDupOpen] = useState(false);
  const [error, setError] = useState('');
  const [selCols, setSelCols] = useState<Set<string>>(
    new Set(collections.filter((c) => existing && c.wordIds.includes(existing.id)).map((c) => c.id)),
  );
  const [tagsText, setTagsText] = useState(draft.tags.join(', '));
  const [colText, setColText] = useState(draft.collocations.join(', '));
  const [synText, setSynText] = useState(draft.synonyms.join(', '));
  const [antText, setAntText] = useState(draft.antonyms.join(', '));
  const [relText, setRelText] = useState(draft.relatedWords.join(', '));
  const [liveCheck, setLiveCheck] = useState<{ exact: Word | null; matches: Word[] }>({ exact: null, matches: [] });

  const patch = (p: Partial<Word>) => { setDraft((d) => ({ ...d, ...p })); setDirty(true); };

  const lookupIndex = useMemo(
    () =>
      words
        .filter((w) => w.id !== draft.id)
        .map((w) => ({
          w,
          lower: w.word.normalize('NFC').toLocaleLowerCase('en-US'),
          folded: foldEnglishSearch(w.word),
        })),
    [words, draft.id],
  );

  useEffect(() => {
    const raw = normalizeEnglish(draft.word);
    if (raw.length < 2) {
      setLiveCheck({ exact: null, matches: [] });
      return;
    }
    const timer = setTimeout(() => {
      const lower = raw.toLocaleLowerCase('en-US');
      const folded = foldEnglishSearch(raw);
      let exact: Word | null = null;
      const prefix: Word[] = [];
      const contains: Word[] = [];

      for (const item of lookupIndex) {
        if (item.lower === lower || item.folded === folded) {
          if (!exact || item.w.partOfSpeech === draft.partOfSpeech) exact = item.w;
          continue;
        }
        if (item.folded.startsWith(folded)) {
          if (prefix.length < 4) prefix.push(item.w);
        } else if (folded.length >= 3 && item.folded.includes(folded)) {
          if (contains.length < 3) contains.push(item.w);
        }
      }
      setLiveCheck({ exact, matches: [...prefix, ...contains].slice(0, 4) });
    }, 100);
    return () => clearTimeout(timer);
  }, [draft.word, draft.partOfSpeech, lookupIndex]);

  const duplicate = useMemo(() => {
    const g = normalizeEnglish(draft.word).toLocaleLowerCase('en-US');
    if (!g) return null;
    return words.find((w) => w.id !== draft.id && w.word.toLocaleLowerCase('en-US') === g && w.partOfSpeech === draft.partOfSpeech) ?? null;
  }, [draft.word, draft.partOfSpeech, words, draft.id]);

  const validate = (): boolean => {
    if (!normalizeEnglish(draft.word) || !draft.meanings.some((m) => m.tr.trim())) {
      setError(t('editor.requiredFields'));
      return false;
    }
    setError('');
    return true;
  };

  const splitCsv = (raw: string) => raw.split(',').map((x) => x.trim()).filter(Boolean);

  const persist = (target: Word) => {
    const cleaned: Word = {
      ...target,
      word: normalizeEnglish(target.word),
      phonetic: target.phonetic?.trim() || undefined,
      meanings: target.meanings.filter((m) => m.tr.trim()).map((m) => ({ ...m, tr: m.tr.trim(), en: m.en?.trim() || undefined })),
      examples: target.examples.filter((e) => e.en.trim()),
      collocations: splitCsv(colText),
      tags: splitCsv(tagsText),
      synonyms: splitCsv(synText),
      antonyms: splitCsv(antText),
      relatedWords: splitCsv(relText),
    };
    if (existing) {
      updateWord(cleaned);
      toast(t('editor.updatedFeedback', { w: cleaned.word }));
    } else {
      addWord(cleaned);
      toast(t('editor.savedFeedback', { w: cleaned.word }));
    }
    for (const c of collections) {
      const should = selCols.has(c.id);
      const has = c.wordIds.includes(cleaned.id);
      if (should && !has) assignToCollection(c.id, [cleaned.id]);
      if (!should && has) {
        useStore.getState().setCollectionWords(c.id, c.wordIds.filter((x) => x !== cleaned.id));
      }
    }
    back();
  };

  const save = () => {
    if (!validate()) return;
    if (!existing && duplicate) { setDupOpen(true); return; }
    persist(draft);
  };

  const tryBack = () => (dirty ? setDiscardOpen(true) : back());

  const setType = (tp: WordType) => patch({ partOfSpeech: tp });

  const meaningPatch = (mid: string, p: Partial<{ tr: string; en: string; context: string }>) =>
    patch({ meanings: draft.meanings.map((m) => (m.id === mid ? { ...m, ...p } : m)) });
  const exPatch = (eid: string, p: Partial<{ en: string; tr: string }>) =>
    patch({ examples: draft.examples.map((e) => (e.id === eid ? { ...e, ...p } : e)) });

  return (
    <div className="screen">
      <TopBar title={existing ? t('editor.editTitle') : t('editor.addTitle')} icon={<BookOpen size={19} />} onBack={tryBack} />
      <div className="screen-body no-nav">
        <div className="seg-inline" style={{ margin: '1rem 0', width: 'fit-content' }}>
          <button className={mode === 'quick' ? 'active' : ''} onClick={() => setMode('quick')}>{t('editor.quick')}</button>
          <button className={mode === 'detailed' ? 'active' : ''} onClick={() => setMode('detailed')}>{t('editor.detailed')}</button>
        </div>

        <div className="card form-section anim-in">
          <div className="form-section-title"><Languages size={16} /> {t('editor.englishWord')}</div>
          <div className="field">
            <input
              className="field-input" value={draft.word}
              onChange={(e) => patch({ word: e.target.value })}
              placeholder={t('editor.englishPlaceholder')} autoFocus={!existing}
            />
            {liveCheck.exact ? (
              <div className="live-dup-card anim-in">
                <div className="live-dup-head">
                  <AlertTriangle size={15} />
                  <span>{t('words.duplicateWarn')}</span>
                </div>
                <div className="live-dup-row">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="live-dup-word">
                      {liveCheck.exact.word}
                      <span className="level-chip" style={{ marginLeft: '0.4rem' }}>{liveCheck.exact.level}</span>
                    </div>
                    <div className="live-dup-tr">{liveCheck.exact.meanings[0]?.tr}</div>
                  </div>
                  <button
                    type="button"
                    className="btn outline"
                    style={{ padding: '0.35rem 0.65rem', fontSize: '0.74rem' }}
                    onClick={() => push({ name: 'wordDetail', id: liveCheck.exact!.id })}
                  >
                    <ExternalLink size={13} />
                  </button>
                </div>
              </div>
            ) : null}
            {!liveCheck.exact && liveCheck.matches.length > 0 ? (
              <div className="live-match-box anim-in">
                <div className="live-match-head">
                  <Search size={12} /> ({liveCheck.matches.length})
                </div>
                {liveCheck.matches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="live-match-item"
                    onClick={() => push({ name: 'wordDetail', id: m.id })}
                  >
                    <span className="live-match-de">{m.word}</span>
                    <span className="live-match-tr">{m.meanings[0]?.tr}</span>
                    <span className="level-chip">{m.level}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="field">
            <label className="field-label">{t('editor.phonetic')} ({t('common.optional')})</label>
            <input
              className="field-input" value={draft.phonetic ?? ''}
              onChange={(e) => patch({ phonetic: e.target.value })}
              placeholder={t('editor.phoneticPlaceholder')}
            />
          </div>

          <div className="field">
            <label className="field-label">{t('editor.wordType')}</label>
            <div className="type-scroll">
              {WORD_TYPES.map((tp) => (
                <button key={tp} className={`type-chip ${draft.partOfSpeech === tp ? 'on' : ''}`} onClick={() => setType(tp)}>
                  {t(`common.${tp}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label className="field-label">{t('editor.meanings')}</label>
            {draft.meanings.map((m, i) => (
              <div className="sense-block" key={m.id}>
                {draft.meanings.length > 1 ? (
                  <button className="block-remove" onClick={() => patch({ meanings: draft.meanings.filter((x) => x.id !== m.id) })}><X size={14} /></button>
                ) : null}
                <div className="field" style={{ marginBottom: '0.55rem' }}>
                  <input className="field-input" value={m.tr} onChange={(e) => meaningPatch(m.id, { tr: e.target.value })} placeholder={`${t('editor.meaningTr')}${i === 0 ? ' *' : ''}`} />
                </div>
                <div className="field" style={{ marginBottom: mode === 'detailed' ? '0.55rem' : 0 }}>
                  <input className="field-input" value={m.en ?? ''} onChange={(e) => meaningPatch(m.id, { en: e.target.value })} placeholder={`${t('editor.meaningEn')} (${t('common.optional')})`} />
                </div>
                {mode === 'detailed' ? (
                  <input className="field-input" value={m.context ?? ''} onChange={(e) => meaningPatch(m.id, { context: e.target.value })} placeholder={t('editor.context')} />
                ) : null}
              </div>
            ))}
            <button className="add-inline" onClick={() => patch({ meanings: [...draft.meanings, { id: uid(), tr: '', en: '' }] })}>
              <Plus size={15} /> {t('editor.addMeaning')}
            </button>
          </div>
          {error ? <div className="field-error">{error}</div> : null}
        </div>

        {mode === 'detailed' ? (
          <>
            <GrammarSection draft={draft} patch={patch} />

            <div className="card form-section">
              <div className="form-section-title"><MessageSquare size={16} /> {t('common.examples')}</div>
              {draft.examples.map((e) => (
                <div className="example-block" key={e.id}>
                  <button className="block-remove" onClick={() => patch({ examples: draft.examples.filter((x) => x.id !== e.id) })}><X size={14} /></button>
                  <div className="field" style={{ marginBottom: '0.55rem' }}>
                    <input className="field-input" value={e.en} onChange={(ev) => exPatch(e.id, { en: ev.target.value })} placeholder={t('editor.exampleEn')} />
                  </div>
                  <input className="field-input" value={e.tr} onChange={(ev) => exPatch(e.id, { tr: ev.target.value })} placeholder={t('editor.exampleTr')} />
                </div>
              ))}
              <button className="add-inline" onClick={() => patch({ examples: [...draft.examples, { id: uid(), en: '', tr: '' }] })}>
                <Plus size={15} /> {t('editor.addExample')}
              </button>
            </div>

            <div className="card form-section">
              <div className="form-section-title"><Link2 size={16} /> {t('detail.relations')}</div>
              <div className="field">
                <label className="field-label">{t('editor.collocations')}</label>
                <input className="field-input" value={colText} onChange={(e) => { setColText(e.target.value); setDirty(true); }} placeholder={t('editor.collocationsPlaceholder')} />
              </div>
              <div className="field">
                <label className="field-label">{t('editor.synonyms')}</label>
                <input className="field-input" value={synText} onChange={(e) => { setSynText(e.target.value); setDirty(true); }} placeholder={t('editor.commaSeparated')} />
              </div>
              <div className="field">
                <label className="field-label">{t('editor.antonyms')}</label>
                <input className="field-input" value={antText} onChange={(e) => { setAntText(e.target.value); setDirty(true); }} placeholder={t('editor.commaSeparated')} />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label className="field-label">{t('editor.related')}</label>
                <input className="field-input" value={relText} onChange={(e) => { setRelText(e.target.value); setDirty(true); }} placeholder={t('editor.commaSeparated')} />
              </div>
            </div>

            <div className="card form-section">
              <div className="form-section-title"><Tag size={16} /> {t('editor.tags')} · {t('common.collections')}</div>
              <div className="field">
                <input className="field-input" value={tagsText} onChange={(e) => { setTagsText(e.target.value); setDirty(true); }} placeholder={t('editor.commaSeparated')} />
              </div>
              {collections.length > 0 ? (
                <div className="type-scroll">
                  {collections.map((c) => (
                    <button
                      key={c.id}
                      className={`type-chip ${selCols.has(c.id) ? 'on' : ''}`}
                      onClick={() => {
                        setSelCols((prev) => {
                          const next = new Set(prev);
                          next.has(c.id) ? next.delete(c.id) : next.add(c.id);
                          return next;
                        });
                        setDirty(true);
                      }}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="card form-section">
              <div className="form-section-title"><Mic size={16} /> {t('editor.notes')}</div>
              <textarea className="field-textarea" value={draft.notes ?? ''} onChange={(e) => patch({ notes: e.target.value })} placeholder={t('editor.notesPlaceholder')} />
            </div>
          </>
        ) : null}

        <div className="card form-section">
          <div className="form-section-title"><GraduationCap size={16} /> {t('editor.levelSection')}</div>
          <div className="level-picker">
            {LEVELS.map((l) => (
              <button key={l} className={`level-pick ${draft.level === l ? 'on' : ''}`} onClick={() => patch({ level: l })}>{l}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="editor-footer">
        <button className="btn outline" onClick={tryBack}>{t('common.cancel')}</button>
        <button className="btn primary" onClick={save}><Save size={17} /> {t('common.save')}</button>
      </div>

      {discardOpen ? (
        <Modal title={t('editor.discardTitle')} desc={t('editor.discardDesc')} onClose={() => setDiscardOpen(false)}
          actions={
            <>
              <button className="btn outline" onClick={() => setDiscardOpen(false)}>{t('editor.keepEditing')}</button>
              <button className="btn danger" onClick={back}>{t('editor.discard')}</button>
            </>
          }
        />
      ) : null}

      {dupOpen ? (
        <Modal title={t('words.duplicateWarn')} desc={t('words.duplicateDesc')} onClose={() => setDupOpen(false)}
          actions={
            <>
              <button className="btn outline" onClick={() => {
                if (duplicate) {
                  const m = draft.meanings.find((x) => x.tr.trim());
                  if (m) addMeaning(duplicate.id, m.tr.trim(), m.en?.trim());
                  toast(t('common.saved'));
                  back();
                }
              }}>{t('words.addSense')}</button>
              <button className="btn primary" onClick={() => { setDupOpen(false); persist(draft); }}>{t('words.saveAnyway')}</button>
            </>
          }
        />
      ) : null}
    </div>
  );
}

function GrammarSection({ draft, patch }: { draft: Word; patch: (p: Partial<Word>) => void }) {
  const { t } = useI18n();
  const grammar = draft.grammar ?? {};
  const noun = grammar.noun ?? {};
  const verb = grammar.verb ?? { base: draft.word };
  const adj = grammar.adjective ?? {};

  if (draft.partOfSpeech === 'noun') {
    return (
      <div className="card form-section anim-in">
        <div className="form-section-title"><Shapes size={16} /> {t('editor.grammar')}</div>
        <div className="field">
          <label className="field-label">{t('common.plural')}</label>
          <input className="field-input" value={noun.plural ?? ''}
            onChange={(e) => patch({ grammar: { ...grammar, noun: { ...noun, plural: e.target.value } } })} placeholder="decisions" />
        </div>
        <div className="toggle-line">
          {t('editor.countable')}
          <Switch on={noun.countable !== false} onChange={(v) => patch({ grammar: { ...grammar, noun: { ...noun, countable: v } } })} />
        </div>
      </div>
    );
  }
  if (draft.partOfSpeech === 'verb' || draft.partOfSpeech === 'phrasal' || draft.partOfSpeech === 'phrase') {
    return (
      <div className="card form-section anim-in">
        <div className="form-section-title"><Shapes size={16} /> {t('editor.grammar')}</div>
        <div className="field-row">
          <div className="field">
            <label className="field-label">{t('editor.thirdPerson')}</label>
            <input className="field-input" value={verb.thirdPerson ?? ''} onChange={(e) => patch({ grammar: { ...grammar, verb: { ...verb, base: draft.word, thirdPerson: e.target.value } } })} placeholder="goes" />
          </div>
          <div className="field">
            <label className="field-label">{t('editor.pastSimple')}</label>
            <input className="field-input" value={verb.pastSimple ?? ''} onChange={(e) => patch({ grammar: { ...grammar, verb: { ...verb, base: draft.word, pastSimple: e.target.value } } })} placeholder="went" />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label className="field-label">{t('editor.pastParticiple')}</label>
            <input className="field-input" value={verb.pastParticiple ?? ''} onChange={(e) => patch({ grammar: { ...grammar, verb: { ...verb, base: draft.word, pastParticiple: e.target.value } } })} placeholder="gone" />
          </div>
          <div className="field">
            <label className="field-label">{t('editor.gerund')}</label>
            <input className="field-input" value={verb.gerund ?? ''} onChange={(e) => patch({ grammar: { ...grammar, verb: { ...verb, base: draft.word, gerund: e.target.value } } })} placeholder="going" />
          </div>
        </div>
        <div className="toggle-line">
          {t('editor.irregular')}
          <Switch on={!!verb.irregular} onChange={(v) => patch({ grammar: { ...grammar, verb: { ...verb, base: draft.word, irregular: v } } })} />
        </div>
        <div className="toggle-line">
          {t('editor.phrasal')}
          <Switch on={!!verb.phrasal} onChange={(v) => patch({ grammar: { ...grammar, verb: { ...verb, base: draft.word, phrasal: v } } })} />
        </div>
      </div>
    );
  }
  if (draft.partOfSpeech === 'adjective') {
    return (
      <div className="card form-section anim-in">
        <div className="form-section-title"><Shapes size={16} /> {t('editor.grammar')}</div>
        <div className="field-row">
          <div className="field">
            <label className="field-label">{t('editor.comparative')}</label>
            <input className="field-input" value={adj.comparative ?? ''} onChange={(e) => patch({ grammar: { ...grammar, adjective: { ...adj, comparative: e.target.value } } })} placeholder="better" />
          </div>
          <div className="field">
            <label className="field-label">{t('editor.superlative')}</label>
            <input className="field-input" value={adj.superlative ?? ''} onChange={(e) => patch({ grammar: { ...grammar, adjective: { ...adj, superlative: e.target.value } } })} placeholder="best" />
          </div>
        </div>
      </div>
    );
  }
  return null;
}

import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, Volume2, Zap } from 'lucide-react';
import { useStore } from '../../core/store';
import { useNav } from '../../app/navigation';
import { loadMistakesDataset } from '../../core/datasetLoaders';
import { LEVELS, Level, MistakeCategory } from '../../core/types';
import { TopBar, Modal } from '../../shared/ui';
import { speakEnglish } from '../../core/audio';
import { toast } from '../../shared/toastStore';

const CATEGORIES: { id: 'all' | MistakeCategory; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'grammar', label: 'Gramer' },
  { id: 'preposition', label: 'Edatlar' },
  { id: 'vocabulary', label: 'False Friends' },
  { id: 'tense', label: 'Zamanlar' },
  { id: 'collocation', label: 'Collocation' },
];

export default function MistakesScreen() {
  const mistakes = useStore((s) => s.mistakes);
  const settings = useStore((s) => s.settings);
  const toggleMistakeResolved = useStore((s) => s.toggleMistakeResolved);
  const addMistake = useStore((s) => s.addMistake);
  const { back, push } = useNav();

  const [cat, setCat] = useState<'all' | MistakeCategory>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | Level>('all');
  const [remoteMistakes, setRemoteMistakes] = useState<typeof mistakes>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [userText, setUserText] = useState('');
  const [correction, setCorrection] = useState('');
  const [explanationTr, setExplanationTr] = useState('');
  const [newCat, setNewCat] = useState<MistakeCategory>('grammar');

  useEffect(() => {
    void loadMistakesDataset().then((d) => {
      if (d) setRemoteMistakes(d.mistakes);
    });
  }, []);

  const mergedMistakes = useMemo(() => {
    const byId = new Map(mistakes.map((m) => [m.id, m]));
    for (const rm of remoteMistakes) {
      const existing = byId.get(rm.id);
      if (existing) {
        byId.set(rm.id, { ...rm, ...existing, level: existing.level ?? rm.level, turkishEquivalent: existing.turkishEquivalent ?? rm.turkishEquivalent });
      } else {
        byId.set(rm.id, rm);
      }
    }
    return [...byId.values()];
  }, [mistakes, remoteMistakes]);

  const filtered = useMemo(
    () => mergedMistakes.filter((m) => {
      if (cat !== 'all' && m.category !== cat) return false;
      if (levelFilter !== 'all' && m.level !== levelFilter) return false;
      return true;
    }),
    [mergedMistakes, cat, levelFilter],
  );

  const miniIds = useMemo(
    () => [...new Set(
      mergedMistakes.filter((m) => !m.resolved && m.wordId).map((m) => m.wordId as string),
    )].slice(0, 15),
    [mergedMistakes],
  );

  const speak = (text: string) =>
    speakEnglish(text, settings.ttsRate, settings.ttsAccent, () => toast('İngilizce ses bulunamadı', 'err'));

  const save = () => {
    if (!userText.trim() || !correction.trim()) return;
    addMistake({
      category: newCat,
      userText: userText.trim(),
      correction: correction.trim(),
      explanationTr: explanationTr.trim() || 'Kişisel düzeltme notu.',
    });
    setUserText(''); setCorrection(''); setExplanationTr('');
    setAddOpen(false);
    toast('Hata defterine eklendi');
  };

  return (
    <div className="screen">
      <TopBar
        title="Hata Defteri & Sahte Dostlar"
        icon={<AlertTriangle size={18} />}
        onBack={back}
        right={
          <button className="topbar-btn solid" onClick={() => setAddOpen(true)} aria-label="Hata ekle">
            <Plus size={17} />
          </button>
        }
      />
      <div className="screen-body no-nav">
        <p className="muted anim-in" style={{ fontSize: '0.84rem', margin: '0.85rem 0' }}>
          Türkçe düşünmekten kaynaklanan en yaygın hatalar, False Friends (sahte dost kelimeler) ve kişisel düzeltmelerin.
        </p>

        {miniIds.length > 0 ? (
          <button className="btn gradient block anim-in-1" style={{ marginBottom: '0.85rem' }}
            onClick={() => push({ name: 'session', mode: 'flashcard', wordIds: miniIds })}>
            <Zap size={16} /> Yanlışlarımla mini oturum ({miniIds.length})
          </button>
        ) : null}

        <div className="filter-row anim-in-1">
          <button className={`filter-chip ${levelFilter === 'all' ? 'active' : ''}`} onClick={() => setLevelFilter('all')}>Tümü</button>
          {LEVELS.map((l) => (
            <button key={l} className={`filter-chip ${levelFilter === l ? 'active' : ''}`} onClick={() => setLevelFilter(levelFilter === l ? 'all' : l)}>{l}</button>
          ))}
        </div>

        <div className="type-scroll anim-in-1" style={{ marginBottom: '0.85rem' }}>
          {CATEGORIES.map((c) => (
            <button key={c.id} className={`type-chip ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>
              {c.label}
            </button>
          ))}
        </div>

        {filtered.map((m) => (
          <div key={m.id} className="card issue-card anim-in" style={{ marginBottom: '0.65rem', opacity: m.resolved ? 0.65 : 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.45rem', gap: '0.4rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                {m.level ? <span className="level-chip">{m.level}</span> : null}
                <span className="lingua-pos-tag">{m.category}</span>
              </div>
              <button
                className="link-btn"
                style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                onClick={() => toggleMistakeResolved(m.id)}
              >
                <CheckCircle2 size={14} /> {m.resolved ? 'Öğrenildi (Geri Al)' : 'Düzelttim'}
              </button>
            </div>
            <div className="issue-diff">
              <span className="issue-wrong">✕ {m.userText}</span>
              <span className="issue-right" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                ✓ {m.correction}
                <button className="icon-btn sm" onClick={() => speak(m.correction)} aria-label="Dinle"><Volume2 size={13} /></button>
              </span>
            </div>
            {m.turkishEquivalent ? (
              <div className="muted-3" style={{ fontSize: '0.76rem', marginTop: '0.35rem', fontWeight: 600 }}>
                Türkçe karşılık: “{m.turkishEquivalent}”
              </div>
            ) : null}
            <p className="muted" style={{ fontSize: '0.8rem', marginTop: '0.35rem', lineHeight: 1.5 }}>{m.explanationTr}</p>
          </div>
        ))}
      </div>

      {addOpen ? (
        <Modal
          title="Yeni Hata / Not Ekle"
          onClose={() => setAddOpen(false)}
          actions={
            <>
              <button className="btn outline" onClick={() => setAddOpen(false)}>Vazgeç</button>
              <button className="btn primary" disabled={!userText.trim() || !correction.trim()} onClick={save}>Kaydet</button>
            </>
          }
        >
          <div className="field">
            <label className="field-label">Kategori</label>
            <select className="field-select" value={newCat} onChange={(e) => setNewCat(e.target.value as MistakeCategory)}>
              <option value="grammar">Gramer</option>
              <option value="preposition">Edatlar</option>
              <option value="vocabulary">Kelime / False Friend</option>
              <option value="tense">Zamanlar</option>
              <option value="collocation">Collocation</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label">Yanlış Cümle / İfade</label>
            <input className="field-input" value={userText} onChange={(e) => setUserText(e.target.value)} placeholder="örn. I am agree with this" />
          </div>
          <div className="field">
            <label className="field-label">Doğrusu</label>
            <input className="field-input" value={correction} onChange={(e) => setCorrection(e.target.value)} placeholder="örn. I agree with this" />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label className="field-label">Neden? (Türkçe açıklama)</label>
            <textarea className="field-textarea" value={explanationTr} onChange={(e) => setExplanationTr(e.target.value)} placeholder="Kural veya hatırlatma…" />
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

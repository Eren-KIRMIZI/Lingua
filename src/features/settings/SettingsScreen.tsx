import { useRef, useState } from 'react';
import {
  Settings as SettingsIcon, Languages, GraduationCap, Target, Palette, Sun, Moon, Monitor,
  Type, LayoutList, Sparkles, Volume2, Bell, Database, Download, Upload, FileSpreadsheet,
  Trash2, Info, ChevronRight, Check, Eye, PenLine, Clock, MoonStar, Smartphone, Plus, X,
  RefreshCw, CheckCircle2, AlertCircle, MonitorSmartphone, BarChart3, Flame, Scale,
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { useStore } from '../../core/store';
import { isBackupFile, type BackupFile } from '../../core/backup';
import { useNav } from '../../app/navigation';
import { computeStreak } from '../../core/selectors';
import { useI18n } from '../../localization';
import { Settings, TtsAccent, UiLang, WidgetConfig, localDateKey, uid } from '../../core/types';
import { TopBar, Switch, Stepper, Modal, ConfirmModal } from '../../shared/ui';
import { toast } from '../../shared/toastStore';
import { downloadJson, downloadCsv } from '../backup/exporters';
import { deleteAllCloudData, type CloudDeleteProblem } from '../../core/cloudSync';
import { enableNotifications, sendTestNotification, syncNotificationSchedule } from '../notifications/service';
import { speakEnglish } from '../../core/audio';
import WidgetPreview from '../widgets/WidgetPreview';
import { pinWidget, syncWidgetSnapshot } from '../widgets/service';
import CloudSyncCard from './CloudSyncCard';
import DeleteAllModal from './DeleteAllModal';
import {
  APP_VERSION, ReleaseInfo, UpdatePhase, fetchLatestRelease, isNewer, resolveRelease,
  downloadAndInstall, retryInstall, formatBytes,
} from '../updater/service';

const DELETE_PROBLEM_LABELS: Record<CloudDeleteProblem, { tr: string; en: string }> = {
  'local-queue': { tr: 'Yerli yeniden deneme kuyruğu temizlenemedi.', en: 'Local retry queue could not be cleared.' },
  'api-405': { tr: 'Sunucu silme isteğini desteklemiyor (405); Redis kopyası doğrulanamadı.', en: 'Server rejected DELETE (405); the Redis copy could not be verified.' },
  'api-failed': { tr: 'Sunucu yedeği silinemedi.', en: 'Server backup could not be deleted.' },
  'api-response-invalid': { tr: 'Sunucu silmeyi onaylamadı.', en: 'Server did not confirm deletion.' },
  'supabase-unverified': { tr: 'Supabase yedek satırının silindiği doğrulanamadı.', en: 'Supabase backup row could not be verified as deleted.' },
  'social-unverified': { tr: 'Sosyal verilerin silindiği doğrulanamadı.', en: 'Social data could not be verified as deleted.' },
  'signout-failed': { tr: 'Yerel oturum kapatılamadı.', en: 'Local session could not be signed out.' },
};

const PALETTES: { id: string; color: string; label: string }[] = [
  { id: 'lingua', color: '#18231F', label: 'Forest Ink' },
  { id: 'sage', color: '#2D4C41', label: 'Sage' },
  { id: 'orange', color: '#8C3F19', label: 'Terracotta' },
  { id: 'ocean', color: '#1A4760', label: 'Ocean' },
  { id: 'earth', color: '#594425', label: 'Earth' },
  { id: 'bordo', color: '#6B202D', label: 'Bordo' },
  { id: 'gray', color: '#2B3230', label: 'Slate' },
];

export default function SettingsScreen() {
  const { t, lang } = useI18n();
  const { push } = useNav();
  const settings = useStore((s) => s.settings);
  const words = useStore((s) => s.words);
  const collections = useStore((s) => s.collections);
  const reviewLogs = useStore((s) => s.reviewLogs);
  const sessions = useStore((s) => s.sessions);
  const sampleData = useStore((s) => s.sampleData);
  const updateSettings = useStore((s) => s.updateSettings);
  const exportBackup = useStore((s) => s.exportBackup);
  const importBackup = useStore((s) => s.importBackup);
  const undoImport = useStore((s) => s.undoImport);
  const importSnapshot = useStore((s) => s.importSnapshot);
  const resetAll = useStore((s) => s.resetAll);
  const removeSample = useStore((s) => s.removeSample);

  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<BackupFile | null>(null);
  const [delAllOpen, setDelAllOpen] = useState(false);
  const [delSampleOpen, setDelSampleOpen] = useState(false);
  const [dbInfoOpen, setDbInfoOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [licensesOpen, setLicensesOpen] = useState(false);
  const [designId, setDesignId] = useState<string>(settings.widgets[0]?.id ?? '');
  const [manualOpen, setManualOpen] = useState(false);
  const [delDesignOpen, setDelDesignOpen] = useState(false);
  const [updPhase, setUpdPhase] = useState<UpdatePhase>('idle');
  const [release, setRelease] = useState<ReleaseInfo | null>(null);
  const [updProgress, setUpdProgress] = useState(0);
  const [updError, setUpdError] = useState('');

  const set = (p: Partial<Settings>) => updateSettings(p);

  const design = settings.widgets.find((w) => w.id === designId) ?? settings.widgets[0];
  const patchDesign = (p: Partial<WidgetConfig>) => {
    if (!design) return;
    set({ widgets: settings.widgets.map((w) => (w.id === design.id ? { ...w, config: { ...w.config, ...p } } : w)) });
    void syncWidgetSnapshot();
  };
  const addDesign = () => {
    const id = uid();
    const base = design?.config ?? settings.widgets[0].config;
    set({ widgets: [...settings.widgets, { id, name: `Widget ${settings.widgets.length + 1}`, config: { ...base } }] });
    setDesignId(id);
    void syncWidgetSnapshot();
  };
  const removeDesign = () => {
    if (!design || settings.widgets.length <= 1) return;
    const next = settings.widgets.filter((w) => w.id !== design.id);
    set({ widgets: next });
    setDesignId(next[0].id);
    void syncWidgetSnapshot();
  };
  const addToHome = async () => {
    if (!design) return;
    await syncWidgetSnapshot();
    const res = await pinWidget(design.id);
    if (res.supported && res.requested) toast(t('settings.widgetAdded'), 'ok');
    else setManualOpen(true);
  };

  const checkUpdate = async () => {
    const targetRepo = settings.updateRepo?.trim() ?? '';
    if (!targetRepo) { setUpdPhase('failed'); setUpdError(t('settings.updateNoRepo')); return; }
    setUpdPhase('checking'); setUpdError(''); setRelease(null); setUpdProgress(0);
    try {
      const rel = await fetchLatestRelease(targetRepo, settings.updateChannel || 'stable');
      if (!rel) { setUpdPhase('failed'); setUpdError(t('settings.updateNoReleases')); return; }
      if (!isNewer(rel.tag_name)) { setUpdPhase('uptodate'); return; }
      const info = await resolveRelease(rel);
      if ('error' in info) {
        setUpdPhase('failed');
        setUpdError(t(info.error === 'no-asset' ? 'settings.updateNoAsset' : 'settings.updateNoChecksum'));
        return;
      }
      setRelease(info); setUpdPhase('found');
    } catch (e) {
      setUpdPhase('failed');
      setUpdError(e instanceof Error && e.message === 'invalid-repo' ? t('settings.updateNoRepo') : t('settings.updateNetErr'));
    }
  };
  const startDownload = () => {
    if (!release) return;
    void downloadAndInstall(release, setUpdProgress, (p, err) => { setUpdPhase(p); if (err) setUpdError(err); });
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const data: unknown = JSON.parse(text);
      if (!isBackupFile(data)) {
        toast(t('settings.importInvalid'), 'err');
        return;
      }
      setPendingImport(data);
    } catch {
      toast(t('settings.importInvalid'), 'err');
    }
  };

  const doImport = (mode: 'merge' | 'replace') => {
    if (!pendingImport) return;
    const n = importBackup(pendingImport, mode);
    toast(t('settings.importDone', { n }));
    setPendingImport(null);
  };

  const eraseAll = async () => {
    // Close the consent sheet immediately so the user cannot cancel mid-deletion.
    setDelAllOpen(false);
    // Cloud data first: a queued backup could otherwise be flushed after reset.
    const cloud = await deleteAllCloudData();
    resetAll();
    if (!cloud.hadAccount) {
      toast(t('settings.deleteAllDone'));
    } else if (cloud.remoteDeleted) {
      toast(lang === 'tr' ? 'Yerel ve bulut verilerin silindi.' : 'Local and cloud data deleted.');
    } else {
      const detail = cloud.problems
        .map((p) => lang === 'tr' ? DELETE_PROBLEM_LABELS[p].tr : DELETE_PROBLEM_LABELS[p].en)
        .join(' ');
      toast(
        lang === 'tr'
          ? `Yerel veriler silindi; bulut verileri tam doğrulanamadı. ${detail}`
          : `Local data deleted; cloud deletion could not be fully verified. ${detail}`,
        'err',
      );
    }
  };

  const notifToggle = async (on: boolean) => {
    if (on) {
      const ok = await enableNotifications();
      if (!ok) { toast(t('settings.notifPermission'), 'err'); return; }
    }
    set({ notificationsOn: on });
    setTimeout(syncNotificationSchedule, 0);
  };

  const widgetTypeLabel = (tp: WidgetConfig['type']) => {
    const map: Record<WidgetConfig['type'], string> = {
      word: 'wTypeWord', list: 'wTypeList', compact: 'wTypeCompact',
      goal: 'wTypeGoal', review: 'wTypeReview', quiz: 'wTypeQuiz',
    };
    return t(`settings.${map[tp]}`);
  };

  return (
    <div className="screen">
      <TopBar title={t('settings.title')} icon={<SettingsIcon size={18} />} solidProfile />
      <div className="screen-body">
        <p className="muted anim-in" style={{ fontSize: '0.85rem', margin: '0.9rem 0 0' }}>{t('settings.subtitle')}</p>

        <div className="settings-group anim-in" style={{ marginTop: '0.85rem' }}>
          <div className="settings-group-title">{t('tabs.stats')}</div>
          <button
            type="button"
            className="card setting-row"
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => push({ name: 'stats' })}
          >
            <span className="setting-icon" style={{ background: 'var(--tint)', color: 'var(--primary)' }}>
              <BarChart3 size={17} />
            </span>
            <span className="setting-label">
              {t('stats.title')}
              <small className="setting-desc">
                {lang === 'tr'
                  ? `${words.filter((w) => w.srs.state === 'learned').length}/${words.length} öğrenilen · Öğrenme Ormanı & Grafikler`
                  : `${words.filter((w) => w.srs.state === 'learned').length}/${words.length} learned · Learning Forest & Charts`}
              </small>
            </span>
            <span className="chip green" style={{ marginRight: '0.25rem' }}>
              <Flame size={11} /> {computeStreak(reviewLogs, Date.now())}
            </span>
            <ChevronRight size={17} style={{ color: 'var(--text-3)' }} />
          </button>
        </div>

        <div className="settings-group anim-in-1">
          <div className="settings-group-title">{t('settings.langLearning')}</div>
          <div className="card settings-card">
            <div className="setting-row">
              <span className="setting-icon" style={{ background: 'var(--tint)', color: 'var(--primary)' }}><Languages size={16} /></span>
              <span className="setting-label">{t('settings.uiLang')}</span>
              <div className="seg-inline">
                {(['tr', 'en'] as UiLang[]).map((l) => (
                  <button key={l} className={settings.uiLang === l ? 'active' : ''} onClick={() => set({ uiLang: l })}>{l.toUpperCase()}</button>
                ))}
              </div>
            </div>
            <div className="setting-row">
              <span className="setting-icon" style={{ background: 'var(--green-tint)', color: 'var(--green)' }}><GraduationCap size={16} /></span>
              <span className="setting-label">{t('settings.learnLang')}</span>
              <span className="setting-value">🇬🇧 {t('settings.english')}</span>
            </div>
            <div className="setting-row">
              <span className="setting-icon" style={{ background: 'var(--violet-tint)', color: 'var(--violet)' }}><Languages size={16} /></span>
              <span className="setting-label">{t('settings.meaningLang')}</span>
              <div className="seg-inline">
                {(['tr', 'en'] as const).map((l) => (
                  <button key={l} className={settings.meaningLang === l ? 'active' : ''} onClick={() => set({ meaningLang: l })}>{l.toUpperCase()}</button>
                ))}
              </div>
            </div>
            <div className="setting-row">
              <span className="setting-icon" style={{ background: 'var(--amber-tint)', color: 'var(--amber)' }}><Target size={16} /></span>
              <span className="setting-label">{t('settings.dailyGoal')}</span>
              <Stepper value={settings.dailyGoal} min={1} max={100} onChange={(v) => set({ dailyGoal: v })} />
            </div>
            <div className="setting-row">
              <span className="setting-icon" style={{ background: 'var(--blue-tint)', color: 'var(--blue)' }}><PenLine size={16} /></span>
              <span className="setting-label">{t('settings.writingTolerance')}</span>
              <select className="field-select" style={{ width: 'auto', padding: '0.4rem 0.6rem', fontSize: '0.75rem' }}
                value={settings.writingTolerance} onChange={(e) => set({ writingTolerance: e.target.value as Settings['writingTolerance'] })}>
                <option value="strict">{t('settings.tolStrict')}</option>
                <option value="case">{t('settings.tolCase')}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="settings-group anim-in-2">
          <div className="settings-group-title">{t('settings.appearance')}</div>
          <div className="card settings-card">
            <div className="setting-row">
              <span className="setting-icon" style={{ background: 'var(--tint)', color: 'var(--primary)' }}>
                {settings.theme === 'dark' ? <Moon size={16} /> : settings.theme === 'system' ? <Monitor size={16} /> : <Sun size={16} />}
              </span>
              <span className="setting-label">{t('settings.theme')}</span>
              <div className="seg-inline">
                {(['light', 'dark', 'system'] as const).map((th) => (
                  <button key={th} className={settings.theme === th ? 'active' : ''} onClick={() => set({ theme: th })}>
                    {t(`settings.${th}`)}
                  </button>
                ))}
              </div>
            </div>
            <div className="setting-row" style={{ display: 'block' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.7rem' }}>
                <span className="setting-icon" style={{ background: 'var(--magenta-tint)', color: 'var(--magenta)' }}><Palette size={16} /></span>
                <span className="setting-label">{t('settings.palette')}</span>
              </div>
              <div className="palette-row" style={{ padding: 0 }}>
                {PALETTES.map((p) => (
                  <button key={p.id} className={`palette-dot ${settings.palette === p.id ? 'active' : ''}`}
                    style={{ background: p.color }} onClick={() => set({ palette: p.id })} aria-label={p.label} title={p.label}>
                    {settings.palette === p.id ? <Check size={14} strokeWidth={3} /> : null}
                  </button>
                ))}
              </div>
            </div>
            <div className="slider-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <span className="setting-icon" style={{ background: 'var(--blue-tint)', color: 'var(--blue)' }}><Type size={16} /></span>
                <span className="setting-label">{t('settings.fontScale')}</span>
                <span className="setting-value">%{Math.round(settings.fontScale * 100)}</span>
              </div>
              <input type="range" min={0.85} max={1.2} step={0.05} value={settings.fontScale}
                onChange={(e) => set({ fontScale: Number(e.target.value) })} />
            </div>
            <div className="setting-row">
              <span className="setting-icon" style={{ background: 'var(--green-tint)', color: 'var(--green)' }}><LayoutList size={16} /></span>
              <span className="setting-label">{t('settings.density')}</span>
              <div className="seg-inline">
                {(['comfortable', 'compact'] as const).map((d) => (
                  <button key={d} className={settings.density === d ? 'active' : ''} onClick={() => set({ density: d })}>{t(`settings.${d}`)}</button>
                ))}
              </div>
            </div>
            <div className="setting-row">
              <span className="setting-icon" style={{ background: 'var(--amber-tint)', color: 'var(--amber)' }}><Sparkles size={16} /></span>
              <span className="setting-label">{t('settings.reduceMotion')}</span>
              <Switch on={settings.reduceMotion} onChange={(v) => set({ reduceMotion: v })} />
            </div>
          </div>
        </div>

        <div className="settings-group">
          <div className="settings-group-title">{t('settings.sound')}</div>
          <div className="card settings-card">
            <div className="setting-row">
              <span className="setting-icon" style={{ background: 'var(--tint)', color: 'var(--primary)' }}><Volume2 size={16} /></span>
              <span className="setting-label">{t('settings.soundOn')}</span>
              <Switch on={settings.soundOn} onChange={(v) => set({ soundOn: v })} />
            </div>
            <div className="setting-row">
              <span className="setting-icon" style={{ background: 'var(--blue-tint)', color: 'var(--blue)' }}><Languages size={16} /></span>
              <span className="setting-label">{t('settings.ttsAccent')}</span>
              <div className="seg-inline">
                {([['en-US', 'US'], ['en-GB', 'UK']] as [TtsAccent, string][]).map(([acc, label]) => (
                  <button key={acc} className={settings.ttsAccent === acc ? 'active' : ''} onClick={() => set({ ttsAccent: acc })}>{label}</button>
                ))}
              </div>
            </div>
            <div className="slider-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <span className="setting-icon" style={{ background: 'var(--violet-tint)', color: 'var(--violet)' }}><Volume2 size={16} /></span>
                <span className="setting-label">{t('settings.ttsRate')}</span>
                <span className="setting-value">×{settings.ttsRate.toFixed(1)}</span>
              </div>
              <input type="range" min={0.5} max={1.5} step={0.1} value={settings.ttsRate}
                onChange={(e) => set({ ttsRate: Number(e.target.value) })} />
              <button className="btn outline" style={{ marginTop: '0.6rem', padding: '0.5rem 0.9rem', fontSize: '0.78rem' }}
                onClick={() => speakEnglish('Hello! I am building my English vocabulary with Lingua.', settings.ttsRate, settings.ttsAccent, () => toast(t('learn.ttsMissing'), 'err'))}>
                <Volume2 size={14} /> {t('settings.testVoice')}
              </button>
            </div>
          </div>
        </div>

        <div className="settings-group">
          <div className="settings-group-title">{t('settings.notifications')}</div>
          <div className="card settings-card">
            <div className="setting-row">
              <span className="setting-icon" style={{ background: 'var(--rose-tint)', color: 'var(--rose)' }}><Bell size={16} /></span>
              <span className="setting-label">{t('settings.notifOn')}</span>
              <Switch on={settings.notificationsOn} onChange={notifToggle} />
            </div>
            {settings.notificationsOn ? (
              <>
                <div className="setting-row">
                  <span className="setting-label" style={{ paddingLeft: '2.95rem' }}>{t('settings.notifInterval')}</span>
                  <select className="field-select" style={{ width: 'auto', padding: '0.4rem 0.6rem', fontSize: '0.75rem' }}
                    value={settings.notificationInterval}
                    onChange={(e) => { set({ notificationInterval: Number(e.target.value) }); setTimeout(syncNotificationSchedule, 0); }}>
                    {[1, 5, 10, 15, 30, 45, 60, 120, 180, 360].map((m) => (
                      <option key={m} value={m}>{m < 60 ? t('settings.minutesN', { n: m }) : t('settings.hoursN', { n: m / 60 })}</option>
                    ))}
                  </select>
                </div>
                <div className="setting-row">
                  <span className="setting-icon" style={{ background: 'var(--amber-tint)', color: 'var(--amber)' }}><Smartphone size={16} /></span>
                  <span className="setting-label">{t('settings.notifOnOpen')}<small className="setting-desc">{t('settings.notifOnOpenDesc')}</small></span>
                  <Switch on={settings.notifyOnOpen} onChange={(v) => set({ notifyOnOpen: v })} />
                </div>
                <div className="setting-row">
                  <span className="setting-icon" style={{ background: 'var(--tint)', color: 'var(--primary)' }}><Clock size={16} /></span>
                  <span className="setting-label">{t('settings.notifTimes')}<small className="setting-desc">{t('settings.notifTimesDesc')}</small></span>
                  <Switch on={settings.notificationTimesOn} onChange={(v) => { set({ notificationTimesOn: v }); setTimeout(syncNotificationSchedule, 0); }} />
                </div>
                {settings.notificationTimesOn ? (
                  <div className="notif-sub">
                    {settings.notificationTimes.map((tm, i) => (
                      <span className="time-chip" key={`${tm}-${i}`}>
                        <input type="time" className="time-input" value={tm}
                          onChange={(e) => {
                            const next = settings.notificationTimes.map((x, j) => (j === i ? e.target.value : x)).sort();
                            set({ notificationTimes: next }); setTimeout(syncNotificationSchedule, 0);
                          }} />
                        <button className="chip-x" aria-label="remove"
                          onClick={() => { set({ notificationTimes: settings.notificationTimes.filter((_, j) => j !== i) }); setTimeout(syncNotificationSchedule, 0); }}>
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                    {settings.notificationTimes.length < 6 ? (
                      <button className="add-time" onClick={() => { set({ notificationTimes: [...settings.notificationTimes, '09:00'].sort() }); setTimeout(syncNotificationSchedule, 0); }}>
                        <Plus size={13} /> {t('settings.addTime')}
                      </button>
                    ) : null}
                  </div>
                ) : null}
                <div className="setting-row">
                  <span className="setting-icon" style={{ background: 'var(--violet-tint)', color: 'var(--violet)' }}><MoonStar size={16} /></span>
                  <span className="setting-label">{t('settings.quietHours')}<small className="setting-desc">{t('settings.quietHoursDesc')}</small></span>
                  <Switch on={settings.quietHoursOn} onChange={(v) => { set({ quietHoursOn: v }); setTimeout(syncNotificationSchedule, 0); }} />
                </div>
                {settings.quietHoursOn ? (
                  <div className="notif-sub">
                    <label className="quiet-field">
                      <span>{t('settings.quietFrom')}</span>
                      <span className="time-chip"><input type="time" className="time-input" value={settings.quietStart}
                        onChange={(e) => { set({ quietStart: e.target.value }); setTimeout(syncNotificationSchedule, 0); }} /></span>
                    </label>
                    <label className="quiet-field">
                      <span>{t('settings.quietTo')}</span>
                      <span className="time-chip"><input type="time" className="time-input" value={settings.quietEnd}
                        onChange={(e) => { set({ quietEnd: e.target.value }); setTimeout(syncNotificationSchedule, 0); }} /></span>
                    </label>
                  </div>
                ) : null}
                <div className="setting-row">
                  <span className="setting-label" style={{ paddingLeft: '2.95rem' }}>{t('settings.notifContent')}</span>
                  <select className="field-select" style={{ width: 'auto', padding: '0.4rem 0.6rem', fontSize: '0.75rem' }}
                    value={settings.notificationContent} onChange={(e) => set({ notificationContent: e.target.value as Settings['notificationContent'] })}>
                    <option value="word">{t('settings.contentWord')}</option>
                    <option value="wordMeaning">{t('settings.contentWordMeaning')}</option>
                    <option value="quiz">{t('settings.contentQuiz')}</option>
                  </select>
                </div>
                <button className="setting-row" onClick={async () => {
                  const ok = await sendTestNotification();
                  toast(ok ? t('settings.notifTest') : t('settings.notifPermission'), ok ? 'ok' : 'err');
                }}>
                  <span className="setting-label" style={{ paddingLeft: '2.95rem', color: 'var(--primary)' }}>{t('settings.notifTest')}</span>
                  <ChevronRight size={16} style={{ color: 'var(--text-3)' }} />
                </button>
              </>
            ) : null}
          </div>
        </div>

        <div className="settings-group">
          <div className="settings-group-title">{t('settings.widget')}</div>
          <div className="card settings-card" style={{ padding: '1rem' }}>
            <p className="muted" style={{ fontSize: '0.78rem', margin: '0 0 0.8rem' }}>{t('settings.widgetHint')}</p>
            <div className="design-list">
              {settings.widgets.map((w) => (
                <button key={w.id} className={`design-chip${w.id === design?.id ? ' active' : ''}`} onClick={() => setDesignId(w.id)}>
                  <span className="dc-name">{w.name}</span>
                  <span className="dc-type">{widgetTypeLabel(w.config.type)}</span>
                </button>
              ))}
              <button className="design-chip add" onClick={addDesign}><Plus size={14} /> {t('settings.widgetNew')}</button>
            </div>

            {design ? (
              <>
                <WidgetPreview config={design.config} />
                <div className="field" style={{ marginTop: '0.9rem' }}>
                  <label className="field-label">{t('settings.widgetName')}</label>
                  <input className="field-input" value={design.name} maxLength={24}
                    onChange={(e) => set({ widgets: settings.widgets.map((w) => (w.id === design.id ? { ...w, name: e.target.value } : w)) })} />
                </div>
                <div className="field-row">
                  <div className="field">
                    <label className="field-label">{t('settings.widgetType')}</label>
                    <select className="field-select" value={design.config.type} onChange={(e) => patchDesign({ type: e.target.value as WidgetConfig['type'] })}>
                      <option value="word">{t('settings.wTypeWord')}</option>
                      <option value="list">{t('settings.wTypeList')}</option>
                      <option value="compact">{t('settings.wTypeCompact')}</option>
                      <option value="goal">{t('settings.wTypeGoal')}</option>
                      <option value="review">{t('settings.wTypeReview')}</option>
                      <option value="quiz">{t('settings.wTypeQuiz')}</option>
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">{t('settings.widgetSize')}</label>
                    <div className="seg-inline">
                      {(['small', 'medium', 'large'] as const).map((s) => (
                        <button key={s} className={design.config.size === s ? 'active' : ''} onClick={() => patchDesign({ size: s })}>
                          {t(s === 'small' ? 'settings.sizeS' : s === 'medium' ? 'settings.sizeM' : 'settings.sizeL')}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                {design.config.type === 'list' ? (
                  <div className="field" style={{ marginTop: '0.4rem', marginBottom: '0.4rem' }}>
                    <label className="field-label">{t('settings.widgetListCount')}</label>
                    <div className="seg-inline">
                      {[3, 4, 5].map((cnt) => (
                        <button key={cnt} className={(design.config.listCount ?? 3) === cnt ? 'active' : ''} onClick={() => patchDesign({ listCount: cnt })}>
                          {cnt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
                <div className="field-row">
                  <div className="field">
                    <label className="field-label">{t('settings.widgetAlign')}</label>
                    <div className="seg-inline">
                      <button className={design.config.align === 'left' ? 'active' : ''} onClick={() => patchDesign({ align: 'left' })}>{t('settings.alignLeft')}</button>
                      <button className={design.config.align === 'center' ? 'active' : ''} onClick={() => patchDesign({ align: 'center' })}>{t('settings.alignCenter')}</button>
                    </div>
                  </div>
                  <div className="field">
                    <label className="field-label">{t('settings.widgetFont')}</label>
                    <select className="field-select" value={design.config.font} onChange={(e) => patchDesign({ font: e.target.value as WidgetConfig['font'] })}>
                      <option value="sans">{t('settings.fontSans')}</option>
                      <option value="serif">{t('settings.fontSerif')}</option>
                      <option value="mono">{t('settings.fontMono')}</option>
                    </select>
                  </div>
                </div>
                <div style={{ marginTop: '0.6rem' }}>
                  <label className="field-label">{t('settings.widgetPresets')}</label>
                  <div className="preset-grid">
                    <button type="button" className="preset-btn" onClick={() => patchDesign({ bg: '#F4F1E8', text: '#18231F', accent: '#1F4D3F', border: '#D8D5CB', bgOpacity: 100 })}>
                      <div className="preset-swatch" style={{ background: '#F4F1E8', border: '1px solid #D8D5CB' }} />
                      <span>{t('settings.presetLight')}</span>
                    </button>
                    <button type="button" className="preset-btn" onClick={() => patchDesign({ bg: '#18231F', text: '#F4F1E8', accent: '#D6F36A', border: '#2C3C35', bgOpacity: 100 })}>
                      <div className="preset-swatch" style={{ background: '#18231F' }} />
                      <span>{t('settings.presetDark')}</span>
                    </button>
                    <button type="button" className="preset-btn" onClick={() => patchDesign({ bg: '#FCFAF4', text: '#18231F', accent: '#23577A', border: '#D8D5CB', bgOpacity: 80 })}>
                      <div className="preset-swatch" style={{ background: 'rgba(252,250,244,0.8)', border: '1px solid #D8D5CB' }} />
                      <span>{t('settings.presetGlass')}</span>
                    </button>
                    <button type="button" className="preset-btn" onClick={() => patchDesign({ bg: '#D6F36A', text: '#18231F', accent: '#18231F', border: '#B9D64E', bgOpacity: 100 })}>
                      <div className="preset-swatch" style={{ background: '#D6F36A' }} />
                      <span>{t('settings.presetLime')}</span>
                    </button>
                  </div>
                </div>
                <div className="color-grid">
                  {([['bg', 'widgetBg'], ['text', 'widgetText'], ['accent', 'widgetAccent'], ['border', 'widgetBorder']] as const).map(([k, label]) => (
                    <label className="color-field" key={k}>
                      <span>{t(`settings.${label}`)}</span>
                      <input type="color" value={design.config[k]} onChange={(e) => patchDesign({ [k]: e.target.value } as Partial<WidgetConfig>)} />
                    </label>
                  ))}
                </div>
                {([
                  ['fontScale', 'widgetFontScale', 0.85, 1.8, 0.05, `${Math.round(design.config.fontScale * 100)}%`],
                  ['bgOpacity', 'widgetBgOpacity', 25, 100, 5, `${design.config.bgOpacity ?? 100}%`],
                  ['radius', 'widgetRadius', 0, 36, 2, `${design.config.radius}px`],
                  ['borderWidth', 'widgetBorderW', 0, 4, 0.5, `${design.config.borderWidth}px`],
                ] as const).map(([k, label, min, max, step, val]) => (
                  <div className="w-slider" key={k}>
                    <div className="w-slider-head"><span>{t(`settings.${label}`)}</span><b>{val}</b></div>
                    <input type="range" min={min} max={max} step={step} value={design.config[k] ?? (k === 'bgOpacity' ? 100 : 0)}
                      onChange={(e) => patchDesign({ [k]: Number(e.target.value) } as Partial<WidgetConfig>)} />
                  </div>
                ))}
                <div className="widget-toggle-grid">
                  {([['detailed', 'widgetDetailed'], ['showLevel', 'widgetLevel'], ['showMeaning', 'widgetMeaning'], ['showExample', 'widgetExample']] as const).map(([k, label]) => (
                    <div className="mini-toggle" key={k}>
                      <span>{t(`settings.${label}`)}</span>
                      <Switch on={design.config[k]} onChange={(v) => patchDesign({ [k]: v } as Partial<WidgetConfig>)} />
                    </div>
                  ))}
                </div>
                <div className="field-row" style={{ marginTop: '0.7rem' }}>
                  <div className="field">
                    <label className="field-label">{t('settings.widgetSource')}</label>
                    <select className="field-select" value={design.config.source} onChange={(e) => patchDesign({ source: e.target.value as WidgetConfig['source'] })}>
                      <option value="all">{t('settings.srcAll')}</option>
                      <option value="favorites">{t('settings.srcFav')}</option>
                      <option value="daily">{t('settings.srcDaily')}</option>
                      <option value="collection">{t('settings.srcCol')}</option>
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">{t('settings.widgetRefresh')}</label>
                    <select className="field-select" value={design.config.refreshMinutes} onChange={(e) => patchDesign({ refreshMinutes: Number(e.target.value) })}>
                      {[30, 60, 180, 360, 720, 1440].map((m) => (
                        <option key={m} value={m}>{m < 60 ? t('settings.minutesN', { n: m }) : t('settings.hoursN', { n: m / 60 })}</option>
                      ))}
                    </select>
                  </div>
                </div>
                {design.config.source === 'collection' ? (
                  <div className="field">
                    <label className="field-label">{t('settings.srcCol')}</label>
                    <select className="field-select" value={design.config.collectionId ?? ''} onChange={(e) => patchDesign({ collectionId: e.target.value || null })}>
                      <option value="">—</option>
                      {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                ) : null}
                <button className="btn gradient block" onClick={() => void addToHome()}>
                  <MonitorSmartphone size={17} /> {t('settings.widgetAdd')}
                </button>
                {settings.widgets.length > 1 ? (
                  <button className="btn danger-outline block" style={{ marginTop: '0.5rem' }} onClick={() => setDelDesignOpen(true)}>
                    <Trash2 size={15} /> {t('settings.widgetDelete')}
                  </button>
                ) : null}
              </>
            ) : null}
          </div>
        </div>

        <div className="settings-group">
          <div className="settings-group-title">{t('settings.update')}</div>
          <div className="card settings-card" style={{ padding: '1rem' }}>
            <div className="upd-current">
              <span className="setting-icon" style={{ background: 'var(--green-tint)', color: 'var(--green)' }}><RefreshCw size={16} /></span>
              <span className="setting-label">{t('settings.updateCurrent')}</span>
              <span className="setting-value">v{APP_VERSION}</span>
            </div>
            <button className="btn primary block" style={{ marginTop: '0.8rem' }} onClick={() => void checkUpdate()} disabled={updPhase === 'checking' || updPhase === 'downloading' || updPhase === 'verifying'}>
              <RefreshCw size={16} className={updPhase === 'checking' ? 'spin' : ''} />
              {updPhase === 'checking' ? t('settings.updateChecking') : t('settings.updateCheck')}
            </button>

            {updPhase === 'uptodate' ? (
              <div className="upd-status ok"><CheckCircle2 size={16} /> {t('settings.updateUpToDate')}</div>
            ) : null}
            {updPhase === 'found' && release ? (
              <div className="upd-release">
                <div className="upd-release-head">
                  <span className="upd-tag">{release.tag}</span>
                  <b>{t('settings.updateFound')}</b>
                </div>
                <div className="upd-size">{t('settings.updateSize')}: {formatBytes(release.apkSize)}</div>
                {release.notes ? (
                  <>
                    <div className="field-label" style={{ marginTop: '0.6rem' }}>{t('settings.updateNotes')}</div>
                    <pre className="upd-notes">{release.notes}</pre>
                  </>
                ) : null}
                {!Capacitor.isNativePlatform() ? (
                  <p className="muted-3" style={{ fontSize: '0.7rem', margin: '0.5rem 0' }}>{t('settings.updateWebNote')}</p>
                ) : null}
                <button className="btn gradient block" onClick={startDownload}>{t('settings.updateDownload')}</button>
              </div>
            ) : null}
            {updPhase === 'downloading' ? (
              <div className="upd-status">
                <div className="upd-progress-head"><span>{t('settings.updateDownloading')}</span><b>{updProgress}%</b></div>
                <div className="upd-track"><div className="upd-fill" style={{ width: `${updProgress}%` }} /></div>
              </div>
            ) : null}
            {updPhase === 'verifying' ? <div className="upd-status">{t('settings.updateVerifying')}</div> : null}
            {updPhase === 'installing' ? <div className="upd-status ok"><CheckCircle2 size={16} /> {t('settings.updateInstalling')}</div> : null}
            {updPhase === 'permission' ? (
              <div className="upd-status warn">
                <AlertCircle size={16} /> {t('settings.updatePermission')}
                <button className="btn outline" style={{ marginTop: '0.5rem', padding: '0.5rem 0.9rem', fontSize: '0.78rem' }}
                  onClick={async () => { const ok = await retryInstall(); if (ok) setUpdPhase('installing'); }}>{t('settings.updateRetry')}</button>
              </div>
            ) : null}
            {updPhase === 'failed' ? (
              <div className="upd-status err">
                <AlertCircle size={16} /> {t('settings.updateFailed')}{updError ? ` — ${updError}` : ''}
                <button className="btn outline" style={{ marginTop: '0.5rem', padding: '0.5rem 0.9rem', fontSize: '0.78rem' }} onClick={() => void checkUpdate()}>{t('settings.updateRetry')}</button>
              </div>
            ) : null}
          </div>
        </div>

        <CloudSyncCard />

        <div className="settings-group">
          <div className="settings-group-title">{t('settings.data')}</div>
          <div className="card settings-card">
            <button className="setting-row" onClick={() => { downloadJson(exportBackup(), `lingua-backup-${localDateKey(Date.now())}.json`); toast(t('settings.backupDone')); }}>
              <span className="setting-icon" style={{ background: 'var(--green-tint)', color: 'var(--green)' }}><Download size={16} /></span>
              <span className="setting-label">{t('settings.exportJson')}</span>
              <ChevronRight size={16} style={{ color: 'var(--text-3)' }} />
            </button>
            <button className="setting-row" onClick={() => fileRef.current?.click()}>
              <span className="setting-icon" style={{ background: 'var(--blue-tint)', color: 'var(--blue)' }}><Upload size={16} /></span>
              <span className="setting-label">{t('settings.importJson')}</span>
              <ChevronRight size={16} style={{ color: 'var(--text-3)' }} />
            </button>
            {importSnapshot ? (
              <button className="setting-row" onClick={() => {
                const n = undoImport();
                toast(t('settings.importUndoDone', { n }));
              }}>
                <span className="setting-icon" style={{ background: 'var(--amber-tint)', color: 'var(--amber)' }}><RefreshCw size={16} /></span>
                <span className="setting-label">{t('settings.importUndo')}</span>
                <ChevronRight size={16} style={{ color: 'var(--text-3)' }} />
              </button>
            ) : null}
            <button className="setting-row" onClick={() => { downloadCsv(words); toast(t('settings.backupDone')); }}>
              <span className="setting-icon" style={{ background: 'var(--amber-tint)', color: 'var(--amber)' }}><FileSpreadsheet size={16} /></span>
              <span className="setting-label">{t('settings.exportCsv')}</span>
              <ChevronRight size={16} style={{ color: 'var(--text-3)' }} />
            </button>
            <button className="setting-row" onClick={() => setDbInfoOpen(true)}>
              <span className="setting-icon" style={{ background: 'var(--violet-tint)', color: 'var(--violet)' }}><Database size={16} /></span>
              <span className="setting-label">{t('settings.dbInfo')}</span>
              <ChevronRight size={16} style={{ color: 'var(--text-3)' }} />
            </button>
            <button className="setting-row" onClick={() => setPrivacyOpen(true)}>
              <span className="setting-icon" style={{ background: 'var(--green-tint)', color: 'var(--green)' }}><Info size={16} /></span>
              <span className="setting-label">{t('settings.privacyNotice')}</span>
              <ChevronRight size={16} style={{ color: 'var(--text-3)' }} />
            </button>
            {sampleData ? (
              <button className="setting-row" onClick={() => setDelSampleOpen(true)}>
                <span className="setting-icon" style={{ background: 'var(--amber-tint)', color: 'var(--amber)' }}><Eye size={16} /></span>
                <span className="setting-label">{t('onboarding.removeSample')}</span>
                <ChevronRight size={16} style={{ color: 'var(--text-3)' }} />
              </button>
            ) : null}
            <button className="setting-row danger" onClick={() => setDelAllOpen(true)}>
              <span className="setting-icon" style={{ background: 'var(--rose-tint)', color: 'var(--rose)' }}><Trash2 size={16} /></span>
              <span className="setting-label">{t('settings.deleteAll')}</span>
              <ChevronRight size={16} style={{ color: 'var(--text-3)' }} />
            </button>
            <p className="muted" style={{ fontSize: '0.72rem', margin: '0.55rem 0 0', lineHeight: 1.45 }}>
              {lang === 'tr'
                ? 'Silme; yerel verileri, bekleyen bulut kuyruğunu ve hesap bağlıysa bulut yedeğini kapsar. Dışa aktarma JSON/CSV olarak çalışır.'
                : 'Deletion covers local data, the pending cloud queue and, when signed in, the cloud backup. Export is available as JSON/CSV.'}
            </p>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleImportFile(f); e.target.value = ''; }} />
        </div>

        <div className="settings-group">
          <div className="settings-group-title">{t('settings.about')}</div>
          <div className="card settings-card" style={{ padding: '1.1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <img src="/icon.png" alt="Lingua" style={{ width: '3rem', height: '3rem', borderRadius: '0.9rem' }} />
              <div>
                <div style={{ fontWeight: 800 }}>Lingua</div>
                <div className="muted-3" style={{ fontSize: '0.75rem', fontWeight: 600 }}>{t('settings.version')} {APP_VERSION} · {t('settings.storageInfo')}</div>
              </div>
            </div>
            <p className="muted" style={{ fontSize: '0.8rem', lineHeight: 1.6, marginTop: '0.8rem' }}>{t('settings.aboutDesc')}</p>
            <p className="muted-3" style={{ fontSize: '0.72rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Info size={12} /> {t('settings.madeWith')}
            </p>
            <button
              type="button"
              className="setting-row"
              style={{ minHeight: 44 }}
              onClick={() => setLicensesOpen(true)}
            >
              <span className="setting-icon" style={{ background: 'var(--blue-tint)', color: 'var(--blue)' }}><Scale size={16} /></span>
              <span className="setting-label">{t('settings.licenses')}</span>
              <ChevronRight size={16} style={{ color: 'var(--text-3)' }} />
            </button>
          </div>
        </div>
      </div>

      {pendingImport ? (
        <Modal title={t('settings.importPreview')}
          desc={t('settings.importWords', { w: pendingImport.words.length, c: pendingImport.collections?.length ?? 0, r: pendingImport.reviewLogs?.length ?? 0 })}
          onClose={() => setPendingImport(null)}
          actions={
            <>
              <button className="btn outline" onClick={() => doImport('merge')}>{t('settings.merge')}</button>
              <button className="btn danger" onClick={() => doImport('replace')}>{t('settings.replace')}</button>
            </>
          }
        >
          <p className="modal-desc" style={{ marginBottom: 0 }}>⚠ {t('settings.importReplaceWarn')}</p>
        </Modal>
      ) : null}

      {dbInfoOpen ? (
        <Modal title={t('settings.dbInfo')} onClose={() => setDbInfoOpen(false)}>
          <table className="grammar-table">
            <tbody>
              <tr><td>{t('common.words')}</td><td>{words.length}</td></tr>
              <tr><td>{t('common.collections')}</td><td>{collections.length}</td></tr>
              <tr><td>{t('settings.reviewsN', { n: reviewLogs.length })}</td><td>{reviewLogs.length}</td></tr>
              <tr><td>{t('settings.sessionsN', { n: sessions.length })}</td><td>{sessions.length}</td></tr>
              <tr><td>{t('settings.storageInfo')}</td><td>IndexedDB</td></tr>
            </tbody>
          </table>
        </Modal>
      ) : null}

      {privacyOpen ? (
        <Modal title={t('settings.privacyNotice')} onClose={() => setPrivacyOpen(false)}>
          {(['privacyText1', 'privacyText2', 'privacyText3', 'privacyText4'] as const).map((key) => (
            <p key={key} className="modal-desc" style={{ marginBottom: '0.7rem' }}>{t(`settings.${key}`)}</p>
          ))}
        </Modal>
      ) : null}

      {licensesOpen ? (
        <Modal title={t('settings.licenses')} desc={t('settings.licensesIntro')} onClose={() => setLicensesOpen(false)}>
          {(['licensesOriginal', 'licensesFacts', 'licensesNoThirdParty', 'licensesSoftware', 'licensesNoPending', 'licensesPackaging'] as const).map((key) => (
            <p key={key} className="modal-desc" style={{ marginBottom: '0.7rem' }}>{t(`settings.${key}`)}</p>
          ))}
        </Modal>
      ) : null}

      {delAllOpen ? (
        <DeleteAllModal
          t={t}
          onConfirm={() => { void eraseAll(); }}
          onClose={() => setDelAllOpen(false)}
        />
      ) : null}
      {delSampleOpen ? (
        <ConfirmModal title={t('onboarding.removeSample')} desc={t('onboarding.removeSampleConfirm')}
          confirmLabel={t('common.delete')} danger
          onConfirm={() => { removeSample(); toast(t('common.deleted')); }}
          onClose={() => setDelSampleOpen(false)} />
      ) : null}
      {manualOpen ? (
        <Modal title={t('settings.widgetManualTitle')} onClose={() => setManualOpen(false)}>
          <p className="modal-desc" style={{ marginBottom: 0, lineHeight: 1.7 }}>{t('settings.widgetManual')}</p>
        </Modal>
      ) : null}
      {delDesignOpen ? (
        <ConfirmModal title={t('settings.widgetDelete')} desc={t('settings.widgetDeleteConfirm')}
          confirmLabel={t('common.delete')} danger
          onConfirm={() => { removeDesign(); toast(t('common.deleted')); }}
          onClose={() => setDelDesignOpen(false)} />
      ) : null}
    </div>
  );
}

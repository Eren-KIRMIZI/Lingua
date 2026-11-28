import { useEffect, useState } from 'react';
import { Cloud, CloudUpload, CloudDownload, LogIn, LogOut, ShieldCheck, AlertCircle } from 'lucide-react';
import { useStore, BackupFile } from '../../core/store';
import { useI18n } from '../../localization';
import {
  getCurrentSession,
  getSupabaseClient,
  signInWithEmail,
  signOut,
  signUpWithEmail,
} from '../../core/supabase';
import {
  checkCloudHealth,
  CloudHealthStatus,
  flushPendingCloudBackup,
  pullCloudBackup,
  pushCloudBackup,
} from '../../core/cloudSync';
import { Modal } from '../../shared/ui';
import { toast } from '../../shared/toastStore';

export default function CloudSyncCard() {
  const { lang } = useI18n();
  const isTr = lang === 'tr';
  const exportBackup = useStore((s) => s.exportBackup);
  const importBackup = useStore((s) => s.importBackup);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authOpen, setAuthOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [health, setHealth] = useState<CloudHealthStatus | null>(null);
  const [pulledBackup, setPulledBackup] = useState<{
    backup: BackupFile;
    source: string;
    updatedAt?: string;
  } | null>(null);

  const refreshStatus = async () => {
    const [session, h] = await Promise.all([getCurrentSession(), checkCloudHealth()]);
    setUserEmail(session?.user?.email ?? null);
    setHealth(h);
    if (session && h.hasPendingQueue) {
      const flushed = await flushPendingCloudBackup();
      if (flushed) {
        setHealth(await checkCloudHealth());
      }
    }
  };

  useEffect(() => {
    void refreshStatus();
    const sb = getSupabaseClient();
    if (!sb) return;
    const { data } = sb.auth.onAuthStateChange((_ev, session) => {
      setUserEmail(session?.user?.email ?? null);
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  const handleAuth = async () => {
    if (!email.trim() || password.length < 6) {
      toast(isTr ? 'Geçerli e-posta ve en az 6 karakter şifre girin.' : 'Enter valid email and 6+ char password.', 'err');
      return;
    }
    setBusy(true);
    try {
      const res = authMode === 'login'
        ? await signInWithEmail(email.trim(), password)
        : await signUpWithEmail(email.trim(), password);
      if (res.error) {
        toast(res.error.message, 'err');
      } else {
        toast(
          authMode === 'login'
            ? (isTr ? 'Bulut hesabına giriş yapıldı.' : 'Signed in to cloud account.')
            : (isTr ? 'Kayıt tamamlandı! E-posta onayını kontrol et.' : 'Account created! Check email confirmation.'),
          'ok',
        );
        setAuthOpen(false);
        setPassword('');
        await refreshStatus();
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Auth error', 'err');
    } finally {
      setBusy(false);
    }
  };

  const handleCloudUpload = async () => {
    setBusy(true);
    try {
      const res = await pushCloudBackup(exportBackup());
      if (res.ok) {
        toast(
          res.fallbackUsed
            ? (isTr ? 'Yedek güvenli fallback (Upstash/Storage) ile kaydedildi.' : 'Backup saved via fallback store.')
            : (isTr ? 'Bulut yedeği güncellendi!' : 'Cloud backup updated!'),
          'ok',
        );
      } else if (res.provider === 'queued-local') {
        toast(isTr ? 'Çevrimdışı: yedek yerel kuyruğa alındı, bağlanınca gönderilecek.' : 'Offline: queued locally for sync.', 'info');
      } else {
        toast(res.error || (isTr ? 'Bulut yedekleme başarısız.' : 'Cloud backup failed.'), 'err');
      }
      await refreshStatus();
    } finally {
      setBusy(false);
    }
  };

  const handleCloudRestore = async () => {
    setBusy(true);
    try {
      const res = await pullCloudBackup();
      if (!res.backup) {
        toast(isTr ? 'Bulutta kayıtlı yedek bulunamadı.' : 'No cloud backup found.', 'info');
        return;
      }
      setPulledBackup({
        backup: res.backup,
        source: res.source ?? 'supabase',
        updatedAt: res.updatedAt,
      });
    } finally {
      setBusy(false);
    }
  };

  const applyPulled = (mode: 'merge' | 'replace') => {
    if (!pulledBackup) return;
    const n = importBackup(pulledBackup.backup, mode);
    toast(isTr ? `${n} kelime bulut yedeğinden yüklendi.` : `Restored ${n} words from cloud.`, 'ok');
    setPulledBackup(null);
  };

  const configured = health?.supabaseConfigured ?? false;

  return (
    <div className="settings-group">
      <div className="settings-group-title">
        {isTr ? 'Bulut Senkronizasyonu & Yedekleme' : 'Cloud Sync & Fallback Backup'}
      </div>
      <div className="card settings-card" style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.7rem' }}>
          <span className="setting-icon" style={{ background: 'var(--tint)', color: 'var(--primary)' }}>
            <Cloud size={17} />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
              {userEmail
                ? userEmail
                : configured
                  ? (isTr ? 'Bulut Hesabı Bağlı Değil' : 'Not Signed In')
                  : (isTr ? 'Yerel Mod (Supabase .env bekleniyor)' : 'Offline Mode (Awaiting .env)')}
            </div>
            <div className="muted-3" style={{ fontSize: '0.72rem', marginTop: '0.1rem', display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              <span>
                {configured ? '✓ Supabase' : '○ Supabase'}
              </span>
              <span>
                {health?.redisFallbackAvailable ? '✓ Upstash Fallback' : '○ Redis Fallback'}
              </span>
              {health?.lastSyncAt ? (
                <span>
                  · {new Date(health.lastSyncAt).toLocaleTimeString(isTr ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                </span>
              ) : null}
            </div>
          </div>
          {configured && userEmail ? (
            <button
              className="btn outline"
              style={{ padding: '0.42rem 0.7rem', fontSize: '0.75rem' }}
              onClick={() => void signOut().then(refreshStatus)}
            >
              <LogOut size={13} /> {isTr ? 'Çıkış' : 'Sign out'}
            </button>
          ) : configured ? (
            <button
              className="btn primary"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.76rem' }}
              onClick={() => setAuthOpen(true)}
            >
              <LogIn size={14} /> {isTr ? 'Giriş Yap' : 'Sign in'}
            </button>
          ) : null}
        </div>

        {!configured ? (
          <div className="muted-3" style={{ fontSize: '0.75rem', lineHeight: 1.5, padding: '0.6rem 0.75rem', borderRadius: '0.65rem', background: 'var(--surface-2)', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
            <span>
              {isTr
                ? 'İlerleme ve kelimelerin şu an cihazında (IndexedDB) güvende. Supabase ve Upstash Redis anahtarlarını proje kökündeki .env.local dosyasına eklediğinde bulut senkronizasyonu otomatik aktif olur.'
                : 'Your data is safely stored locally in IndexedDB. Add Supabase & Upstash keys to .env.local to enable cloud sync & fallback.'}
            </span>
          </div>
        ) : userEmail ? (
          <>
            {health?.hasPendingQueue ? (
              <div style={{ fontSize: '0.74rem', color: 'var(--amber)', marginBottom: '0.55rem' }}>
                ⏳ {isTr ? 'Bekleyen çevrimdışı yedek var, gönderiliyor...' : 'Pending offline backup queued.'}
              </div>
            ) : null}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
              <button className="btn primary" disabled={busy} onClick={() => void handleCloudUpload()}>
                <CloudUpload size={15} /> {isTr ? 'Buluta Yedekle' : 'Sync to Cloud'}
              </button>
              <button className="btn outline" disabled={busy} onClick={() => void handleCloudRestore()}>
                <CloudDownload size={15} /> {isTr ? 'Buluttan Geri Yükle' : 'Restore Backup'}
              </button>
            </div>
            <div className="muted-3" style={{ fontSize: '0.7rem', marginTop: '0.55rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <ShieldCheck size={13} />
              {isTr
                ? '3 katmanlı koruma: IndexedDB → Supabase → Upstash Redis fallback.'
                : '3-tier resilience: IndexedDB → Supabase → Upstash Redis fallback.'}
            </div>
          </>
        ) : (
          <p className="muted-3" style={{ fontSize: '0.75rem', margin: 0 }}>
            {isTr
              ? 'Verilerini bulutta yedeklemek ve cihazlar arasında taşımak için giriş yap.'
              : 'Sign in to back up and sync your vocabulary across devices.'}
          </p>
        )}
      </div>

      {authOpen ? (
        <Modal
          title={authMode === 'login' ? (isTr ? 'Bulut Hesabına Giriş' : 'Cloud Sign In') : (isTr ? 'Yeni Hesap Oluştur' : 'Create Cloud Account')}
          onClose={() => setAuthOpen(false)}
          actions={
            <>
              <button className="btn outline" onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>
                {authMode === 'login' ? (isTr ? 'Kayıt Ol' : 'Sign Up') : (isTr ? 'Giriş Yap' : 'Log In')}
              </button>
              <button className="btn primary" disabled={busy} onClick={() => void handleAuth()}>
                {busy ? '...' : authMode === 'login' ? (isTr ? 'Giriş' : 'Sign In') : (isTr ? 'Oluştur' : 'Create')}
              </button>
            </>
          }
        >
          <div className="field">
            <label className="field-label">{isTr ? 'E-posta' : 'Email'}</label>
            <input
              type="email"
              className="field-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </div>
          <div className="field">
            <label className="field-label">{isTr ? 'Şifre' : 'Password'}</label>
            <input
              type="password"
              className="field-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
        </Modal>
      ) : null}

      {pulledBackup ? (
        <Modal
          title={isTr ? 'Bulut Yedeği Bulundu' : 'Cloud Backup Found'}
          desc={
            isTr
              ? `Kaynak: ${pulledBackup.source} · ${pulledBackup.backup.words.length} kelime${pulledBackup.updatedAt ? ` (${new Date(pulledBackup.updatedAt).toLocaleString('tr-TR')})` : ''}`
              : `Source: ${pulledBackup.source} · ${pulledBackup.backup.words.length} words`
          }
          onClose={() => setPulledBackup(null)}
          actions={
            <>
              <button className="btn outline" onClick={() => applyPulled('merge')}>
                {isTr ? 'Birleştir' : 'Merge'}
              </button>
              <button className="btn danger" onClick={() => applyPulled('replace')}>
                {isTr ? 'Üzerine Yaz' : 'Replace'}
              </button>
            </>
          }
        >
          <p className="modal-desc" style={{ marginBottom: 0 }}>
            {isTr
              ? 'Birleştir seçeneği yeni kelimeleri ve ilerlemeyi koruyarak ekler; Üzerine Yaz cihazdaki veriyi buluttaki ile değiştirir.'
              : 'Merge adds missing words; Replace overwrites local state with the cloud snapshot.'}
          </p>
        </Modal>
      ) : null}
    </div>
  );
}

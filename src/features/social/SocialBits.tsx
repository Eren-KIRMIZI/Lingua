import { useI18n } from '../../localization';
import type { AvatarTone } from './types';

export function PreviewBadge() {
  const { t } = useI18n();
  return <p className="muted-3 social-mock-note anim-in">{t('common.preview')}</p>;
}

export function Avatar({
  initials, tone, size = 'md', online,
}: { initials: string; tone: AvatarTone; size?: 'sm' | 'md' | 'lg'; online?: boolean }) {
  return (
    <span className={`social-avatar tone-${tone} size-${size}`} aria-hidden="true">
      {initials.slice(0, 2).toUpperCase()}
      {online ? <span className="online-dot" /> : null}
    </span>
  );
}

export function ProgressTrack({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return (
    <span className="social-track" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <span className="social-track-fill" style={{ width: `${pct}%` }} />
    </span>
  );
}

export function MiniWeek({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  return (
    <div className="mini-week" aria-hidden="true">
      {values.map((value, i) => (
        <span key={i} className="mini-week-col">
          <span className="mini-week-bar" style={{ height: `${Math.max(8, (value / max) * 100)}%` }} />
        </span>
      ))}
    </div>
  );
}

export function relativeTime(minutesAgo: number, lang: 'tr' | 'en'): string {
  if (minutesAgo < 60) return lang === 'tr' ? `${minutesAgo} dk önce` : `${minutesAgo}m ago`;
  const hours = Math.round(minutesAgo / 60);
  if (hours < 24) return lang === 'tr' ? `${hours} sa önce` : `${hours}h ago`;
  const days = Math.round(hours / 24);
  return lang === 'tr' ? `${days} gün önce` : `${days}d ago`;
}

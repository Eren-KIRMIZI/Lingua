import { useState } from 'react';
import { Check, Copy, Search, UserPlus, Users } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { EmptyState, TopBar } from '../../shared/ui';
import { toast } from '../../shared/toastStore';
import { Avatar } from './SocialBits';
import { useSocialSnapshot } from './useSocialSnapshot';
import type { SocialInvitation } from './types';

export default function AddFriendScreen() {
  const { t, lang } = useI18n();
  const { back } = useNav();
  const snapshot = useSocialSnapshot();
  const [query, setQuery] = useState('');
  const [handled, setHandled] = useState<Set<string>>(new Set());
  const [sent, setSent] = useState<Set<string>>(new Set());

  const visible = snapshot.invitations.filter(
    (invite) => !handled.has(invite.id) && invite.name.toLocaleLowerCase(lang === 'tr' ? 'tr-TR' : 'en-US').includes(query.trim().toLocaleLowerCase(lang === 'tr' ? 'tr-TR' : 'en-US')),
  );
  const received = visible.filter((i) => i.status === 'received');
  const others = visible.filter((i) => i.status !== 'received');

  const markHandled = (id: string) => setHandled((current) => new Set(current).add(id));
  const sendRequest = (id: string) => {
    setSent((current) => new Set(current).add(id));
    toast(t('friends.mockNote'), 'info');
  };
  const copyCode = () => {
    if (!navigator.clipboard) {
      toast(t('friends.copyFailed'), 'err');
      return;
    }
    void navigator.clipboard.writeText(snapshot.inviteCode)
      .then(() => toast(t('friends.copied')))
      .catch(() => toast(t('friends.copyFailed'), 'err'));
  };

  const statusLabel = (invite: SocialInvitation) => {
    if (invite.status === 'received') return t('friends.requestReceived');
    if (invite.status === 'expired') return t('friends.invitationExpired');
    if (sent.has(invite.id)) return t('friends.requestSent');
    return t('friends.suggestedTitle');
  };

  const renderInvite = (invite: SocialInvitation) => (
    <div key={invite.id} className="card invite-row anim-in">
      <Avatar initials={invite.initials} tone={invite.tone} />
      <div className="invite-copy">
        <div className="invite-name">{invite.name}</div>
        <div className="invite-meta muted">{lang === 'tr' ? invite.mutualTr : invite.mutualEn}</div>
        <div className="invite-status muted-3">{statusLabel(invite)}</div>
      </div>
      {invite.status === 'received' ? (
        <div className="invite-actions">
          <button className="invite-action accept" onClick={() => markHandled(invite.id)} aria-label={`${t('friends.accept')} · ${invite.name}`}>
            <Check size={17} />
          </button>
          <button className="invite-action" onClick={() => markHandled(invite.id)} aria-label={`${t('friends.decline')} · ${invite.name}`}>
            ×
          </button>
        </div>
      ) : invite.status === 'suggested' && !sent.has(invite.id) ? (
        <button className="btn outline social-action" onClick={() => sendRequest(invite.id)}>
          <UserPlus size={15} /> {t('friends.send')}
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="screen social-screen">
      <TopBar title={t('friends.addTitle')} icon={<UserPlus size={19} />} onBack={back} />
      <div className="screen-body no-nav social-body">
        <p className="muted social-subtitle anim-in">{t('friends.addSubtitle')}</p>
        <p className="muted-3 social-mock-note anim-in">{t('friends.mockNote')}</p>

        <label className="social-search">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('friends.searchPlaceholder')}
            aria-label={t('friends.searchPlaceholder')}
          />
        </label>

        <section className="card invite-code-card anim-in-1">
          <span className="invite-code-label">{t('friends.inviteCode')}</span>
          <strong className="invite-code">{snapshot.inviteCode || '—'}</strong>
          <button className="btn outline social-action" onClick={copyCode} disabled={!snapshot.inviteCode}>
            <Copy size={15} /> {t('friends.copyCode')}
          </button>
        </section>

        <div className="section-head"><span className="section-title">{t('friends.pendingTitle')}</span></div>
        {visible.length === 0 ? (
          <EmptyState
            icon={<Users size={28} />}
            title={query ? t('friends.noResults') : t('friends.pendingEmpty')}
            desc={query ? t('friends.noResultsDesc') : t('friends.pendingEmptyDesc')}
          />
        ) : (
          <>
            {received.length > 0 ? <div className="social-stack">{received.map(renderInvite)}</div> : null}
            <div className="section-head"><span className="section-title">{t('friends.suggestedTitle')}</span></div>
            <div className="social-stack">{others.map(renderInvite)}</div>
          </>
        )}
      </div>
    </div>
  );
}

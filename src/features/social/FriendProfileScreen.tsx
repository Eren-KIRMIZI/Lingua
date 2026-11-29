import { useState } from 'react';
import { Flame, Sprout, Trophy, UserMinus, Users } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { ConfirmModal, EmptyState, TopBar } from '../../shared/ui';
import { toast } from '../../shared/toastStore';
import { Avatar, MiniWeek, ProgressTrack } from './SocialBits';
import { getSocialRepository, socialErrorMessageKey } from './socialRepository';
import { refreshSocialSnapshot, useSocialSnapshot } from './useSocialSnapshot';

export default function FriendProfileScreen({ id }: { id: string }) {
  const { t, lang } = useI18n();
  const { back, push } = useNav();
  const snapshot = useSocialSnapshot();
  const repo = getSocialRepository();
  const friend = snapshot.friends.find((f) => f.id === id) ?? null;
  const [confirmRemove, setConfirmRemove] = useState(false);

  const handleRemoveFriend = async () => {
    if (!friend) return;
    try {
      await repo.removeFriend(friend.id);
      refreshSocialSnapshot();
      toast(lang === 'tr' ? 'Arkadaş kaldırıldı' : 'Friend removed', 'ok');
      back();
    } catch (error) {
      toast(t(socialErrorMessageKey(error)), 'err');
    }
  };

  return (
    <div className="screen social-screen">
      <TopBar
        title={t('friends.profileTitle')}
        icon={<Users size={19} />}
        onBack={back}
        right={
          friend ? (
            <button
              className="topbar-btn solid"
              onClick={() => push({ name: 'friendFarm', id: friend.id })}
              aria-label={t('friends.visitFarm')}
            >
              <Sprout size={17} />
            </button>
          ) : undefined
        }
      />
      <div className="screen-body no-nav social-body">
        {!friend ? (
          <EmptyState icon={<Users size={28} />} title={t('friends.noResults')} desc={t('friends.noResultsDesc')} />
        ) : (
          <>
            <section className="card profile-card anim-in">
              <Avatar initials={friend.initials} tone={friend.tone} size="lg" online={friend.online} />
              <div className="profile-copy">
                <div className="profile-name">{friend.name}</div>
                <div className="profile-status muted">
                  {friend.online ? t('friends.online') : lang === 'tr' ? friend.lastActiveTr : friend.lastActiveEn}
                </div>
              </div>
              <span className="chip rose"><Flame size={13} /> {t('friends.streakDays', { n: friend.streak })}</span>
            </section>

            <div className="section-head"><span className="section-title">{t('friends.profileStats')}</span></div>
            <div className="summary-grid social-stats">
              <div className="card summary-card">
                <div className="summary-num indigo">{friend.totalWords}</div>
                <div className="summary-label">{t('friends.totalWords')}</div>
              </div>
              <div className="card summary-card">
                <div className="summary-num green">{friend.learnedWords}</div>
                <div className="summary-label">{t('friends.learnedWords')}</div>
              </div>
            </div>

            <section className="card profile-week anim-in-1">
              <div className="profile-week-head">
                <span>{t('friends.buddyWeekly')}</span>
                <strong>{t('friends.weeklyWords', { n: friend.weeklyWords, goal: friend.weeklyGoal })}</strong>
              </div>
              <MiniWeek values={friend.weeklyActivity} />
              <ProgressTrack value={friend.weeklyWords} max={friend.weeklyGoal} />
            </section>

            <div className="section-head"><span className="section-title">{t('friends.completedChallenges')}</span></div>
            {friend.completedChallenges.length === 0 ? (
              <p className="muted social-empty-line">{t('friends.noCompletedChallenges')}</p>
            ) : (
              <div className="social-stack">
                {friend.completedChallenges.map((cid) => {
                  const challenge = snapshot.challenges.find((c) => c.id === cid);
                  return (
                    <div key={cid} className="card activity-row">
                      <span className="challenge-icon"><Trophy size={16} /></span>
                      <span className="activity-copy">
                        {challenge ? (lang === 'tr' ? challenge.titleTr : challenge.titleEn) : cid}
                      </span>
                      <span className="chip green">{t('friends.joined')}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="social-button-row">
              <button className="btn primary social-action" onClick={() => push({ name: 'friendFarm', id: friend.id })}>
                <Sprout size={16} /> {t('friends.visitFarm')}
              </button>
              {repo.isMock ? (
                <button className="btn outline social-action" onClick={() => toast(t('friends.mockNote'), 'info')}>
                  <Trophy size={16} /> {t('friends.challengeInvite')}
                </button>
              ) : null}
              <button className="btn danger social-action" onClick={() => setConfirmRemove(true)}>
                <UserMinus size={16} /> {lang === 'tr' ? 'Arkadaşı kaldır' : 'Remove friend'}
              </button>
            </div>
            {confirmRemove ? (
              <ConfirmModal
                title={lang === 'tr' ? 'Arkadaş kaldırılsın mı?' : 'Remove friend?'}
                desc={lang === 'tr'
                  ? `${friend.name} ile artık arkadaş olmayacaksınız. Daha sonra yeni istek gönderebilirsiniz.`
                  : `You and ${friend.name} will no longer be friends. You can send a new request later.`}
                confirmLabel={lang === 'tr' ? 'Arkadaşı kaldır' : 'Remove friend'}
                danger
                onConfirm={() => { void handleRemoveFriend(); }}
                onClose={() => setConfirmRemove(false)}
              />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

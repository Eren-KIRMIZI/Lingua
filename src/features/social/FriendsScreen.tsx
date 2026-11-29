import { useEffect } from 'react';
import { Activity, ChevronRight, Flame, Sprout, Trophy, UserPlus, Users } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { EmptyState, TopBar } from '../../shared/ui';
import { toast } from '../../shared/toastStore';
import { Avatar, MiniWeek, ProgressTrack, relativeTime } from './SocialBits';
import { getSocialRepository, markSocialSeen, socialErrorMessageKey } from './socialRepository';
import { refreshSocialSnapshot, useSocialSnapshot } from './useSocialSnapshot';
import type { ActivityItem } from './types';

function ActivityIcon({ kind }: { kind: ActivityItem['kind'] }) {
  if (kind === 'farm') return <Sprout size={16} />;
  if (kind === 'goal') return <Trophy size={16} />;
  if (kind === 'streak') return <Flame size={16} />;
  return <Activity size={16} />;
}

export default function FriendsScreen() {
  const { t, lang } = useI18n();
  const { back, push } = useNav();
  const snapshot = useSocialSnapshot();
  const repo = getSocialRepository();

  useEffect(() => {
    void markSocialSeen()
      .catch(() => undefined)
      .then(() => refreshSocialSnapshot());
  }, []);

  const buddyFriend = snapshot.friends.find((f) => f.id === snapshot.buddy?.friendId) ?? null;
  const joined = new Set(snapshot.challenges.filter((c) => c.joined).map((c) => c.id));

  const preview = () => toast(t('friends.mockNote'), 'info');
  const completeTogether = async () => {
    try {
      await repo.completeBuddyDay();
      refreshSocialSnapshot();
      toast(t(repo.isMock ? 'friends.mockNote' : 'friends.buddySaved'), repo.isMock ? 'info' : 'ok');
    } catch (error) {
      toast(t(socialErrorMessageKey(error)), 'err');
    }
  };
  const toggleJoin = async (id: string) => {
    const next = !joined.has(id);
    try {
      await repo.joinChallenge(id, next);
      refreshSocialSnapshot();
      if (!repo.isMock) toast(t(next ? 'friends.joinedSaved' : 'friends.leftChallenge'), 'ok');
    } catch (error) {
      toast(t(socialErrorMessageKey(error)), 'err');
    }
  };

  return (
    <div className="screen social-screen">
      <TopBar title={t('friends.title')} icon={<Users size={19} />} onBack={back} />
      <div className="screen-body no-nav social-body">
        <p className="muted social-subtitle anim-in">{t('friends.subtitle')}</p>
        {repo.isMock ? <p className="muted-3 social-mock-note anim-in">{t('friends.mockNote')}</p> : null}

        {/* Buddy Streak is the first and largest card. */}
        <div className="section-head">
          <span className="section-title">{t('friends.buddyTitle')}</span>
        </div>
        {snapshot.buddy ? (
          <section className="card buddy-card anim-in-1">
            <div className="buddy-top">
              <span className="buddy-mark"><Flame size={18} /></span>
              <div className="buddy-copy">
                <div className="buddy-days">{t('friends.buddyDays', { n: snapshot.buddy.days })}</div>
                <div className="buddy-sub muted">{t('friends.buddyWeekly')}</div>
              </div>
              <span className="chip green">
                {t('friends.progressText', {
                  value: snapshot.buddy.weeklyDone,
                  target: snapshot.buddy.weeklyTarget,
                  unit: lang === 'tr' ? 'gün' : 'days',
                })}
              </span>
            </div>
            <div className="buddy-pair">
              <Avatar initials="S" tone="lime" size="lg" />
              <span className="buddy-link" aria-hidden="true">↔</span>
              <Avatar
                initials={buddyFriend?.initials ?? '?'}
                tone={buddyFriend?.tone ?? 'green'}
                size="lg"
                online={buddyFriend?.online}
              />
            </div>
            <ProgressTrack value={snapshot.buddy.weeklyDone} max={snapshot.buddy.weeklyTarget} />
            <button className="btn gradient block social-action" onClick={() => void completeTogether()}>
              <Flame size={16} /> {snapshot.buddy.todayCompleted ? t('friends.joined') : t('friends.continueTogether')}
            </button>
          </section>
        ) : (
          <EmptyState
            icon={<Users size={28} />}
            title={t('friends.buddyPreviewEmpty')}
            desc={t('friends.friendsEmptyDesc')}
            actionLabel={t('friends.findBuddy')}
            onAction={() => push({ name: 'addFriend' })}
          />
        )}

        <div className="section-head">
          <span className="section-title">{t('friends.friendsTitle')}</span>
          <button className="link-btn" onClick={() => push({ name: 'addFriend' })}>{t('friends.addFriend')}</button>
        </div>
        {snapshot.friends.length === 0 ? (
          <EmptyState
            icon={<Users size={28} />}
            title={t('friends.friendsEmpty')}
            desc={t('friends.friendsEmptyDesc')}
            actionLabel={t('friends.addFriend')}
            onAction={() => push({ name: 'addFriend' })}
          />
        ) : (
          <div className="social-stack">
            {snapshot.friends.map((friend) => (
              <div key={friend.id} className="card friend-card anim-in">
                <button className="friend-main" onClick={() => push({ name: 'friendProfile', id: friend.id })}>
                  <Avatar initials={friend.initials} tone={friend.tone} online={friend.online} />
                  <span className="friend-info">
                    <span className="friend-name">
                      {friend.name}
                      {friend.online ? <span className="online-label">{t('friends.online')}</span> : null}
                    </span>
                    <span className="friend-meta muted">
                      {t('friends.weeklyWords', { n: friend.weeklyWords, goal: friend.weeklyGoal })}
                      {' · '}
                      {t('friends.streakDays', { n: friend.streak })}
                    </span>
                    <ProgressTrack value={friend.weeklyWords} max={friend.weeklyGoal} />
                  </span>
                  <ChevronRight size={18} className="friend-chevron" />
                </button>
                <div className="friend-foot">
                  <MiniWeek values={friend.weeklyActivity} />
                  <button
                    className="friend-action"
                    onClick={() => push({ name: 'friendFarm', id: friend.id })}
                    aria-label={`${t('friends.visitFarm')} · ${friend.name}`}
                  >
                    <Sprout size={16} /> {t('friends.visitFarm')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="section-head">
          <span className="section-title">{t('friends.challengesTitle')}</span>
        </div>
        {snapshot.challenges.length === 0 ? (
          <EmptyState
            icon={<Trophy size={28} />}
            title={t('friends.challengesEmpty')}
            desc={t('friends.challengesEmptyDesc')}
          />
        ) : (
          <div className="social-stack">
            {snapshot.challenges.map((challenge) => {
              const isJoined = joined.has(challenge.id);
              const unit = lang === 'tr' ? challenge.unitTr : challenge.unitEn;
              return (
                <div key={challenge.id} className="card challenge-card anim-in">
                  <div className="challenge-top">
                    <span className="challenge-icon"><Trophy size={16} /></span>
                    <div className="challenge-copy">
                      <div className="challenge-name">{lang === 'tr' ? challenge.titleTr : challenge.titleEn}</div>
                      <div className="challenge-desc muted">{lang === 'tr' ? challenge.descriptionTr : challenge.descriptionEn}</div>
                    </div>
                    <span className="chip gray">{t('friends.daysLeft', { n: challenge.daysLeft })}</span>
                  </div>
                  <div className="challenge-meta">
                    <span>{t('friends.progressText', { value: challenge.progress, target: challenge.target, unit })}</span>
                    <span>{t('friends.reward', { n: challenge.reward })}</span>
                  </div>
                  <ProgressTrack value={challenge.progress} max={challenge.target} />
                  <button
                    className={`btn block social-action ${isJoined ? 'outline' : 'gradient'}`}
                    onClick={() => (isJoined && repo.isMock ? preview() : void toggleJoin(challenge.id))}
                  >
                    {isJoined ? t('friends.joined') : t('friends.join')}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="section-head">
          <span className="section-title">{t('friends.activityTitle')}</span>
        </div>
        {snapshot.activities.length === 0 ? (
          <EmptyState
            icon={<Activity size={28} />}
            title={t('friends.activityEmpty')}
            desc={t('friends.activityEmptyDesc')}
          />
        ) : (
          <div className="social-stack">
            {snapshot.activities.map((item) => (
              <div key={item.id} className="card activity-row anim-in">
                <span className="activity-icon"><ActivityIcon kind={item.kind} /></span>
                <span className="activity-copy">
                  <span>{lang === 'tr' ? item.textTr : item.textEn}</span>
                  <span className="muted-3 activity-time">{relativeTime(item.minutesAgo, lang)}</span>
                </span>
              </div>
            ))}
          </div>
        )}

        <button className="btn outline block social-bottom-action" onClick={() => push({ name: 'addFriend' })}>
          <UserPlus size={16} /> {t('friends.addFriend')}
        </button>
      </div>
    </div>
  );
}

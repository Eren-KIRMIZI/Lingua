import { Sprout, Users } from 'lucide-react';
import { useNav } from '../../app/navigation';
import { useI18n } from '../../localization';
import { EmptyState, TopBar } from '../../shared/ui';
import { FarmItemSvg } from '../farm/FarmArtwork';
import { FARM_CATALOG_MAP } from '../farm/farmCatalog';
import { Avatar, PreviewBadge } from './SocialBits';
import { getSocialRepository } from './socialRepository';
import { useSocialSnapshot } from './useSocialSnapshot';

export default function FriendFarmScreen({ id }: { id: string }) {
  const { t, lang } = useI18n();
  const { back, setTab } = useNav();
  const snapshot = useSocialSnapshot();
  const repo = getSocialRepository();
  const friend = snapshot.friends.find((f) => f.id === id) ?? null;
  const farm = friend?.farm ?? null;

  return (
    <div className="screen social-screen">
      <TopBar
        title={t('friends.farmVisitTitle')}
        icon={<Sprout size={19} />}
        onBack={back}
        right={
          <button
            className="topbar-btn solid"
            onClick={() => setTab('farm')}
            aria-label={t('friends.backToOwnFarm')}
          >
            <Sprout size={17} />
          </button>
        }
      />
      <div className="screen-body no-nav social-body">
        {repo.isMock ? <PreviewBadge /> : null}
        {!friend || !farm ? (
          <EmptyState icon={<Users size={28} />} title={t('friends.noResults')} desc={t('friends.noResultsDesc')} />
        ) : (
          <>
            <section className="card farm-visit-head anim-in">
              <Avatar initials={friend.initials} tone={friend.tone} online={friend.online} />
              <div className="farm-visit-copy">
                <div className="farm-visit-title">{friend.name}</div>
                <div className="farm-visit-rank muted">{t('friends.farmRank')} · {lang === 'tr' ? farm.rankTr : farm.rankEn}</div>
              </div>
              <button className="btn outline social-action" onClick={() => setTab('farm')}>
                {t('friends.backToOwnFarm')}
              </button>
            </section>

            <p className="muted farm-visit-desc anim-in-1">{t('friends.farmVisitDesc')}</p>

            <div className={`friend-farm-art ambience-${farm.ambience} anim-in-2`}>
              {farm.items.map((item) => (
                <span
                  key={item.uid}
                  className="friend-farm-item"
                  style={{ left: `${item.x}%`, top: `${item.y}%`, zIndex: Math.round(item.y) }}
                >
                  <FarmItemSvg
                    itemId={item.itemId}
                    night={farm.ambience === 'night'}
                    sunset={farm.ambience === 'sunset'}
                  />
                </span>
              ))}
            </div>

            <div className="section-head"><span className="section-title">{t('friends.decorations')}</span></div>
            <div className="social-stack">
              {farm.items.map((item) => {
                const catalog = FARM_CATALOG_MAP[item.itemId];
                return (
                  <div key={item.uid} className="card decoration-row anim-in">
                    <span className="challenge-icon"><Sprout size={16} /></span>
                    <span className="activity-copy">
                      {catalog ? (lang === 'tr' ? catalog.nameTr : catalog.nameEn) : item.itemId}
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

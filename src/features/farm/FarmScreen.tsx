import { lazy, Suspense } from 'react';
import { Sprout } from 'lucide-react';
import { useI18n } from '../../localization';
import { TopBar } from '../../shared/ui';

let farmModulePromise: Promise<typeof import('./LinguaFarm3D')> | null = null;

function loadFarmModule() {
  farmModulePromise ??= import('./LinguaFarm3D');
  return farmModulePromise;
}

const LinguaFarm3D = lazy(() => loadFarmModule());

/** Warms the 3D bundle from navigation hover/focus so opening the farm stays responsive. */
export function prefetchFarm3D() {
  void loadFarmModule();
}

export default function FarmScreen() {
  const { t, lang } = useI18n();
  return (
    <div className="screen farm-screen">
      <TopBar title={t('tabs.farm')} icon={<Sprout size={19} />} solidProfile />
      <div className="farm-screen-body">
        <Suspense
          fallback={
            <div style={{ flex: 1, display: 'grid', placeItems: 'center', fontWeight: 700, color: 'var(--text-3)' }}>
              {lang === 'tr' ? '3D Çiftlik yükleniyor...' : 'Loading 3D Farm...'}
            </div>
          }
        >
          <LinguaFarm3D fullScreen />
        </Suspense>
      </div>
    </div>
  );
}

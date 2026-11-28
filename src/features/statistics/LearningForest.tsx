import { useMemo, useState } from 'react';
import { Flame, Flower2, Sparkles, Trees } from 'lucide-react';
import { DAY, ReviewLog, startOfDay } from '../../core/types';
import { useI18n } from '../../localization';

export type TreeTier = 'future' | 'empty' | 'sprout' | 'young' | 'lush' | 'blossom5' | 'royal10';

export interface ForestDayCell {
  ts: number;
  count: number;
  isToday: boolean;
  isFuture: boolean;
  milestoneDay: number; // Cumulative active day index (1-based) up to this day
  tier: TreeTier;
}

function resolveTreeTier(count: number, isFuture: boolean, milestoneDay: number): TreeTier {
  if (isFuture) return 'future';
  if (count <= 0) return 'empty';
  if (milestoneDay > 0 && milestoneDay % 10 === 0) return 'royal10';
  if (milestoneDay > 0 && milestoneDay % 5 === 0) return 'blossom5';
  if (count >= 15) return 'lush';
  if (count >= 5) return 'young';
  return 'sprout';
}

export function buildForestGrid(logs: ReviewLog[], now: number, weeks = 4): {
  cells: ForestDayCell[];
  totalTrees: number;
  blossom5Count: number;
  royal10Count: number;
  totalActiveDays: number;
} {
  const today = startOfDay(now);
  const dow = (new Date(today).getDay() + 6) % 7;
  const end = today - dow * DAY + 6 * DAY;
  const start = end - (weeks * 7 - 1) * DAY;

  const counts = new Map<number, number>();
  for (const l of logs) {
    const d = startOfDay(l.ts);
    counts.set(d, (counts.get(d) ?? 0) + 1);
  }

  // Count how many active days occurred strictly before the visible window
  let activeBeforeWindow = 0;
  for (const d of counts.keys()) {
    if (d < start) activeBeforeWindow += 1;
  }

  let runningActive = activeBeforeWindow;
  let totalTrees = 0;
  let blossom5Count = 0;
  let royal10Count = 0;

  const cells: ForestDayCell[] = Array.from({ length: weeks * 7 }, (_, i) => {
    const ts = start + i * DAY;
    const isFuture = ts > today;
    const count = isFuture ? -1 : counts.get(ts) ?? 0;
    if (!isFuture && count > 0) {
      runningActive += 1;
      totalTrees += 1;
    }
    const tier = resolveTreeTier(count, isFuture, count > 0 ? runningActive : 0);
    if (tier === 'blossom5') blossom5Count += 1;
    if (tier === 'royal10') royal10Count += 1;
    return {
      ts,
      count,
      isToday: ts === today,
      isFuture,
      milestoneDay: count > 0 ? runningActive : 0,
      tier,
    };
  });

  return {
    cells,
    totalTrees,
    blossom5Count,
    royal10Count,
    totalActiveDays: counts.size,
  };
}

function TreeSvg({ tier, uidSuffix }: { tier: TreeTier; uidSuffix: number }) {
  if (tier === 'future') {
    return (
      <svg viewBox="0 0 48 52" className="forest-tree-svg" aria-hidden>
        <ellipse cx="24" cy="43" rx="13" ry="4" fill="currentColor" opacity="0.08" />
        <circle cx="24" cy="34" r="2.2" fill="currentColor" opacity="0.16" />
      </svg>
    );
  }

  if (tier === 'empty') {
    return (
      <svg viewBox="0 0 48 52" className="forest-tree-svg" aria-hidden>
        <ellipse cx="24" cy="43" rx="13" ry="4" fill="#8C9E88" opacity="0.22" />
        <path d="M18 42 Q20 36 22 42 M25 43 Q27 37 29 42" stroke="#6E8F6A" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.6" />
        <ellipse cx="31" cy="43.5" rx="2.3" ry="1.3" fill="#A3A398" opacity="0.45" />
      </svg>
    );
  }

  if (tier === 'sprout') {
    return (
      <svg viewBox="0 0 48 52" className="forest-tree-svg" aria-hidden>
        <ellipse cx="24" cy="44" rx="12" ry="4" fill="#1C3D2A" opacity="0.18" />
        <path d="M24 44 L24 27" stroke="#5A4632" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M24 33 C17 32 14 25 18 22 C22 23 24 28 24 33 Z" fill="#6BBF59" />
        <path d="M24 29 C30 28 34 21 30 18 C26 19 24 24 24 29 Z" fill="#8FE073" />
        <circle cx="24" cy="24" r="2" fill="#B5F28E" />
      </svg>
    );
  }

  if (tier === 'young') {
    return (
      <svg viewBox="0 0 48 52" className="forest-tree-svg" aria-hidden>
        <ellipse cx="24" cy="44.5" rx="14" ry="4.2" fill="#182B1E" opacity="0.22" />
        <path d="M22.2 44.5 L23 29 L25 29 L25.8 44.5 Z" fill="#6B4C35" />
        <circle cx="24" cy="24" r="10.5" fill="#2E7D4F" />
        <circle cx="17.5" cy="26" r="7" fill="#3B965E" />
        <circle cx="30.5" cy="26.5" r="6.8" fill="#256840" />
        <circle cx="23" cy="17.5" r="8" fill="#52B774" />
        <circle cx="21" cy="14.5" r="3" fill="#7CD996" opacity="0.7" />
      </svg>
    );
  }

  if (tier === 'lush') {
    const gId = `lush-${uidSuffix}`;
    return (
      <svg viewBox="0 0 48 52" className="forest-tree-svg" aria-hidden>
        <defs>
          <linearGradient id={gId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6CD47E" />
            <stop offset="100%" stopColor="#1B5E3A" />
          </linearGradient>
        </defs>
        <ellipse cx="24" cy="45" rx="16" ry="4.5" fill="#122419" opacity="0.26" />
        <path d="M21 45 L22.5 27 L25.5 27 L27 45 Z" fill="#5D3E29" />
        <path d="M23.5 34 L18 29 M24.5 32 L30 28" stroke="#5D3E29" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="15" cy="25.5" r="8.2" fill="#226B43" />
        <circle cx="33" cy="25.5" r="8.2" fill="#185232" />
        <circle cx="24" cy="21" r="12" fill={`url(#${gId})`} />
        <circle cx="19" cy="14.5" r="6.5" fill="#7BE38B" opacity="0.75" />
        <circle cx="29.5" cy="16" r="5.5" fill="#46AD64" opacity="0.85" />
      </svg>
    );
  }

  if (tier === 'blossom5') {
    const gId = `sakura-${uidSuffix}`;
    return (
      <svg viewBox="0 0 48 52" className="forest-tree-svg" aria-hidden>
        <defs>
          <linearGradient id={gId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFB8D2" />
            <stop offset="100%" stopColor="#E35D8E" />
          </linearGradient>
        </defs>
        <ellipse cx="24" cy="45" rx="16" ry="4.5" fill="#5E2339" opacity="0.24" />
        <circle cx="16" cy="44" r="1.2" fill="#FF9EC2" />
        <circle cx="32" cy="43.5" r="1.1" fill="#FFBBD4" />
        <circle cx="28" cy="45.5" r="1" fill="#FF85B3" />
        <path d="M21.2 45 C22 38 22.4 33 22.8 27 L25.5 27 C25.8 33 26 38 27 45 Z" fill="#633D36" />
        <path d="M23.5 33 L17.5 27 M24.6 31 L31 26" stroke="#633D36" strokeWidth="2" strokeLinecap="round" />
        <circle cx="15" cy="24.5" r="8.2" fill="#EB6C9B" />
        <circle cx="33" cy="24.5" r="8.2" fill="#D95384" />
        <circle cx="24" cy="19.5" r="12.2" fill={`url(#${gId})`} />
        <circle cx="18.5" cy="14" r="6.4" fill="#FFD9E7" opacity="0.9" />
        {/* Blossoms */}
        <circle cx="15" cy="22" r="2.1" fill="#FFF7FA" />
        <circle cx="15" cy="22" r="0.8" fill="#F4A261" />
        <circle cx="25.5" cy="14" r="2.3" fill="#FFF7FA" />
        <circle cx="25.5" cy="14" r="0.85" fill="#F4A261" />
        <circle cx="31.5" cy="23.5" r="2" fill="#FFF7FA" />
        <circle cx="31.5" cy="23.5" r="0.75" fill="#F4A261" />
        <circle cx="21" cy="23" r="1.8" fill="#FFE6F0" />
      </svg>
    );
  }

  // royal10: 10-day golden & rare blossom wisdom tree
  const rId = `royal-${uidSuffix}`;
  return (
    <svg viewBox="0 0 48 52" className="forest-tree-svg" aria-hidden>
      <defs>
        <radialGradient id={rId} cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFE985" />
          <stop offset="48%" stopColor="#58C47B" />
          <stop offset="100%" stopColor="#1A6B47" />
        </radialGradient>
      </defs>
      <ellipse cx="24" cy="45" rx="17" ry="4.8" fill="#9E6F12" opacity="0.28" />
      <circle cx="24" cy="21" r="16.5" fill="#FBBF24" opacity="0.16" />
      <path d="M20.5 45 C22 37 22.3 32 22.6 25.5 L25.8 25.5 C26 32 26.5 37 27.8 45 Z" fill="#523421" />
      <path d="M23 33 L16 26 M25 31 L32 25" stroke="#523421" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="14.5" cy="24" r="8.6" fill="#237A4B" />
      <circle cx="33.5" cy="24" r="8.6" fill="#1A5F3A" />
      <circle cx="24" cy="18.5" r="13.2" fill={`url(#${rId})`} />
      {/* Rare blossoms & golden crown */}
      <circle cx="16.5" cy="19" r="2.3" fill="#FFF4B8" />
      <circle cx="16.5" cy="19" r="0.9" fill="#E76F51" />
      <circle cx="24" cy="10.5" r="2.6" fill="#FFF6C4" />
      <circle cx="24" cy="10.5" r="1" fill="#E76F51" />
      <circle cx="31.5" cy="18.5" r="2.3" fill="#FFD1DC" />
      <circle cx="31.5" cy="18.5" r="0.9" fill="#E76F51" />
      <circle cx="27" cy="24.5" r="2" fill="#FFF4B8" />
      {/* Ground wildflowers */}
      <circle cx="14" cy="43.5" r="1.4" fill="#FDE047" />
      <circle cx="34" cy="43.5" r="1.4" fill="#F472B6" />
    </svg>
  );
}

export default function LearningForest({
  logs,
  streak,
  now,
}: {
  logs: ReviewLog[];
  streak: number;
  now: number;
}) {
  const { lang } = useI18n();
  const isTr = lang === 'tr';

  const forest = useMemo(() => buildForestGrid(logs, now, 4), [logs, now]);
  const [selectedTs, setSelectedTs] = useState<number>(() => startOfDay(now));

  const selectedCell = useMemo(
    () => forest.cells.find((c) => c.ts === selectedTs) ?? forest.cells.find((c) => c.isToday) ?? forest.cells[forest.cells.length - 1],
    [forest.cells, selectedTs],
  );

  // Progress toward next 5-day / 10-day blossom tree
  const activeCount = forest.totalActiveDays;
  const mod5 = activeCount % 5;
  const daysToNextBlossom = mod5 === 0 && activeCount > 0 ? 5 : 5 - mod5;
  const nextMilestone = activeCount + daysToNextBlossom;
  const milestonePct = activeCount === 0 ? 0 : mod5 === 0 ? 100 : (mod5 / 5) * 100;

  const tierTitle = (cell: ForestDayCell): string => {
    switch (cell.tier) {
      case 'royal10':
        return isTr ? `✨ ${cell.milestoneDay}. Gün Altın Çiçekli Bilgelik Ağacı` : `✨ Day ${cell.milestoneDay} Golden Wisdom Tree`;
      case 'blossom5':
        return isTr ? `🌸 ${cell.milestoneDay}. Gün Kiraz Çiçeği Ağacı` : `🌸 Day ${cell.milestoneDay} Cherry Blossom Tree`;
      case 'lush':
        return isTr ? '🌲 Gür Orman Ağacı (Yoğun Çalışma)' : '🌲 Lush Forest Tree (Deep Study)';
      case 'young':
        return isTr ? '🌳 Genç Meşe Ağacı' : '🌳 Young Oak Tree';
      case 'sprout':
        return isTr ? '🌱 Taze Fidan' : '🌱 Fresh Sapling';
      case 'empty':
        return isTr ? '🌿 Boş Parsel (Henüz Ağaç Dikilmedi)' : '🌿 Open Plot (No Study Yet)';
      case 'future':
        return isTr ? '⏳ Gelecek Gün' : '⏳ Upcoming Day';
    }
  };

  const weekdayHeaders = isTr
    ? ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="card forest-card anim-in-3">
      {/* Scenic Header */}
      <div className="forest-sky">
        <svg viewBox="0 0 360 72" preserveAspectRatio="none" className="forest-sky-hills" aria-hidden>
          <circle cx="316" cy="22" r="14" fill="#FDE68A" opacity="0.55" />
          <circle cx="316" cy="22" r="22" fill="#FDE68A" opacity="0.16" />
          <path d="M0 72 L0 48 Q65 26 140 44 T270 36 T360 46 L360 72 Z" fill="rgba(25, 68, 48, 0.14)" />
          <path d="M0 72 L0 56 Q95 40 190 54 T360 48 L360 72 Z" fill="rgba(25, 68, 48, 0.18)" />
        </svg>

        <div className="forest-sky-content">
          <div>
            <div className="forest-eyebrow">
              <Trees size={13} /> {isTr ? 'ÖĞRENME ORMANIN' : 'YOUR LEARNING FOREST'}
            </div>
            <div className="forest-title">
              {isTr ? 'Her gün bir ağaç dik' : 'Plant a tree every day'}
            </div>
          </div>
          <div className="forest-streak-badge">
            <Flame size={14} /> {streak} {isTr ? 'gün seri' : 'day streak'}
          </div>
        </div>

        <div className="forest-stats-strip">
          <span className="forest-pill">
            <Trees size={12} /> <b>{forest.totalTrees}</b> {isTr ? 'ağaç (28g)' : 'trees (28d)'}
          </span>
          <span className="forest-pill blossom">
            <Flower2 size={12} /> <b>{forest.blossom5Count}</b> {isTr ? 'çiçekli (5g)' : 'blossom (5d)'}
          </span>
          <span className="forest-pill royal">
            <Sparkles size={12} /> <b>{forest.royal10Count}</b> {isTr ? 'nadir (10g)' : 'rare (10d)'}
          </span>
        </div>
      </div>

      {/* Next Blossom Milestone Bar */}
      <div className="forest-milestone">
        <div className="forest-milestone-row">
          <span>
            {nextMilestone % 10 === 0
              ? (isTr ? `✨ ${nextMilestone}. günde Nadir Altın Çiçekli Ağaç!` : `✨ Golden Wisdom Tree at day ${nextMilestone}!`)
              : (isTr ? `🌸 ${nextMilestone}. günde Kiraz Çiçeği Ağacı!` : `🌸 Cherry Blossom Tree at day ${nextMilestone}!`)}
          </span>
          <b>
            {mod5 === 0 && activeCount > 0
              ? (isTr ? 'Açıldı!' : 'Unlocked!')
              : (isTr ? `${daysToNextBlossom} gün kaldı` : `${daysToNextBlossom}d left`)}
          </b>
        </div>
        <div className="forest-milestone-track">
          <div className="forest-milestone-fill" style={{ width: `${Math.max(8, milestonePct)}%` }} />
        </div>
      </div>

      {/* 4x7 Scenic Forest Meadow */}
      <div className="forest-meadow">
        <div className="forest-weekdays">
          {weekdayHeaders.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>

        <div className="forest-grid">
          {forest.cells.map((cell, idx) => {
            const isSelected = selectedCell?.ts === cell.ts;
            const dateStr = new Date(cell.ts).toLocaleDateString(isTr ? 'tr-TR' : 'en-US', {
              day: 'numeric',
              month: 'short',
            });
            return (
              <button
                key={cell.ts}
                type="button"
                className={`forest-plot tier-${cell.tier} ${cell.isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedTs(cell.ts)}
                title={`${dateStr} · ${cell.count >= 0 ? cell.count : 0}`}
                aria-label={`${dateStr}: ${tierTitle(cell)}`}
              >
                {cell.tier === 'blossom5' || cell.tier === 'royal10' ? (
                  <span className={`forest-badge ${cell.tier}`}>
                    {cell.milestoneDay}
                  </span>
                ) : null}
                <TreeSvg tier={cell.tier} uidSuffix={idx} />
                <span className="forest-day-num">{new Date(cell.ts).getDate()}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Detail Drawer */}
      {selectedCell ? (
        <div className="forest-detail">
          <div className="forest-detail-icon">
            <TreeSvg tier={selectedCell.tier} uidSuffix={999} />
          </div>
          <div className="forest-detail-text">
            <div className="forest-detail-title">{tierTitle(selectedCell)}</div>
            <div className="forest-detail-sub">
              {new Date(selectedCell.ts).toLocaleDateString(isTr ? 'tr-TR' : 'en-US', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
              {!selectedCell.isFuture
                ? (isTr
                  ? ` · ${selectedCell.count} tekrar`
                  : ` · ${selectedCell.count} reviews`)
                : ''}
            </div>
          </div>
        </div>
      ) : null}

      {/* Legend */}
      <div className="forest-legend">
        <span>🌱 {isTr ? '1–4 tekrar' : '1–4 rev'}</span>
        <span>🌳 {isTr ? '5–14 tekrar' : '5–14 rev'}</span>
        <span>🌲 {isTr ? '15+ tekrar' : '15+ rev'}</span>
        <span>🌸 {isTr ? 'Her 5. gün' : 'Every 5th'}</span>
        <span>✨ {isTr ? 'Her 10. gün' : 'Every 10th'}</span>
      </div>
    </div>
  );
}

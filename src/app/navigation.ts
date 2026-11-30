import { create } from 'zustand';
import { StudyMode, Level, GrammarCategory, SpeakingCategory } from '../core/types';

export type Tab = 'home' | 'words' | 'learn' | 'farm' | 'settings';

export type Route =
  | { name: 'collections' }
  | { name: 'collectionDetail'; id: string }
  | { name: 'wordDetail'; id: string }
  | { name: 'wordEditor'; id?: string }
  | { name: 'sessionSetup'; mode?: StudyMode; collectionId?: string }
  | { name: 'session'; mode: StudyMode; wordIds: string[]; collectionId?: string; level?: Level | null }
  | { name: 'grammar'; category?: GrammarCategory; lessonId?: string }
  | { name: 'speaking'; category?: SpeakingCategory; lessonId?: string }
  | { name: 'mistakes' }
  | { name: 'reading' }
  | { name: 'readingDetail'; id: string }
  | { name: 'writing' }
  | { name: 'writingDetail'; id: string }
  | { name: 'listening' }
  | { name: 'listeningDetail'; id: string }
  | { name: 'topics' }
  | { name: 'canDo' }
  | { name: 'levelRoadmap' }
  | { name: 'topicPack'; level: Level; topic?: string; themeId?: string }
  | { name: 'placement' }
  | { name: 'stats' }
  | { name: 'friends' }
  | { name: 'friendProfile'; id: string }
  | { name: 'addFriend' }
  | { name: 'friendFarm'; id: string };

interface NavState {
  tab: Tab;
  stack: Route[];
  setTab: (t: Tab) => void;
  push: (r: Route) => void;
  back: () => void;
  reset: () => void;
}

export const useNav = create<NavState>((set) => ({
  tab: 'home',
  stack: [],
  setTab: (t) => set({ tab: t, stack: [] }),
  push: (r) => set((s) => ({ stack: [...s.stack, r] })),
  back: () => set((s) => ({ stack: s.stack.slice(0, -1) })),
  reset: () => set({ stack: [] }),
}));

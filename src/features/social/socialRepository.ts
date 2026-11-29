/**
 * Social data boundary.
 *
 * UI never reads mock data directly. Today the only adapter is the mock one;
 * a future Supabase adapter can implement the same interface without touching
 * the screens. No credentials or production user data live here.
 */
import { MOCK_SOCIAL_SNAPSHOT } from './mockSocialData';
import type { SocialSnapshot } from './types';

export interface SocialRepository {
  readonly isMock: boolean;
  getSnapshot: () => Promise<SocialSnapshot>;
}

export const mockSocialRepository: SocialRepository = {
  isMock: true,
  getSnapshot: async () => MOCK_SOCIAL_SNAPSHOT,
};

let activeRepository: SocialRepository = mockSocialRepository;

/** Swap this single adapter when a social backend is available. */
export function getSocialRepository(): SocialRepository {
  return activeRepository;
}

export function setSocialRepository(repository: SocialRepository): void {
  activeRepository = repository;
}

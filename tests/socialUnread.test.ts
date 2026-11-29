import test from 'node:test';
import assert from 'node:assert/strict';
import { mockSocialRepository } from '../src/features/social/socialRepository';

test('home social signal is unread-based and clears when Friends is opened', async () => {
  const before = await mockSocialRepository.getSnapshot();
  assert.ok(before.unreadCount > 0, 'demo data starts with an unread signal');

  await mockSocialRepository.markSeen();
  const after = await mockSocialRepository.getSnapshot();
  assert.equal(after.unreadCount, 0, 'opening Friends must not leave the dot permanently on');
  assert.ok(after.lastSeenActivityAt !== null);
});

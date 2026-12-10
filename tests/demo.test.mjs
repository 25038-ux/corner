import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoApi, resetPreviewCache } from '../src/data/demo.ts';

class MemoryStorage {
  #data = new Map();
  getItem(key) { return this.#data.has(key) ? this.#data.get(key) : null; }
  setItem(key, value) { this.#data.set(key, String(value)); }
  removeItem(key) { this.#data.delete(key); }
  clear() { this.#data.clear(); }
}

const storage = new MemoryStorage();
Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true, writable: true });
const api = createDemoApi();
const reset = () => { storage.clear(); resetPreviewCache(); };
const future = (hours = 24) => new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
const plan = (overrides = {}) => ({
  title: 'A test plan', description: 'Testing the preview.', location: 'A test cafe',
  latitude: 38.72, longitude: -9.14, startsAt: future(), capacity: 4,
  visibility: 'public', category: 'coffee', ...overrides,
});

test('preview loads a profile and sample plans', async () => {
  reset();
  const data = await api.load();
  assert.equal(data.profile?.displayName, 'You');
  assert.ok(data.hangouts.length >= 5);
  assert.ok(data.people.length >= 5);
  assert.ok(data.friendships.some(f => f.status === 'accepted'));
});

test('creating a plan makes the host the first participant', async () => {
  reset();
  await api.createHangout(plan());
  const created = (await api.load()).hangouts.find(h => h.title === 'A test plan');
  assert.ok(created);
  assert.equal(created.isHost, true);
  assert.equal(created.isJoined, true);
  assert.equal(created.participantCount, 1);
  assert.equal(created.spotsRemaining, 3);
});

test('invalid plans are rejected', async () => {
  reset();
  await assert.rejects(api.createHangout(plan({ startsAt: new Date(Date.now() - 60_000).toISOString() })), /future/i);
  await assert.rejects(api.createHangout(plan({ capacity: 1 })), /2 and 100/i);
  await assert.rejects(api.createHangout(plan({ latitude: 200 })), /valid map location/i);
});

test('joining and checking in updates counts once', async () => {
  reset();
  await api.joinHangout('preview-coffee');
  let coffee = (await api.load()).hangouts.find(h => h.id === 'preview-coffee');
  assert.equal(coffee.isJoined, true);
  assert.equal(coffee.participantCount, 4);
  assert.equal(coffee.spotsRemaining, 2);
  await api.visitHangout('preview-coffee');
  await api.visitHangout('preview-coffee');
  coffee = (await api.load()).hangouts.find(h => h.id === 'preview-coffee');
  assert.equal(coffee.isVisited, true);
  assert.equal(coffee.visitCount, 4);
});

test('friendship requests can be sent and incoming requests accepted', async () => {
  reset();
  await api.requestFriendship('preview-sami');
  let data = await api.load();
  const request = data.friendships.find(f => f.other.id === 'preview-sami');
  assert.equal(request.status, 'pending');
  assert.equal(request.requesterId, data.profile.id);
  await api.respondToFriendship('preview-request-noor', true);
  data = await api.load();
  assert.equal(data.friendships.find(f => f.other.id === 'preview-noor').status, 'accepted');
});

test('hosts can edit and cancel their plans', async () => {
  reset();
  await api.updateHangout('preview-picnic', plan({ title: 'Updated picnic', capacity: 8 }));
  let picnic = (await api.load()).hangouts.find(h => h.id === 'preview-picnic');
  assert.equal(picnic.title, 'Updated picnic');
  assert.equal(picnic.capacity, 8);
  await api.cancelHangout('preview-picnic');
  picnic = (await api.load()).hangouts.find(h => h.id === 'preview-picnic');
  assert.equal(picnic.status, 'canceled');
});

test('signing out and resuming the preview works', async () => {
  reset();
  await api.signOut();
  assert.equal((await api.load()).profile, null);
  await api.resumeDemo();
  assert.equal((await api.load()).profile?.id, 'preview-you');
});

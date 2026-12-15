import assert from 'node:assert/strict';
import test from 'node:test';
import { createSeedData } from '../src/domain/seedData.ts';
import {
  applyCloudStateSnapshot,
  loadSyncMeta,
  mergeSyncMetaFromCloud,
  recordLocalChangesForSync,
  saveSyncMeta,
} from '../src/data/storage.ts';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => store.clear(),
    },
  });
}

test('recordLocalChangesForSync and applyCloudStateSnapshot merge Android phone data cleanly', () => {
  installMockLocalStorage();
  saveSyncMeta({ sectionUpdatedAt: {}, deletedIds: {} });

  const local = createSeedData('2026-11-02');
  local.backendUrl = 'https://dawn-backend.onrender.com';
  local.appSecret = 'sec-123';
  local.gpsAutoTrackingEnabled = false;

  const updated = {
    ...local,
    contacts: [{
      id: 'c_del',
      name: 'Temp Contact',
      rollNumber: '',
      section: '',
      roleTag: 'Contact',
      phone: '',
      email: '',
      commuteOrHostel: '',
      strengths: '',
      notes: '',
    }],
  };
  recordLocalChangesForSync(local, updated, 1000);
  recordLocalChangesForSync(updated, { ...updated, contacts: [] }, 2000);

  const meta = loadSyncMeta();
  assert.equal(meta.sectionUpdatedAt.contacts, 2000);
  assert.deepEqual(meta.deletedIds.contacts, ['c_del']);

  mergeSyncMetaFromCloud({ timeLogs: 3000, contacts: 2000 }, { contacts: ['c_del'] });
  const postFlushMeta = loadSyncMeta();
  assert.equal(postFlushMeta.deletedIds.contacts, undefined);
  assert.equal(postFlushMeta.sectionUpdatedAt.timeLogs, 3000);

  const cloudMerged = applyCloudStateSnapshot(updated, {
    timeLogs: [
      {
        id: 'tl_phone_30m',
        category: 'STUDY',
        label: 'Studying',
        dateIso: '2026-11-02',
        durationMinutes: 30,
        startTime: '19:15',
      },
    ],
    subjects: [
      {
        ...local.subjects[0],
        colorHex: 0xff69f0ae,
      },
    ],
    classmates: [
      {
        id: 'c_phone_1',
        name: 'Divya',
        rollNumber: '22CS019',
        section: 'CSE-A',
        roleTag: 'Classmate',
        phone: '9876543210',
        email: '',
        commuteOrHostel: '',
        strengths: '',
        notes: '',
      },
    ],
    contacts: undefined,
  });

  assert.equal(cloudMerged.timeLogs.length, 1);
  assert.equal(cloudMerged.timeLogs[0].durationMinutes, 30);
  assert.equal(cloudMerged.subjects[0].colorHex, '#69F0AE');
  assert.equal(cloudMerged.contacts.length, 1);
  assert.equal(cloudMerged.contacts[0].name, 'Divya');
  assert.equal(cloudMerged.backendUrl, 'https://dawn-backend.onrender.com');
  assert.equal(cloudMerged.appSecret, 'sec-123');
});

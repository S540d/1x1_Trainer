/**
 * Tests für bisher ungetestete Pfade in storage.ts (#426):
 * nativer AsyncStorage-Pfad inkl. Fehlerzweige, Profilverwaltung und
 * -migration, Badge-Validierung, Row-Mastery-Reset und die kleinen
 * profilgebundenen Werte (Theme-Name, Sounds, Lernreise-Intro).
 */
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getStorageItem,
  setStorageItem,
  removeStorageItem,
  profileKey,
  getProfiles,
  saveProfiles,
  getActiveProfileId,
  setActiveProfileId,
  createProfile,
  deleteProfileData,
  migrateToProfiles,
  getBadges,
  saveBadges,
  getRowMastery,
  resetRowMastery,
  saveThemeName,
  getThemeName,
  saveSoundsEnabled,
  getSoundsEnabled,
  saveSoundsVolume,
  getSoundsVolume,
  getLernreiseIntroDone,
  setLernreiseIntroDone,
} from './storage';
import { STORAGE_KEYS, AVATAR_COLORS } from './constants';
import type { ChildProfile } from '../types/game';

jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

// In-Memory-AsyncStorage: der native Pfad von storage.ts läuft dagegen.
const store = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

const mockAsync = AsyncStorage as jest.Mocked<typeof AsyncStorage>;

beforeEach(() => {
  store.clear();
  jest.clearAllMocks();
  (Platform as { OS: string }).OS = 'ios';
  mockAsync.getItem.mockImplementation(async (k: string) => store.get(k) ?? null);
  mockAsync.setItem.mockImplementation(async (k: string, v: string) => {
    store.set(k, v);
  });
  mockAsync.removeItem.mockImplementation(async (k: string) => {
    store.delete(k);
  });
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Basis-CRUD auf nativen Plattformen (AsyncStorage)', () => {
  it('liest, schreibt und löscht über AsyncStorage', async () => {
    await setStorageItem('k', 'v');
    expect(mockAsync.setItem).toHaveBeenCalledWith('k', 'v');
    expect(await getStorageItem('k')).toBe('v');
    await removeStorageItem('k');
    expect(mockAsync.removeItem).toHaveBeenCalledWith('k');
    expect(await getStorageItem('k')).toBeNull();
  });

  it('liefert null und loggt, wenn getItem fehlschlägt', async () => {
    mockAsync.getItem.mockRejectedValueOnce(new Error('boom'));
    expect(await getStorageItem('k')).toBeNull();
    expect(console.error).toHaveBeenCalled();
  });

  it('verschluckt Fehler von setItem und removeItem (nur Log)', async () => {
    mockAsync.setItem.mockRejectedValueOnce(new Error('voll'));
    mockAsync.removeItem.mockRejectedValueOnce(new Error('weg'));
    await expect(setStorageItem('k', 'v')).resolves.toBeUndefined();
    await expect(removeStorageItem('k')).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalledTimes(2);
  });

  it('verschluckt Fehler von removeItem im Web (localStorage)', async () => {
    (Platform as { OS: string }).OS = 'web';
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    await expect(removeStorageItem('k')).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalled();
  });
});

describe('Profile', () => {
  it('getProfiles: leer ohne Wert, bei kaputtem JSON und bei Nicht-Array', async () => {
    expect(await getProfiles()).toEqual([]);
    store.set(STORAGE_KEYS.PROFILES, '{kaputt');
    expect(await getProfiles()).toEqual([]);
    store.set(STORAGE_KEYS.PROFILES, '{"id":"x"}');
    expect(await getProfiles()).toEqual([]);
  });

  it('saveProfiles/getProfiles und aktives Profil', async () => {
    const p: ChildProfile = { id: 'a', name: 'A', avatarColor: '#fff', createdAt: 'x' };
    await saveProfiles([p]);
    expect(await getProfiles()).toEqual([p]);
    await setActiveProfileId('a');
    expect(await getActiveProfileId()).toBe('a');
  });

  it('createProfile trimmt den Namen, vergibt eine ID und hängt an', async () => {
    const first = await createProfile('  Mia  ', AVATAR_COLORS[1]);
    const second = await createProfile('Ben', AVATAR_COLORS[2]);
    expect(first.name).toBe('Mia');
    expect(first.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect(first.id).not.toBe(second.id);
    expect((await getProfiles()).map((p) => p.name)).toEqual(['Mia', 'Ben']);
  });

  it('deleteProfileData entfernt nur die Schlüssel dieses Profils', async () => {
    store.set(profileKey(STORAGE_KEYS.BADGES, 'p1'), '{}');
    store.set(profileKey(STORAGE_KEYS.STREAK, 'p1'), '{}');
    store.set(profileKey(STORAGE_KEYS.BADGES, 'p2'), '{}');
    await deleteProfileData('p1');
    expect(store.has(profileKey(STORAGE_KEYS.BADGES, 'p1'))).toBe(false);
    expect(store.has(profileKey(STORAGE_KEYS.STREAK, 'p1'))).toBe(false);
    expect(store.has(profileKey(STORAGE_KEYS.BADGES, 'p2'))).toBe(true);
  });
});

describe('migrateToProfiles', () => {
  it('legt beim ersten Start ein Standardprofil an und kopiert globale Daten', async () => {
    store.set(STORAGE_KEYS.BADGES, '{"perfect_1":1}');
    store.set(STORAGE_KEYS.TOTAL_TASKS, '20');

    const profile = await migrateToProfiles();

    expect(profile.name).toBe('Kind 1');
    expect(profile.avatarColor).toBe(AVATAR_COLORS[0]);
    expect(store.get(profileKey(STORAGE_KEYS.BADGES, profile.id))).toBe('{"perfect_1":1}');
    expect(store.get(profileKey(STORAGE_KEYS.TOTAL_TASKS, profile.id))).toBe('20');
    // nicht vorhandene globale Schlüssel werden nicht als leere Kopie angelegt
    expect(store.has(profileKey(STORAGE_KEYS.STREAK, profile.id))).toBe(false);
    expect(await getProfiles()).toEqual([profile]);
    expect(await getActiveProfileId()).toBe(profile.id);
  });

  it('liefert bei späteren Starts das zuletzt aktive Profil', async () => {
    const a: ChildProfile = { id: 'a', name: 'A', avatarColor: '#1', createdAt: 'x' };
    const b: ChildProfile = { id: 'b', name: 'B', avatarColor: '#2', createdAt: 'x' };
    await saveProfiles([a, b]);
    await setActiveProfileId('b');
    expect(await migrateToProfiles()).toEqual(b);
  });

  it('fällt auf das erste Profil zurück, wenn das aktive gelöscht wurde', async () => {
    const a: ChildProfile = { id: 'a', name: 'A', avatarColor: '#1', createdAt: 'x' };
    await saveProfiles([a]);
    await setActiveProfileId('weg');
    expect(await migrateToProfiles()).toEqual(a);
  });
});

describe('Badges', () => {
  it('leer ohne Wert, bei kaputtem JSON, bei Array und bei null', async () => {
    expect(await getBadges('p')).toEqual({});
    for (const raw of ['{kaputt', '[1,2]', 'null']) {
      store.set(profileKey(STORAGE_KEYS.BADGES, 'p'), raw);
      expect(await getBadges('p')).toEqual({});
    }
  });

  it('übernimmt nur endliche Zahlen als Zeitstempel', async () => {
    store.set(
      profileKey(STORAGE_KEYS.BADGES, 'p'),
      JSON.stringify({ ok: 5, text: 'x', nil: null, obj: {} })
    );
    expect(await getBadges('p')).toEqual({ ok: 5 });
  });

  it('saveBadges/getBadges Rundreise', async () => {
    await saveBadges({ streak_3: 42 }, 'p');
    expect(await getBadges('p')).toEqual({ streak_3: 42 });
  });
});

describe('resetRowMastery', () => {
  it('setzt alle Reihen ohne Status zurück und speichert das', async () => {
    const reset = await resetRowMastery('p');
    expect(reset.length).toBeGreaterThan(0);
    expect(reset.every((m) => m.status === null && m.bestScore === 0)).toBe(true);
    expect(await getRowMastery('p')).toEqual(reset);
  });
});

describe('profilgebundene Einzelwerte', () => {
  it('Theme-Name: gültige Werte, unbekannte werden zu null', async () => {
    await saveThemeName('ocean', 'p');
    expect(await getThemeName('p')).toBe('ocean');
    store.set(profileKey(STORAGE_KEYS.THEME_NAME, 'p'), 'neon');
    expect(await getThemeName('p')).toBeNull();
    expect(await getThemeName('ohne')).toBeNull();
  });

  it('Sounds an/aus inkl. ungültigem Wert', async () => {
    await saveSoundsEnabled(false, 'p');
    expect(await getSoundsEnabled('p')).toBe(false);
    await saveSoundsEnabled(true, 'p');
    expect(await getSoundsEnabled('p')).toBe(true);
    store.set(profileKey(STORAGE_KEYS.SOUNDS_ENABLED, 'p'), 'ja');
    expect(await getSoundsEnabled('p')).toBeNull();
  });

  it('Lautstärke nur im Bereich 0–100', async () => {
    await saveSoundsVolume(70, 'p');
    expect(await getSoundsVolume('p')).toBe(70);
    for (const raw of ['101', '-1', 'laut']) {
      store.set(profileKey(STORAGE_KEYS.SOUNDS_VOLUME, 'p'), raw);
      expect(await getSoundsVolume('p')).toBeNull();
    }
  });

  it('Lernreise-Intro ist pro Profil', async () => {
    expect(await getLernreiseIntroDone('p1')).toBe(false);
    await setLernreiseIntroDone('p1');
    expect(await getLernreiseIntroDone('p1')).toBe(true);
    expect(await getLernreiseIntroDone('p2')).toBe(false);
  });
});

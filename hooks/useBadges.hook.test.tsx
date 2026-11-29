/**
 * Tests für den useBadges-Hook selbst (#426).
 * Die reinen Badge-Funktionen sind in useBadges.test.ts abgedeckt.
 */
import { renderHook, act, waitFor } from '@testing-library/react';
import { useBadges } from './useBadges';
import { DifficultyMode, NumberRange, Operation } from '../types/game';
import type { SessionRecord } from '../types/game';
import type { BadgeStore } from '../utils/storage';
import {
  getBadges,
  saveBadges,
  getSessionRecords,
  getChallengeHighScore,
  getStreakData,
} from '../utils/storage';

jest.mock('../utils/storage', () => ({
  getBadges: jest.fn(),
  saveBadges: jest.fn(),
  getSessionRecords: jest.fn(),
  getChallengeHighScore: jest.fn(),
  getStreakData: jest.fn(),
}));

const mockGetBadges = getBadges as jest.MockedFunction<typeof getBadges>;
const mockSaveBadges = saveBadges as jest.MockedFunction<typeof saveBadges>;
const mockGetSessionRecords = getSessionRecords as jest.MockedFunction<typeof getSessionRecords>;
const mockGetChallengeHighScore = getChallengeHighScore as jest.MockedFunction<
  typeof getChallengeHighScore
>;
const mockGetStreakData = getStreakData as jest.MockedFunction<typeof getStreakData>;

function makeRecord(overrides: Partial<SessionRecord> = {}): SessionRecord {
  return {
    id: 'r1',
    timestamp: Date.now(),
    operations: [Operation.MULTIPLICATION],
    totalTasks: 10,
    correctTasks: 10,
    errors: 0,
    errorRate: 0,
    difficultyMode: DifficultyMode.SIMPLE,
    numberRange: NumberRange.RANGE_10,
    ...overrides,
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockGetBadges.mockResolvedValue({});
  mockSaveBadges.mockResolvedValue(undefined);
  mockGetSessionRecords.mockResolvedValue([]);
  mockGetChallengeHighScore.mockResolvedValue(0);
  mockGetStreakData.mockResolvedValue({
    currentStreak: 0,
    lastPlayedDate: '',
    longestStreak: 0,
  });
});

describe('useBadges hook – laden', () => {
  it('lädt die Badges beim Mount und setzt isLoaded', async () => {
    mockGetBadges.mockResolvedValue({ perfect_1: 123 });

    const { result } = renderHook(() => useBadges('p1'));

    expect(result.current.isLoaded).toBe(false);
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.badges).toEqual({ perfect_1: 123 });
    expect(mockGetBadges).toHaveBeenCalledWith('p1');
  });

  it('lädt bei Profilwechsel die Badges des neuen Profils', async () => {
    mockGetBadges.mockImplementation(async (id): Promise<BadgeStore> =>
      id === 'p2' ? { range_100: 2 } : { perfect_1: 1 }
    );

    const { result, rerender } = renderHook(({ id }) => useBadges(id), {
      initialProps: { id: 'p1' },
    });
    await waitFor(() => expect(result.current.badges).toEqual({ perfect_1: 1 }));

    rerender({ id: 'p2' });
    await waitFor(() => expect(result.current.badges).toEqual({ range_100: 2 }));
    expect(mockGetBadges).toHaveBeenLastCalledWith('p2');
  });

  it('verwirft ein verspätetes Ergebnis des alten Profils (cancelled-Flag)', async () => {
    const slow = deferred<BadgeStore>();
    mockGetBadges.mockImplementation((id) =>
      id === 'p1' ? slow.promise : Promise.resolve({ range_100: 2 })
    );

    const { result, rerender } = renderHook(({ id }) => useBadges(id), {
      initialProps: { id: 'p1' },
    });
    rerender({ id: 'p2' });
    await waitFor(() => expect(result.current.badges).toEqual({ range_100: 2 }));

    // Antwort für p1 kommt erst nach dem Wechsel an und darf nichts überschreiben.
    await act(async () => {
      slow.resolve({ perfect_1: 1 });
      await slow.promise;
    });
    expect(result.current.badges).toEqual({ range_100: 2 });
  });
});

describe('useBadges hook – checkAndUnlock', () => {
  it('speichert nichts, wenn keine neuen Badges freigeschaltet werden', async () => {
    // perfect_1 ist schon vorhanden, der Record schaltet sonst nichts frei
    mockGetBadges.mockResolvedValue({ perfect_1: 1 });
    mockGetSessionRecords.mockResolvedValue([makeRecord()]);

    const { result } = renderHook(() => useBadges('p1'));
    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    await act(async () => {
      await result.current.checkAndUnlock(makeRecord());
    });

    expect(mockSaveBadges).not.toHaveBeenCalled();
    expect(result.current.newlyUnlocked).toEqual([]);
    expect(result.current.badges).toEqual({ perfect_1: 1 });
  });

  it('speichert neue Badges und meldet sie in newlyUnlocked', async () => {
    const record = makeRecord({ numberRange: NumberRange.RANGE_100 });
    mockGetSessionRecords.mockResolvedValue([record]);

    const { result } = renderHook(() => useBadges('p1'));
    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    await act(async () => {
      await result.current.checkAndUnlock(record);
    });

    expect(result.current.newlyUnlocked).toEqual(['perfect_1', 'range_100']);
    expect(mockSaveBadges).toHaveBeenCalledTimes(1);
    const [saved, profile] = mockSaveBadges.mock.calls[0];
    expect(profile).toBe('p1');
    expect(Object.keys(saved).sort()).toEqual(['perfect_1', 'range_100']);
    expect(result.current.badges).toEqual(saved);
  });

  it('nutzt den persistenten Streak-Zähler statt der Records', async () => {
    mockGetStreakData.mockResolvedValue({
      currentStreak: 7,
      lastPlayedDate: '2026-11-28',
      longestStreak: 7,
    });
    const record = makeRecord({ correctTasks: 5 }); // nicht perfekt

    const { result } = renderHook(() => useBadges('p1'));
    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    await act(async () => {
      await result.current.checkAndUnlock(record);
    });

    expect(result.current.newlyUnlocked).toEqual(['streak_3', 'streak_7']);
  });

  it('clearNewlyUnlocked leert die Liste, Badges bleiben', async () => {
    const record = makeRecord();
    mockGetSessionRecords.mockResolvedValue([record]);

    const { result } = renderHook(() => useBadges('p1'));
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    await act(async () => {
      await result.current.checkAndUnlock(record);
    });
    expect(result.current.newlyUnlocked).toEqual(['perfect_1']);

    act(() => {
      result.current.clearNewlyUnlocked();
    });

    expect(result.current.newlyUnlocked).toEqual([]);
    expect(Object.keys(result.current.badges)).toEqual(['perfect_1']);
  });
});

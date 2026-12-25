import { Lesson, Track, UserStats, TierLevel } from '../types';

const STORAGE_KEY = 'devforge_user_stats_v1';

const DEFAULT_STATS: UserStats = {
  xp: 0,
  completedLessonIds: [],
  completedMilestoneIds: [],
  completedProjectIds: [],
  streakDays: 0,
  lastActiveDate: '',
  savedCode: {},
  unlockedBadgeIds: [],
  diagnosedTier: 1,
  reviewedFlashcardIds: [],
  completedBugIds: [],
  completedDailySprintDates: [],
  completedDailySprintIds: [],
  streakFreezeActive: false,
  completedSystemDesignLevelIds: [],
  completedLessonVersions: {},
  starterCodeHashes: {},
  progressUpdatedAt: 0
};

type ProgressListener = (stats: UserStats) => void;

export function hashStarterCode(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function uniqueStrings(...lists: (string[] | undefined)[]): string[] {
  const set = new Set<string>();
  for (const list of lists) {
    if (Array.isArray(list)) {
      for (const item of list) {
        if (typeof item === 'string' && item.trim()) set.add(item);
      }
    }
  }
  return Array.from(set);
}

export class ProgressStorage {
  private static listeners: Set<ProgressListener> = new Set();
  private static cloudSyncTimer: ReturnType<typeof setTimeout> | null = null;
  private static isPullingFromCloud = false;

  static subscribe(fn: ProgressListener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private static notify(stats: UserStats) {
    this.listeners.forEach((fn) => {
      try {
        fn(stats);
      } catch (err) {
        console.error('ProgressStorage subscriber error:', err);
      }
    });
  }

  static getStats(): UserStats {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        return { ...DEFAULT_STATS };
      }
      const parsed: UserStats = JSON.parse(data);
      if (!parsed.reviewedFlashcardIds) parsed.reviewedFlashcardIds = [];
      if (!parsed.completedBugIds) parsed.completedBugIds = [];
      if (!parsed.completedDailySprintDates) parsed.completedDailySprintDates = [];
      if (!parsed.completedDailySprintIds) parsed.completedDailySprintIds = [];
      if (!parsed.completedSystemDesignLevelIds) parsed.completedSystemDesignLevelIds = [];
      if (!parsed.completedLessonVersions) parsed.completedLessonVersions = {};
      if (!parsed.starterCodeHashes) parsed.starterCodeHashes = {};
      if (!parsed.savedCode) parsed.savedCode = {};
      if (!parsed.unlockedBadgeIds) parsed.unlockedBadgeIds = [];

      const hasAnyActivity =
        (parsed.xp || 0) > 0 ||
        (parsed.completedLessonIds?.length || 0) > 0 ||
        (parsed.completedMilestoneIds?.length || 0) > 0 ||
        (parsed.completedProjectIds?.length || 0) > 0 ||
        (parsed.completedDailySprintDates?.length || 0) > 0 ||
        (parsed.completedDailySprintIds?.length || 0) > 0 ||
        (parsed.completedBugIds?.length || 0) > 0 ||
        (parsed.completedSystemDesignLevelIds?.length || 0) > 0 ||
        (parsed.reviewedFlashcardIds?.length || 0) > 0;

      if (!hasAnyActivity) {
        if (parsed.streakDays !== 0 || parsed.lastActiveDate !== '') {
          parsed.streakDays = 0;
          parsed.lastActiveDate = '';
          parsed.unlockedBadgeIds = [];
          this.saveStats(parsed, false);
        }
        return parsed;
      }

      this.updateStreakIfNeeded(parsed);
      return parsed;
    } catch {
      return { ...DEFAULT_STATS };
    }
  }

  static saveStats(stats: UserStats, syncCloud: boolean = true) {
    try {
      const next: UserStats = {
        ...stats,
        progressUpdatedAt: syncCloud ? Date.now() : (stats.progressUpdatedAt || 0)
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      this.notify(next);
      if (syncCloud && !this.isPullingFromCloud) {
        this.scheduleCloudPush();
      }
    } catch (err) {
      console.warn('Could not save user stats to localStorage', err);
    }
  }

  private static scheduleCloudPush() {
    if (typeof window === 'undefined') return;
    if (this.cloudSyncTimer) clearTimeout(this.cloudSyncTimer);
    this.cloudSyncTimer = setTimeout(() => {
      this.pushToCloud();
    }, 800);
  }

  static async pushToCloud(): Promise<boolean> {
    try {
      if (typeof window === 'undefined') return false;
      const stats = this.getStats();
      const res = await fetch('/api/progress', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress: stats })
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  static async syncFromCloud(): Promise<UserStats | null> {
    try {
      if (typeof window === 'undefined') return null;
      const res = await fetch('/api/progress', {
        credentials: 'include',
        headers: { 'Cache-Control': 'no-cache' }
      });
      if (!res.ok) return null;
      const data = await res.json().catch(() => null);
      if (!data || !data.success) return null;

      const local = this.getStats();
      const remote = data.progress;
      if (!remote) {
        // First sign-in on this account: seed KV from existing local progress if non-empty
        if (local.xp > 0 || local.completedLessonIds.length > 0) {
          await this.pushToCloud();
        }
        return local;
      }

      const remoteUpdated = Number(remote.progressUpdatedAt || 0);
      const localUpdated = Number(local.progressUpdatedAt || 0);
      const remoteNewer = remoteUpdated >= localUpdated;

      const mergedVersions: Record<string, number> = { ...(local.completedLessonVersions || {}) };
      for (const [k, v] of Object.entries(remote.completedLessonVersions || {})) {
        const n = Number(v);
        if (Number.isFinite(n)) mergedVersions[k] = Math.max(mergedVersions[k] || 0, n);
      }

      const merged: UserStats = {
        xp: Math.max(local.xp || 0, Number(remote.xp || 0)),
        completedLessonIds: uniqueStrings(local.completedLessonIds, remote.completedLessonIds),
        completedMilestoneIds: uniqueStrings(local.completedMilestoneIds, remote.completedMilestoneIds),
        completedProjectIds: uniqueStrings(local.completedProjectIds, remote.completedProjectIds),
        streakDays: Math.max(0, local.streakDays || 0, Number(remote.streakDays || 0)),
        lastActiveDate:
          remote.lastActiveDate && (!local.lastActiveDate || remote.lastActiveDate >= local.lastActiveDate)
            ? remote.lastActiveDate
            : local.lastActiveDate,
        savedCode: remoteNewer
          ? { ...(local.savedCode || {}), ...(remote.savedCode || {}) }
          : { ...(remote.savedCode || {}), ...(local.savedCode || {}) },
        unlockedBadgeIds: uniqueStrings(local.unlockedBadgeIds, remote.unlockedBadgeIds),
        diagnosedTier: (remoteNewer ? remote.diagnosedTier : local.diagnosedTier) || local.diagnosedTier || 1,
        reviewedFlashcardIds: uniqueStrings(local.reviewedFlashcardIds, remote.reviewedFlashcardIds),
        completedBugIds: uniqueStrings(local.completedBugIds, remote.completedBugIds),
        completedDailySprintDates: uniqueStrings(local.completedDailySprintDates, remote.completedDailySprintDates),
        completedDailySprintIds: uniqueStrings(local.completedDailySprintIds, remote.completedDailySprintIds),
        streakFreezeActive: Boolean(remoteNewer ? remote.streakFreezeActive : local.streakFreezeActive),
        completedSystemDesignLevelIds: uniqueStrings(local.completedSystemDesignLevelIds, remote.completedSystemDesignLevelIds),
        completedLessonVersions: mergedVersions,
        starterCodeHashes: remoteNewer
          ? { ...(local.starterCodeHashes || {}), ...(remote.starterCodeHashes || {}) }
          : { ...(remote.starterCodeHashes || {}), ...(local.starterCodeHashes || {}) },
        progressUpdatedAt: Math.max(localUpdated, remoteUpdated)
      };

      this.isPullingFromCloud = true;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      this.isPullingFromCloud = false;
      this.notify(merged);

      // Push merged state back up if local had newer or extra completions
      if (
        local.completedLessonIds.length > (remote.completedLessonIds?.length || 0) ||
        local.xp > Number(remote.xp || 0)
      ) {
        this.pushToCloud();
      }
      return merged;
    } catch {
      this.isPullingFromCloud = false;
      return null;
    }
  }

  /**
   * Returns true if the lesson counts as complete for this user (respecting optional requiredVersion).
   */
  static isLessonCompleteForUser(lesson: Pick<Lesson, 'id' | 'requiredVersion'>, stats: UserStats): boolean {
    if (!stats.completedLessonIds.includes(lesson.id)) return false;
    const req = lesson.requiredVersion || 1;
    if (req <= 1) return true;
    const completedVer = stats.completedLessonVersions?.[lesson.id] ?? 1;
    return completedVer >= req;
  }

  /**
   * Returns true if the user completed an older version and a newer contentVersion exists.
   */
  static isLessonUpdatedForUser(
    lesson: Pick<Lesson, 'id' | 'contentVersion' | 'requiredVersion'>,
    stats: UserStats
  ): boolean {
    if (!stats.completedLessonIds.includes(lesson.id)) return false;
    const currentVer = lesson.contentVersion || 1;
    const completedVer = stats.completedLessonVersions?.[lesson.id] ?? 1;
    return currentVer > completedVer;
  }

  /**
   * Returns true if a major update explicitly requires the user to re-verify this lesson.
   */
  static requiresRecompletionForUser(
    lesson: Pick<Lesson, 'id' | 'requiredVersion'>,
    stats: UserStats
  ): boolean {
    if (!stats.completedLessonIds.includes(lesson.id)) return false;
    const req = lesson.requiredVersion || 1;
    if (req <= 1) return false;
    const completedVer = stats.completedLessonVersions?.[lesson.id] ?? 1;
    return completedVer < req;
  }

  /**
   * Shared track progress calculator that preserves earned graduation status when bonus lessons are added later.
   */
  static getTrackCompletionStats(
    track: Track,
    stats: UserStats,
    earnedCertificateTrackIds: Set<string> = new Set()
  ) {
    const completedCount = track.lessons.filter((l) => this.isLessonCompleteForUser(l, stats)).length;
    const totalCount = track.lessons.length;
    const isAllDone = totalCount > 0 && completedCount === totalCount;
    const hasEarnedCert =
      earnedCertificateTrackIds.has(track.id.toLowerCase()) ||
      earnedCertificateTrackIds.has(track.slug.toLowerCase());
    const isGraduated = isAllDone || hasEarnedCert;
    const progressPercent = isGraduated
      ? 100
      : totalCount > 0
      ? Math.round((completedCount / totalCount) * 100)
      : 0;
    const newBonusCount = isGraduated && completedCount < totalCount ? totalCount - completedCount : 0;
    const nextLesson = track.lessons.find((l) => !this.isLessonCompleteForUser(l, stats)) || track.lessons[0];

    return {
      completedCount,
      totalCount,
      progressPercent,
      isCompleted: isAllDone,
      isGraduated,
      newBonusCount,
      nextLesson
    };
  }

  private static getUtcDayDiff(fromDateStr: string, toDateStr: string): number {
    if (!fromDateStr || !toDateStr) return 0;
    const fromMs = Date.parse(`${fromDateStr}T00:00:00Z`);
    const toMs = Date.parse(`${toDateStr}T00:00:00Z`);
    if (!Number.isFinite(fromMs) || !Number.isFinite(toMs)) return 0;
    return Math.round((toMs - fromMs) / (1000 * 60 * 60 * 24));
  }

  private static updateStreakIfNeeded(stats: UserStats) {
    if (!stats.lastActiveDate) return;
    const today = new Date().toISOString().split('T')[0];
    if (stats.lastActiveDate === today) return;

    const diffDays = this.getUtcDayDiff(stats.lastActiveDate, today);
    if (diffDays <= 1) return;

    if (stats.streakFreezeActive) {
      stats.streakFreezeActive = false;
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      stats.lastActiveDate = yesterday;
    } else {
      stats.streakDays = 0;
      stats.lastActiveDate = '';
    }
    this.saveStats(stats, false);
  }

  private static recordDailyActivity(stats: UserStats) {
    const today = new Date().toISOString().split('T')[0];
    if (!stats.lastActiveDate) {
      stats.streakDays = Math.max(1, stats.streakDays || 0);
      stats.lastActiveDate = today;
      return;
    }
    if (stats.lastActiveDate === today) {
      if ((stats.streakDays || 0) < 1) stats.streakDays = 1;
      return;
    }

    const diffDays = this.getUtcDayDiff(stats.lastActiveDate, today);
    if (diffDays === 1) {
      stats.streakDays = Math.max(0, stats.streakDays || 0) + 1;
    } else if (diffDays > 1) {
      if (stats.streakFreezeActive) {
        stats.streakFreezeActive = false;
        stats.streakDays = Math.max(1, stats.streakDays || 1);
      } else {
        stats.streakDays = 1;
      }
    }
    stats.lastActiveDate = today;
  }

  static markLessonComplete(lessonId: string, xpReward: number, contentVersion: number = 1): UserStats {
    const stats = this.getStats();
    let changed = false;

    if (!stats.completedLessonIds.includes(lessonId)) {
      stats.completedLessonIds.push(lessonId);
      stats.xp += xpReward;
      this.recordDailyActivity(stats);
      changed = true;
    }

    if (!stats.completedLessonVersions) stats.completedLessonVersions = {};
    const prevVer = stats.completedLessonVersions[lessonId] || 0;
    if (contentVersion > prevVer) {
      stats.completedLessonVersions[lessonId] = contentVersion;
      changed = true;
    }

    if (changed) {
      this.saveStats(stats);
    }
    return stats;
  }

  static markMilestoneComplete(milestoneId: string, xpReward: number): UserStats {
    const stats = this.getStats();
    if (!stats.completedMilestoneIds.includes(milestoneId)) {
      stats.completedMilestoneIds.push(milestoneId);
      stats.xp += xpReward;
      this.recordDailyActivity(stats);
      this.saveStats(stats);
    }
    return stats;
  }

  static addXp(amount: number): UserStats {
    const stats = this.getStats();
    stats.xp += Math.max(0, amount);
    this.recordDailyActivity(stats);
    this.saveStats(stats);
    return stats;
  }

  static markProjectComplete(projectId: string, xpReward: number): UserStats {
    const stats = this.getStats();
    if (!stats.completedProjectIds.includes(projectId)) {
      stats.completedProjectIds.push(projectId);
      stats.xp += xpReward;
      this.recordDailyActivity(stats);
      this.saveStats(stats);
    }
    return stats;
  }

  static saveCode(id: string, code: string, baselineStarter?: string) {
    const stats = this.getStats();
    stats.savedCode[id] = code;
    if (!stats.starterCodeHashes) stats.starterCodeHashes = {};
    if (baselineStarter !== undefined && !stats.starterCodeHashes[id]) {
      stats.starterCodeHashes[id] = hashStarterCode(baselineStarter);
    }
    this.saveStats(stats);
  }

  static getSavedCode(id: string, fallback: string): string {
    const stats = this.getStats();
    return stats.savedCode[id] !== undefined ? stats.savedCode[id] : fallback;
  }

  /**
   * Returns saved code, or auto-upgrades to the latest starter code when the student hasn't
   * customized the previous starter and hasn't completed the lesson yet.
   */
  static getSavedCodeWithUpgrade(id: string, latestStarter: string, isCompleted: boolean): string {
    const stats = this.getStats();
    const saved = stats.savedCode[id];
    const latestHash = hashStarterCode(latestStarter);

    if (saved === undefined) {
      if (latestStarter) {
        if (!stats.starterCodeHashes) stats.starterCodeHashes = {};
        if (stats.starterCodeHashes[id] !== latestHash) {
          stats.starterCodeHashes[id] = latestHash;
          this.saveStats(stats, false);
        }
      }
      return latestStarter;
    }

    const prevStarterHash = stats.starterCodeHashes?.[id];
    const savedHash = hashStarterCode(saved);
    const isUnmodifiedStarter = prevStarterHash ? savedHash === prevStarterHash : false;

    if (!isCompleted && latestStarter && isUnmodifiedStarter && latestHash !== prevStarterHash) {
      stats.savedCode[id] = latestStarter;
      if (!stats.starterCodeHashes) stats.starterCodeHashes = {};
      stats.starterCodeHashes[id] = latestHash;
      this.saveStats(stats, false);
      return latestStarter;
    }

    return saved;
  }

  static resetToLatestStarter(id: string, latestStarter: string) {
    const stats = this.getStats();
    stats.savedCode[id] = latestStarter;
    if (!stats.starterCodeHashes) stats.starterCodeHashes = {};
    stats.starterCodeHashes[id] = hashStarterCode(latestStarter);
    this.saveStats(stats);
  }

  static markFlashcardReviewed(cardId: string): UserStats {
    const stats = this.getStats();
    if (!stats.reviewedFlashcardIds.includes(cardId)) {
      stats.reviewedFlashcardIds.push(cardId);
      stats.xp += 15;
      this.recordDailyActivity(stats);
      this.saveStats(stats);
    }
    return stats;
  }

  static markBugComplete(bugId: string, xpReward: number = 100): UserStats {
    const stats = this.getStats();
    if (!stats.completedBugIds) stats.completedBugIds = [];
    if (!stats.completedBugIds.includes(bugId)) {
      stats.completedBugIds.push(bugId);
      stats.xp += xpReward;
      this.recordDailyActivity(stats);
      this.saveStats(stats);
    }
    return stats;
  }

  static markDailySprintComplete(dateStr: string, xpReward: number = 50, sprintId?: string): UserStats {
    const stats = this.getStats();
    if (!stats.completedDailySprintDates) stats.completedDailySprintDates = [];
    if (!stats.completedDailySprintIds) stats.completedDailySprintIds = [];
    let changed = false;
    if (!stats.completedDailySprintDates.includes(dateStr)) {
      stats.completedDailySprintDates.push(dateStr);
      stats.xp += xpReward;
      this.recordDailyActivity(stats);
      changed = true;
    }
    if (sprintId && !stats.completedDailySprintIds.includes(sprintId)) {
      stats.completedDailySprintIds.push(sprintId);
      changed = true;
    }
    if (changed) {
      this.saveStats(stats);
    }
    return stats;
  }

  static markArchiveSprintPractice(sprintId: string, xpReward: number = 25): UserStats {
    const stats = this.getStats();
    if (!stats.completedDailySprintIds) stats.completedDailySprintIds = [];
    if (!stats.completedDailySprintIds.includes(sprintId)) {
      stats.completedDailySprintIds.push(sprintId);
      stats.xp += xpReward;
      this.recordDailyActivity(stats);
      this.saveStats(stats);
    }
    return stats;
  }

  static toggleStreakFreeze(): UserStats {
    const stats = this.getStats();
    stats.streakFreezeActive = !stats.streakFreezeActive;
    this.saveStats(stats);
    return stats;
  }

  static markSystemDesignComplete(levelId: string, xpReward: number = 150): UserStats {
    const stats = this.getStats();
    if (!stats.completedSystemDesignLevelIds) stats.completedSystemDesignLevelIds = [];
    if (!stats.completedSystemDesignLevelIds.includes(levelId)) {
      stats.completedSystemDesignLevelIds.push(levelId);
      stats.xp += xpReward;
      this.recordDailyActivity(stats);
      this.saveStats(stats);
    }
    return stats;
  }

  static setDiagnosedTier(tier: TierLevel): UserStats {
    const stats = this.getStats();
    stats.diagnosedTier = tier;
    this.saveStats(stats);
    return stats;
  }

  static resetProgress(): UserStats {
    if (this.cloudSyncTimer) {
      clearTimeout(this.cloudSyncTimer);
      this.cloudSyncTimer = null;
    }
    localStorage.removeItem(STORAGE_KEY);
    const clean = { ...DEFAULT_STATS };
    this.notify(clean);
    return clean;
  }

  static getLevelInfo(xp: number): { level: number; title: string; nextLevelXp: number; progressPercent: number } {
    const levels = [
      { level: 1, title: 'Novice Developer', minXp: 0, maxXp: 200 },
      { level: 2, title: 'Apprentice Coder', minXp: 200, maxXp: 600 },
      { level: 3, title: 'Skilled Engineer', minXp: 600, maxXp: 1200 },
      { level: 4, title: 'Senior Architect', minXp: 1200, maxXp: 2200 },
      { level: 5, title: 'Staff Systems Engineer', minXp: 2200, maxXp: 3800 },
      { level: 6, title: 'Polyglot Principal Master', minXp: 3800, maxXp: 7500 }
    ];

    const current = levels.find((l) => xp >= l.minXp && xp < l.maxXp) || levels[levels.length - 1];
    const range = current.maxXp - current.minXp;
    const currentProgress = xp - current.minXp;
    const progressPercent = Math.min(100, Math.max(0, Math.round((currentProgress / range) * 100)));

    return {
      level: current.level,
      title: current.title,
      nextLevelXp: current.maxXp,
      progressPercent
    };
  }
}

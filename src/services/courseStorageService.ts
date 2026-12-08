import { Track, Lesson } from '../types';
import { ALL_TRACKS } from '../data/courses';
import { AdminSecurityService } from './adminSecurityService';

const CUSTOM_LESSONS_STORAGE = 'devforge_custom_lessons_v1';
const NEW_LESSONS_STORAGE = 'devforge_new_lessons_v1';
const DELETED_LESSONS_STORAGE = 'devforge_deleted_lessons_v1';

type Listener = () => void;

export class CourseStorageService {
  private static listeners: Set<Listener> = new Set();
  private static isInitialized = false;
  private static isCloudSyncing = false;
  private static lastCloudSyncAt = 0;

  private static initStorageListener() {
    if (this.isInitialized || typeof window === 'undefined') return;
    this.isInitialized = true;

    // Listen for storage events across open tabs
    window.addEventListener('storage', (e) => {
      if (
        e.key === CUSTOM_LESSONS_STORAGE || 
        e.key === NEW_LESSONS_STORAGE || 
        e.key === DELETED_LESSONS_STORAGE
      ) {
        CourseStorageService.notify();
      }
    });

    // Auto-fetch latest curriculum from Cloudflare KV central database
    this.fetchFromCloud();
  }

  /**
   * Fetch curriculum overrides from Cloudflare KV backend
   */
  static async fetchFromCloud(): Promise<boolean> {
    if (this.isCloudSyncing || typeof window === 'undefined') return false;
    this.isCloudSyncing = true;

    try {
      const res = await fetch('/api/lessons', {
        credentials: 'include',
        headers: { 'Cache-Control': 'no-cache' }
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (!data || !data.success) return false;

      let changed = false;

      // Merge Cloudflare KV custom lessons into local cache
      if (data.customLessons && typeof data.customLessons === 'object') {
        const localCustom = this.getCustomLessons();
        const mergedCustom = { ...localCustom, ...data.customLessons };
        if (JSON.stringify(mergedCustom) !== JSON.stringify(localCustom)) {
          localStorage.setItem(CUSTOM_LESSONS_STORAGE, JSON.stringify(mergedCustom));
          changed = true;
        }
      }

      if (data.newLessons && typeof data.newLessons === 'object') {
        const localNew = this.getNewLessons();
        const mergedNew = { ...localNew, ...data.newLessons };
        if (JSON.stringify(mergedNew) !== JSON.stringify(localNew)) {
          localStorage.setItem(NEW_LESSONS_STORAGE, JSON.stringify(mergedNew));
          changed = true;
        }
      }

      if (Array.isArray(data.deletedLessons)) {
        const localDeleted = this.getDeletedLessonIds();
        if (JSON.stringify(data.deletedLessons) !== JSON.stringify(localDeleted)) {
          localStorage.setItem(DELETED_LESSONS_STORAGE, JSON.stringify(data.deletedLessons));
          changed = true;
        }
      }

      this.lastCloudSyncAt = Date.now();
      if (changed) {
        this.notify();
      }
      return true;
    } catch (err) {
      console.warn('Could not sync curriculum from Cloudflare KV:', err);
      return false;
    } finally {
      this.isCloudSyncing = false;
    }
  }

  /**
   * Push all local customizations to Cloudflare KV central database
   */
  static async pushLocalToCloud(adminEmail: string = 'admin'): Promise<{ success: boolean; count: number; error?: string }> {
    try {
      const customLessons = this.getCustomLessons();
      const newLessons = this.getNewLessons();
      const deletedLessons = this.getDeletedLessonIds();

      const count = Object.keys(customLessons).length;

      const res = await fetch('/api/lessons', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          batch: true,
          customLessons,
          newLessons,
          deletedLessons
        })
      });

      if (!res.ok) {
        const errText = await res.text();
        return { success: false, count: 0, error: errText };
      }

      const data = await res.json();
      if (data.success) {
        this.lastCloudSyncAt = Date.now();
        AdminSecurityService.logAudit({
          adminEmail,
          action: 'update_lesson',
          details: `Synchronized ${count} custom lesson(s) to Cloudflare KV central database.`
        });
        return { success: true, count };
      }
      return { success: false, count: 0, error: data.error };
    } catch (err: any) {
      return { success: false, count: 0, error: err?.message || 'Sync failed' };
    }
  }

  /**
   * Fetch full lesson content from the authenticated server API (for paid lessons 4+ and Admin editing)
   */
  static async fetchFullLesson(
    trackId: string,
    lessonId: string
  ): Promise<{ success: boolean; lesson?: Lesson; error?: string; requiresAuth?: boolean; requiresPurchase?: boolean }> {
    try {
      const res = await fetch(
        `/api/content/lesson?trackId=${encodeURIComponent(trackId)}&lessonId=${encodeURIComponent(lessonId)}`,
        {
          method: 'GET',
          credentials: 'include',
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.lesson) {
        return {
          success: false,
          error: data.error || 'Access denied or lesson unavailable.',
          requiresAuth: Boolean(data.requiresAuth || res.status === 401),
          requiresPurchase: Boolean(data.requiresPurchase || res.status === 403),
        };
      }
      return { success: true, lesson: data.lesson };
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || 'Failed to load lesson content from server.',
      };
    }
  }

  /**
   * Asynchronously save a single lesson to Cloudflare KV
   */
  private static async saveLessonToCloud(trackId: string, lesson: Lesson): Promise<void> {
    try {
      await fetch('/api/lessons', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackId, lesson })
      });
    } catch (err) {
      console.warn('Async Cloudflare KV save failed:', err);
    }
  }

  /**
   * Asynchronously delete a single lesson from Cloudflare KV
   */
  private static async deleteLessonFromCloud(lessonId: string): Promise<void> {
    try {
      await fetch(`/api/lessons?id=${encodeURIComponent(lessonId)}`, {
        method: 'DELETE',
        credentials: 'include'
      });
    } catch (err) {
      console.warn('Async Cloudflare KV delete failed:', err);
    }
  }

  /**
   * Asynchronously restore/reset a single lesson in Cloudflare KV
   */
  private static async restoreLessonInCloud(lessonId: string): Promise<void> {
    try {
      await fetch('/api/lessons', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restoreLessonId: lessonId })
      });
    } catch (err) {
      console.warn('Async Cloudflare KV restore failed:', err);
    }
  }

  /**
   * Subscribe to curriculum changes
   */
  static subscribe(fn: Listener): () => void {
    this.initStorageListener();
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private static notify() {
    this.listeners.forEach(fn => {
      try {
        fn();
      } catch (err) {
        console.error('Curriculum subscriber error:', err);
      }
    });
  }

  /**
   * Get all customized lesson overrides
   */
  private static getCustomLessons(): Record<string, Lesson> {
    try {
      const data = localStorage.getItem(CUSTOM_LESSONS_STORAGE);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  /**
   * Get newly added admin lessons (grouped by trackId)
   */
  private static getNewLessons(): Record<string, Lesson[]> {
    try {
      const data = localStorage.getItem(NEW_LESSONS_STORAGE);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  /**
   * Get deleted lesson IDs
   */
  private static getDeletedLessonIds(): string[] {
    try {
      const data = localStorage.getItem(DELETED_LESSONS_STORAGE);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Returns all tracks with admin overrides merged in
   */
  static getTracks(): Track[] {
    const customLessons = this.getCustomLessons();
    const newLessonsMap = this.getNewLessons();
    const deletedIds = new Set(this.getDeletedLessonIds());

    return ALL_TRACKS.map(baseTrack => {
      // Clone base track lessons
      let lessons = baseTrack.lessons
        .filter(l => !deletedIds.has(l.id))
        .map(baseLesson => {
          if (customLessons[baseLesson.id]) {
            const custom = customLessons[baseLesson.id];
            // If custom override has stale pre-filled initialCode === solutionCode,
            // but baseLesson has a clean scaffold, discard the stale pre-filled initialCode
            if (
              custom.initialCode &&
              custom.solutionCode &&
              (custom.initialCode.includes('👉') ||
               (custom.initialCode.trim() === custom.solutionCode.trim() &&
                baseLesson.initialCode.trim() !== baseLesson.solutionCode.trim()))
            ) {
              return { ...baseLesson, ...custom, initialCode: baseLesson.initialCode };
            }
            return { ...baseLesson, ...custom };
          }
          return baseLesson;
        });

      // Append any newly added lessons for this track
      const addedForTrack = newLessonsMap[baseTrack.id] || [];
      const nonDeletedAdded = addedForTrack.filter(l => !deletedIds.has(l.id));

      return {
        ...baseTrack,
        lessons: [...lessons, ...nonDeletedAdded]
      };
    });
  }

  /**
   * Find a track by slug or ID
   */
  static getTrackBySlug(slug: string): Track | undefined {
    return this.getTracks().find(t => t.slug === slug || t.id === slug);
  }

  /**
   * Find a lesson by ID across all tracks
   */
  static getLessonById(lessonId: string): { track: Track; lesson: Lesson } | null {
    const tracks = this.getTracks();
    for (const track of tracks) {
      const lesson = track.lessons.find(l => l.id === lessonId);
      if (lesson) return { track, lesson };
    }
    return null;
  }

  /**
   * Save / Update a lesson
   */
  static saveLesson(trackId: string, updatedLesson: Lesson, adminEmail: string = 'admin'): boolean {
    try {
      const customLessons = this.getCustomLessons();
      const newLessonsMap = this.getNewLessons();

      // Check if this was a newly added lesson
      if (newLessonsMap[trackId]?.some(l => l.id === updatedLesson.id)) {
        newLessonsMap[trackId] = newLessonsMap[trackId].map(l => 
          l.id === updatedLesson.id ? updatedLesson : l
        );
        localStorage.setItem(NEW_LESSONS_STORAGE, JSON.stringify(newLessonsMap));
      } else {
        // Standard existing lesson override
        customLessons[updatedLesson.id] = updatedLesson;
        localStorage.setItem(CUSTOM_LESSONS_STORAGE, JSON.stringify(customLessons));
      }

      const auditAction = updatedLesson.media?.type === 'slides' 
        ? 'update_slides' 
        : (updatedLesson.media?.type === 'video' || updatedLesson.videoUrl) 
        ? 'update_video' 
        : 'update_lesson';

      AdminSecurityService.logAudit({
        adminEmail,
        action: auditAction,
        details: `Saved changes to lesson "${updatedLesson.title}" (Track: ${trackId}).`,
        trackId,
        lessonId: updatedLesson.id
      });

      this.notify();

      // Automatically sync to Cloudflare KV central database in background
      this.saveLessonToCloud(trackId, updatedLesson);

      return true;
    } catch (err) {
      console.error('Failed to save lesson:', err);
      return false;
    }
  }

  /**
   * Create and add a new topic to a track
   */
  static addLesson(trackId: string, newLesson: Lesson, adminEmail: string = 'admin'): boolean {
    try {
      const newLessonsMap = this.getNewLessons();
      if (!newLessonsMap[trackId]) {
        newLessonsMap[trackId] = [];
      }

      newLessonsMap[trackId].push(newLesson);
      localStorage.setItem(NEW_LESSONS_STORAGE, JSON.stringify(newLessonsMap));

      AdminSecurityService.logAudit({
        adminEmail,
        action: 'create_lesson',
        details: `Created new topic "${newLesson.title}" in track "${trackId}".`,
        trackId,
        lessonId: newLesson.id
      });

      this.notify();

      // Automatically sync to Cloudflare KV central database in background
      this.saveLessonToCloud(trackId, newLesson);

      return true;
    } catch (err) {
      console.error('Failed to add lesson:', err);
      return false;
    }
  }

  /**
   * Delete a lesson from a track
   */
  static deleteLesson(trackId: string, lessonId: string, adminEmail: string = 'admin'): boolean {
    try {
      const deletedIds = this.getDeletedLessonIds();
      if (!deletedIds.includes(lessonId)) {
        deletedIds.push(lessonId);
        localStorage.setItem(DELETED_LESSONS_STORAGE, JSON.stringify(deletedIds));
      }

      // Also clean up from custom overrides if present
      const customLessons = this.getCustomLessons();
      if (customLessons[lessonId]) {
        delete customLessons[lessonId];
        localStorage.setItem(CUSTOM_LESSONS_STORAGE, JSON.stringify(customLessons));
      }

      AdminSecurityService.logAudit({
        adminEmail,
        action: 'delete_lesson',
        details: `Deleted lesson ID "${lessonId}" from track "${trackId}".`,
        trackId,
        lessonId
      });

      this.notify();

      // Automatically sync deletion to Cloudflare KV central database in background
      this.deleteLessonFromCloud(lessonId);

      return true;
    } catch (err) {
      console.error('Failed to delete lesson:', err);
      return false;
    }
  }

  /**
   * Revert a single lesson back to factory default
   */
  static resetLesson(trackId: string, lessonId: string, adminEmail: string = 'admin'): boolean {
    try {
      const customLessons = this.getCustomLessons();
      if (customLessons[lessonId]) {
        delete customLessons[lessonId];
        localStorage.setItem(CUSTOM_LESSONS_STORAGE, JSON.stringify(customLessons));
      }

      const deletedIds = this.getDeletedLessonIds();
      const updatedDeleted = deletedIds.filter(id => id !== lessonId);
      localStorage.setItem(DELETED_LESSONS_STORAGE, JSON.stringify(updatedDeleted));

      AdminSecurityService.logAudit({
        adminEmail,
        action: 'reset_lesson',
        details: `Reverted lesson ID "${lessonId}" to factory default.`,
        trackId,
        lessonId
      });

      this.notify();

      // Sync factory reset to Cloudflare KV central database in background
      this.restoreLessonInCloud(lessonId);

      return true;
    } catch (err) {
      console.error('Failed to reset lesson:', err);
      return false;
    }
  }

  /**
   * Reset all customizations across the platform back to factory default
   */
  static resetAll(adminEmail: string = 'admin'): boolean {
    try {
      localStorage.removeItem(CUSTOM_LESSONS_STORAGE);
      localStorage.removeItem(NEW_LESSONS_STORAGE);
      localStorage.removeItem(DELETED_LESSONS_STORAGE);

      AdminSecurityService.logAudit({
        adminEmail,
        action: 'reset_track',
        details: `Reset all tracks and lessons to original platform defaults.`
      });

      this.notify();
      return true;
    } catch (err) {
      console.error('Failed to reset all:', err);
      return false;
    }
  }

  /**
   * Check if a lesson has custom modifications
   */
  static isLessonModified(lessonId: string): boolean {
    const custom = this.getCustomLessons();
    return !!custom[lessonId];
  }

  /**
   * Total custom lessons count
   */
  static getStats(): { modifiedCount: number; newCount: number; videoCount: number; slidesCount: number } {
    const customLessons = this.getCustomLessons();
    const newLessonsMap = this.getNewLessons();
    
    let newCount = 0;
    Object.values(newLessonsMap).forEach(list => newCount += list.length);

    let videoCount = 0;
    let slidesCount = 0;
    const allTracks = this.getTracks();
    allTracks.forEach(t => {
      t.lessons.forEach(l => {
        if (l.media?.type === 'slides') slidesCount++;
        else if (l.media?.type === 'video' || l.videoUrl) videoCount++;
      });
    });

    return {
      modifiedCount: Object.keys(customLessons).length,
      newCount,
      videoCount,
      slidesCount
    };
  }

  /**
   * Export all customizations as JSON
   */
  static exportCurriculum(): string {
    const payload = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      customLessons: this.getCustomLessons(),
      newLessons: this.getNewLessons(),
      deletedLessonIds: this.getDeletedLessonIds()
    };
    return JSON.stringify(payload, null, 2);
  }

  /**
   * Import customizations from JSON
   */
  static importCurriculum(jsonString: string, adminEmail: string = 'admin'): { success: boolean; error?: string } {
    try {
      const data = JSON.parse(jsonString);
      if (!data || typeof data !== 'object') {
        return { success: false, error: 'Invalid curriculum JSON format.' };
      }

      if (data.customLessons) {
        localStorage.setItem(CUSTOM_LESSONS_STORAGE, JSON.stringify(data.customLessons));
      }
      if (data.newLessons) {
        localStorage.setItem(NEW_LESSONS_STORAGE, JSON.stringify(data.newLessons));
      }
      if (data.deletedLessonIds) {
        localStorage.setItem(DELETED_LESSONS_STORAGE, JSON.stringify(data.deletedLessonIds));
      }

      AdminSecurityService.logAudit({
        adminEmail,
        action: 'update_lesson',
        details: `Imported external curriculum backup package.`
      });

      this.notify();
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to parse JSON backup.' };
    }
  }
}

import { Track } from '../../types';
import { PUBLIC_TRACKS } from './publicTracks';

export const ALL_TRACKS: Track[] = PUBLIC_TRACKS;

export function getTrackBySlug(slug: string): Track | undefined {
  return ALL_TRACKS.find(t => t.slug === slug || t.id === slug);
}

export function getLessonById(lessonId: string) {
  for (const track of ALL_TRACKS) {
    const found = track.lessons.find(l => l.id === lessonId);
    if (found) return { track, lesson: found };
  }
  return null;
}

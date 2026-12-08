import { ALL_TRACKS } from '../_serverData/data/courses';
import { ALL_PROJECTS } from '../_serverData/data/projects';

export type PurchaseItemType = 'course' | 'project' | 'bundle' | 'retake';

export interface ResolvedPriceItem {
  itemType: PurchaseItemType;
  itemId: string;
  itemTitle: string;
  amountInr: number;
  amountPaise: number;
}

export const COURSE_PRICE_INR = 199;
export const ALL_PROJECTS_BUNDLE_PRICE_INR = 249;
export const RETAKE_PRICE_INR = 49;

export function resolveAuthoritativePrice(
  itemType: string,
  itemId: string
): ResolvedPriceItem | null {
  const cleanType = String(itemType || '').toLowerCase().trim() as PurchaseItemType;
  const cleanId = String(itemId || '').trim();

  if (cleanType === 'retake') {
    return {
      itemType: 'retake',
      itemId: 'retake',
      itemTitle: 'Proctored Certification Re-examination Pass (72-Hour Instant Retake)',
      amountInr: RETAKE_PRICE_INR,
      amountPaise: RETAKE_PRICE_INR * 100,
    };
  }

  if (cleanType === 'bundle' || (cleanType === 'project' && cleanId === 'all')) {
    return {
      itemType: 'bundle',
      itemId: 'all',
      itemTitle: 'All-Projects Portfolio Pass (Lifetime Bundle)',
      amountInr: ALL_PROJECTS_BUNDLE_PRICE_INR,
      amountPaise: ALL_PROJECTS_BUNDLE_PRICE_INR * 100,
    };
  }

  if (cleanType === 'course') {
    const track = ALL_TRACKS.find(
      (t) => t.id.toLowerCase() === cleanId.toLowerCase() || t.slug.toLowerCase() === cleanId.toLowerCase()
    );
    if (!track) return null;
    return {
      itemType: 'course',
      itemId: track.id,
      itemTitle: `${track.title} — Lifetime Course Pass`,
      amountInr: COURSE_PRICE_INR,
      amountPaise: COURSE_PRICE_INR * 100,
    };
  }

  if (cleanType === 'project') {
    const project = ALL_PROJECTS.find(
      (p) => p.id === cleanId || p.slug === cleanId
    );
    if (!project) return null;
    const priceInr = project.priceInr || (project.tier && project.tier >= 4 ? 149 : 99);
    return {
      itemType: 'project',
      itemId: project.id,
      itemTitle: `Guided Portfolio Project Pass (${project.title})`,
      amountInr: priceInr,
      amountPaise: priceInr * 100,
    };
  }

  return null;
}

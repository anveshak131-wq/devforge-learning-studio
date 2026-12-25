import { ALL_TRACKS } from '../_serverData/data/courses';
import { ALL_PROJECTS } from '../_serverData/data/projects';
import { Env } from './_auth';
import {
  PRICING_CATALOG,
  CheckoutProductCode,
  doesTrackUnlockProject,
} from '../../src/config/pricing';

export { PRICING_CATALOG, doesTrackUnlockProject };
export type { CheckoutProductCode };

export const FOUNDER_LIMIT = PRICING_CATALOG.founderCap;

export interface ResolvedCheckoutQuote {
  productCode: CheckoutProductCode;
  storedProductCode: string;
  itemType: string;
  itemId: string;
  selectedCourses: string[];
  itemTitle: string;
  amountInr: number;
  amountPaise: number;
  isFounder: boolean;
  includesProjects: boolean;
  includesAllProjects: boolean;
  includesExamAttempt: boolean;
}

export interface FounderStats {
  founderLimit: number;
  founderBuyersUsed: number;
  founderSpotsLeft: number;
  founderActive: boolean;
  allAccessPriceInr: number;
}

function normalizeProjectPrice(project: any): number {
  const raw = Number(project?.priceInr || 0);
  if (raw === 49 || raw === 99 || raw === 149) return raw;
  if (raw > 149) return 149;
  if (project?.tier === 1) return 49;
  if (project?.tier && project.tier >= 3) return 149;
  return 99;
}

export function findTrack(idOrSlug: string) {
  const clean = String(idOrSlug || '').toLowerCase().trim();
  return ALL_TRACKS.find(
    (t) => t.id.toLowerCase() === clean || t.slug.toLowerCase() === clean
  );
}

export function findProject(idOrSlug: string) {
  const clean = String(idOrSlug || '').trim();
  return ALL_PROJECTS.find(
    (p) => p.id === clean || p.slug === clean
  );
}

export async function getFounderStatsFromDb(env: Env): Promise<FounderStats> {
  let used = 0;
  if (env?.EXAM_DB) {
    const row = await env.EXAM_DB.prepare(
      `SELECT COUNT(DISTINCT user_id) AS cnt FROM orders WHERE is_founder = 1 AND status = 'paid'`
    )
      .first<{ cnt: number }>()
      .catch(() => null);
    used = Math.max(0, Number(row?.cnt || 0));
  }
  const spotsLeft = Math.max(0, FOUNDER_LIMIT - used);
  const founderActive = spotsLeft > 0;
  return {
    founderLimit: FOUNDER_LIMIT,
    founderBuyersUsed: used,
    founderSpotsLeft: spotsLeft,
    founderActive,
    allAccessPriceInr: founderActive
      ? PRICING_CATALOG.allAccessFounderInr
      : PRICING_CATALOG.allAccessRegularInr,
  };
}

export async function getUserUpgradeEligibility(env: Env, userId: string) {
  if (!env?.EXAM_DB || !userId) {
    return {
      canUpgradeFromSingle: false,
      canUpgradeFromTwo: false,
      recentSingleOrderId: null as string | null,
      recentTwoOrderId: null as string | null,
    };
  }

  const rows = await env.EXAM_DB.prepare(
    `SELECT id, product_code, item_type, paid_at, created_at
     FROM orders
     WHERE user_id = ? AND status = 'paid'
       AND datetime(COALESCE(paid_at, created_at)) >= datetime('now', '-30 days')
     ORDER BY datetime(COALESCE(paid_at, created_at)) DESC`
  )
    .bind(userId)
    .all<{ id: string; product_code: string; item_type: string }>()
    .catch(() => ({ results: [] }));

  const list = rows.results || [];
  const hasAll = list.some(
    (o) =>
      o.product_code === 'all_access' ||
      o.product_code === 'all_access_founder' ||
      o.product_code === 'upgrade_single_to_all' ||
      o.product_code === 'upgrade_two_to_all'
  );
  if (hasAll) {
    return {
      canUpgradeFromSingle: false,
      canUpgradeFromTwo: false,
      recentSingleOrderId: null,
      recentTwoOrderId: null,
    };
  }

  const twoOrder = list.find((o) => o.product_code === 'two_courses');
  const singleOrders = list.filter(
    (o) => o.product_code === 'single_course' || o.product_code === 'single_course_with_projects'
  );

  return {
    canUpgradeFromTwo: Boolean(twoOrder) || singleOrders.length >= 2,
    canUpgradeFromSingle: singleOrders.length >= 1 && !twoOrder,
    recentTwoOrderId: twoOrder?.id || (singleOrders.length >= 2 ? singleOrders[0].id : null),
    recentSingleOrderId: singleOrders[0]?.id || null,
  };
}

export async function resolveCheckoutQuote(
  env: Env,
  user: any,
  input: {
    productCode?: string;
    itemType?: string;
    itemId?: string;
    selectedCourses?: string[];
  },
  activeEntitlements: {
    hasAllAccess: boolean;
    hasAllProjects: boolean;
    ownedCourses: string[];
    ownedProjects: string[];
    hasUnusedRetake: boolean;
  }
): Promise<{ ok: true; quote: ResolvedCheckoutQuote } | { ok: false; error: string; status?: number }> {
  // Normalize productCode cleanly from explicit productCode OR legacy itemType/itemId
  let code = String(input.productCode || '').trim().toLowerCase() as CheckoutProductCode;
  if (!code) {
    const t = String(input.itemType || '').trim().toLowerCase();
    const id = String(input.itemId || '').trim();
    if (t === 'course') code = 'single_course';
    else if (t === 'project' && id === 'all') code = 'projects_bundle';
    else if (t === 'bundle') code = 'projects_bundle';
    else if (t === 'project') code = 'single_project';
    else if (t === 'retake') code = 'exam_retake';
    else if (t === 'all_access' || t === 'all_access_founder') code = 'all_access';
    else if (t === 'two_courses') code = 'two_courses';
    else if (t === 'course_with_projects') code = 'single_course_with_projects';
  }

  if (activeEntitlements.hasAllAccess && code !== 'exam_retake') {
    return {
      ok: false,
      status: 400,
      error: 'You already own All-Access with full courses and all guided projects unlocked.',
    };
  }

  // 1. Single Course (₹199 incl. that course's projects + 1 exam attempt)
  if (code === 'single_course') {
    const trackId = String(input.selectedCourses?.[0] || input.itemId || '').trim();
    const track = findTrack(trackId);
    if (!track) return { ok: false, status: 400, error: 'Selected course track not found.' };
    if (activeEntitlements.ownedCourses.includes(track.id)) {
      return { ok: false, status: 400, error: `You already own "${track.title}".` };
    }
    const price = PRICING_CATALOG.singleCourseInr;
    return {
      ok: true,
      quote: {
        productCode: 'single_course',
        storedProductCode: 'single_course',
        itemType: 'course',
        itemId: track.id,
        selectedCourses: [track.id],
        itemTitle: `${track.title} — Single Course Pass (incl. Course Projects + 1 Exam Attempt)`,
        amountInr: price,
        amountPaise: price * 100,
        isFounder: false,
        includesProjects: true,
        includesAllProjects: false,
        includesExamAttempt: true,
      },
    };
  }

  // 2. Single Course + All Projects Add-on (+₹149 => ₹348 total)
  if (code === 'single_course_with_projects') {
    const trackId = String(input.selectedCourses?.[0] || input.itemId || '').trim();
    const track = findTrack(trackId);
    if (!track) return { ok: false, status: 400, error: 'Selected course track not found.' };
    if (activeEntitlements.ownedCourses.includes(track.id)) {
      return { ok: false, status: 400, error: `You already own "${track.title}".` };
    }
    if (activeEntitlements.hasAllProjects) {
      return {
        ok: false,
        status: 400,
        error: 'You already own All Projects. Select the ₹199 Single Course option instead.',
      };
    }
    const price = PRICING_CATALOG.singleCourseWithProjectsTotalInr;
    return {
      ok: true,
      quote: {
        productCode: 'single_course_with_projects',
        storedProductCode: 'single_course_with_projects',
        itemType: 'course_with_projects',
        itemId: track.id,
        selectedCourses: [track.id],
        itemTitle: `${track.title} + All 39 Projects Bundle (+₹149 Add-on)`,
        amountInr: price,
        amountPaise: price * 100,
        isFounder: false,
        includesProjects: true,
        includesAllProjects: true,
        includesExamAttempt: true,
      },
    };
  }

  // 3. Any 2 Courses (₹349)
  if (code === 'two_courses') {
    const rawList = Array.isArray(input.selectedCourses)
      ? input.selectedCourses
      : String(input.itemId || '').split(',').map((s) => s.trim()).filter(Boolean);
    const resolvedTracks = rawList.map(findTrack).filter(Boolean) as typeof ALL_TRACKS;
    const uniqueIds = Array.from(new Set(resolvedTracks.map((t) => t.id)));
    if (uniqueIds.length !== 2) {
      return { ok: false, status: 400, error: 'Please select exactly 2 distinct courses for the Any 2 Courses bundle.' };
    }
    const alreadyOwned = uniqueIds.filter((id) => activeEntitlements.ownedCourses.includes(id));
    if (alreadyOwned.length > 0) {
      return {
        ok: false,
        status: 400,
        error: `You already own ${alreadyOwned.join(', ')}. Choose unowned courses or upgrade to All-Access.`,
      };
    }
    const titles = resolvedTracks.slice(0, 2).map((t) => t.title.split(':')[0]);
    const price = PRICING_CATALOG.twoCoursesInr;
    return {
      ok: true,
      quote: {
        productCode: 'two_courses',
        storedProductCode: 'two_courses',
        itemType: 'two_courses',
        itemId: uniqueIds.join(','),
        selectedCourses: uniqueIds,
        itemTitle: `Any 2 Courses Pass (${titles.join(' + ')}) — incl. Course Projects + Exams`,
        amountInr: price,
        amountPaise: price * 100,
        isFounder: false,
        includesProjects: true,
        includesAllProjects: false,
        includesExamAttempt: true,
      },
    };
  }

  // 4. All-Access (Founder ₹499 for first 100 non-refunded buyers, else ₹999)
  if (code === 'all_access') {
    const founder = await getFounderStatsFromDb(env);
    const isFounder = founder.founderActive;
    const price = isFounder ? PRICING_CATALOG.allAccessFounderInr : PRICING_CATALOG.allAccessRegularInr;
    return {
      ok: true,
      quote: {
        productCode: 'all_access',
        storedProductCode: isFounder ? 'all_access_founder' : 'all_access',
        itemType: isFounder ? 'all_access_founder' : 'all_access',
        itemId: 'all',
        selectedCourses: ['all'],
        itemTitle: isFounder
          ? 'All-Access Founder Pass (All Courses + All Projects)'
          : 'All-Access Lifetime Pass (All Courses + All Projects)',
        amountInr: price,
        amountPaise: price * 100,
        isFounder,
        includesProjects: true,
        includesAllProjects: true,
        includesExamAttempt: true,
      },
    };
  }

  // 5. Projects Bundle (₹249)
  if (code === 'projects_bundle') {
    if (activeEntitlements.hasAllProjects) {
      return { ok: false, status: 400, error: 'You already own the All Projects Bundle.' };
    }
    const price = PRICING_CATALOG.projectsBundleInr;
    return {
      ok: true,
      quote: {
        productCode: 'projects_bundle',
        storedProductCode: 'projects_bundle',
        itemType: 'bundle',
        itemId: 'all',
        selectedCourses: [],
        itemTitle: `All Guided Projects Bundle (${ALL_PROJECTS.length} Projects)`,
        amountInr: price,
        amountPaise: price * 100,
        isFounder: false,
        includesProjects: true,
        includesAllProjects: true,
        includesExamAttempt: false,
      },
    };
  }

  // 6. Single Project (₹49 / ₹99 / ₹149)
  if (code === 'single_project') {
    const project = findProject(String(input.itemId || ''));
    if (!project) return { ok: false, status: 400, error: 'Selected guided project not found.' };
    if (
      activeEntitlements.hasAllProjects ||
      activeEntitlements.ownedProjects.includes(project.id) ||
      doesTrackUnlockProject(activeEntitlements.ownedCourses, project)
    ) {
      return { ok: false, status: 400, error: `You already have access to "${project.title}".` };
    }
    const price = normalizeProjectPrice(project);
    return {
      ok: true,
      quote: {
        productCode: 'single_project',
        storedProductCode: price === 49 ? 'single_project_t1' : price === 99 ? 'single_project_t2' : 'single_project_t3',
        itemType: 'project',
        itemId: project.id,
        selectedCourses: [],
        itemTitle: `Guided Project Pass: ${project.title}`,
        amountInr: price,
        amountPaise: price * 100,
        isFounder: false,
        includesProjects: true,
        includesAllProjects: false,
        includesExamAttempt: false,
      },
    };
  }

  // 7. Exam Retake (₹49)
  if (code === 'exam_retake') {
    if (activeEntitlements.hasUnusedRetake) {
      return { ok: false, status: 400, error: 'You already have an active unused Certification Exam Retake pass.' };
    }
    const price = PRICING_CATALOG.examRetakeInr;
    return {
      ok: true,
      quote: {
        productCode: 'exam_retake',
        storedProductCode: 'exam_retake',
        itemType: 'retake',
        itemId: 'retake',
        selectedCourses: [],
        itemTitle: 'Certification Exam Retake Pass (₹49)',
        amountInr: price,
        amountPaise: price * 100,
        isFounder: false,
        includesProjects: false,
        includesAllProjects: false,
        includesExamAttempt: true,
      },
    };
  }

  // 8. Upgrades within 30 days (+₹300 Single->All-Access, +₹150 2-Course->All-Access)
  if (code === 'upgrade_single_to_all' || code === 'upgrade_two_to_all') {
    const eligibility = await getUserUpgradeEligibility(env, String(user.id));
    if (code === 'upgrade_single_to_all') {
      if (!eligibility.canUpgradeFromSingle) {
        return {
          ok: false,
          status: 400,
          error: 'Upgrade not eligible: Requires an active Single Course purchase within the last 30 days.',
        };
      }
      const founder = await getFounderStatsFromDb(env);
      const price = PRICING_CATALOG.upgradeSingleToAllInr;
      return {
        ok: true,
        quote: {
          productCode: 'upgrade_single_to_all',
          storedProductCode: 'upgrade_single_to_all',
          itemType: 'upgrade',
          itemId: 'all',
          selectedCourses: ['all'],
          itemTitle: '30-Day Upgrade: Single Course to All-Access',
          amountInr: price,
          amountPaise: price * 100,
          isFounder: founder.founderActive,
          includesProjects: true,
          includesAllProjects: true,
          includesExamAttempt: true,
        },
      };
    } else {
      if (!eligibility.canUpgradeFromTwo) {
        return {
          ok: false,
          status: 400,
          error: 'Upgrade not eligible: Requires an active 2-Course Bundle (or 2+ single courses) purchased within the last 30 days.',
        };
      }
      const founder = await getFounderStatsFromDb(env);
      const price = PRICING_CATALOG.upgradeTwoToAllInr;
      return {
        ok: true,
        quote: {
          productCode: 'upgrade_two_to_all',
          storedProductCode: 'upgrade_two_to_all',
          itemType: 'upgrade',
          itemId: 'all',
          selectedCourses: ['all'],
          itemTitle: '30-Day Upgrade: 2-Course Bundle to All-Access',
          amountInr: price,
          amountPaise: price * 100,
          isFounder: founder.founderActive,
          includesProjects: true,
          includesAllProjects: true,
          includesExamAttempt: true,
        },
      };
    }
  }

  return { ok: false, status: 400, error: 'Unsupported productCode for checkout.' };
}

export const PRICING_CATALOG = {
  freePreviewTopics: 3,
  singleCourseInr: 199,
  singleCourseWithProjectsAddonInr: 149,
  singleCourseWithProjectsTotalInr: 348,
  twoCoursesInr: 349,
  allAccessFounderInr: 499,
  allAccessRegularInr: 999,
  founderCap: 100,
  projectsBundleInr: 249,
  singleProjectTiersInr: [49, 99, 149] as const,
  examRetakeInr: 49,
  upgradeSingleToAllInr: 300,
  upgradeTwoToAllInr: 150,
  upgradeWindowDays: 30,
  refundWindowDays: 7,
  refundMaxCompletionPercent: 20,
} as const;

export type CheckoutProductCode =
  | 'single_course'
  | 'single_course_with_projects'
  | 'two_courses'
  | 'all_access'
  | 'projects_bundle'
  | 'single_project'
  | 'exam_retake'
  | 'upgrade_single_to_all'
  | 'upgrade_two_to_all';

/**
 * Determines whether owning a course track unlocks a given guided project.
 */
export function doesTrackUnlockProject(
  trackIdOrList: string | string[],
  project: { id: string; language: string }
): boolean {
  const tracks = Array.isArray(trackIdOrList) ? trackIdOrList : [trackIdOrList];
  const normalized = tracks.map((t) => String(t || '').toLowerCase().trim()).filter(Boolean);
  if (normalized.includes('all') || normalized.includes('*')) return true;

  for (const tid of normalized) {
    if (tid === 'python-network') {
      if (project.id.startsWith('project-pyshark-')) return true;
      continue;
    }
    if (tid === 'python-ds') {
      if (
        project.id.startsWith('project-python-') ||
        project.language === 'r'
      ) {
        return true;
      }
      continue;
    }
    if (tid === 'python') {
      if (project.language === 'python' && !project.id.startsWith('project-pyshark-')) {
        return true;
      }
      continue;
    }
    if (tid === project.language.toLowerCase()) {
      return true;
    }
  }
  return false;
}

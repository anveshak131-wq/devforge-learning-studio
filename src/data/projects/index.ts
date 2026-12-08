import { GuidedProject } from '../../types';
import { PUBLIC_PROJECTS } from './publicProjects';

export const ALL_PROJECTS: GuidedProject[] = PUBLIC_PROJECTS;

export function getProjectBySlug(slug: string): GuidedProject | undefined {
  return ALL_PROJECTS.find(p => p.slug === slug || p.id === slug);
}

export function getProjectsByLanguage(language: string): GuidedProject[] {
  return ALL_PROJECTS.filter(p => p.language === language);
}

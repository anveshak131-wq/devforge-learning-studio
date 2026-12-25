import { Track, GuidedProject } from '../types';

const rawEnvSiteUrl = (import.meta.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');

/**
 * Central site configuration.
 * Override VITE_SITE_URL at build time for custom domains (e.g. https://devforge.academy).
 * Never hardcode pages.dev URLs in canonical, Open Graph, or sitemap output.
 */
export const SITE_CONFIG = {
  name: 'DevForge Learning Studio',
  shortName: 'DevForge',
  defaultDomain: 'https://devforge.academy',
  contactEmail: 'support.privatetoolbox@gmail.com',
  ga4MeasurementId: (import.meta.env.VITE_GA4_MEASUREMENT_ID || '').trim(),
  googleSiteVerification: (import.meta.env.VITE_GOOGLE_SITE_VERIFICATION || '').trim(),
} as const;

/**
 * Returns the canonical base URL for SEO tags, verification links, and exports.
 */
export function getSiteUrl(): string {
  if (rawEnvSiteUrl) return rawEnvSiteUrl;
  if (typeof window !== 'undefined' && window.location?.origin) {
    const origin = window.location.origin.replace(/\/+$/, '');
    if (!origin.includes('.pages.dev')) {
      return origin;
    }
  }
  return SITE_CONFIG.defaultDomain;
}

export function getDisplayHost(): string {
  return getSiteUrl().replace(/^https?:\/\//, '');
}

export interface RouteSeoData {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | null;
}

export function buildRouteSeo(params: {
  view: string;
  track?: Track | null;
  project?: GuidedProject | null;
  lessonTitle?: string;
  trackCount?: number;
  totalLessonCount?: number;
  projectCount?: number;
}): RouteSeoData {
  const {
    view,
    track,
    project,
    lessonTitle,
    trackCount = 20,
    totalLessonCount = 3043,
    projectCount = 39,
  } = params;
  const siteUrl = getSiteUrl();

  switch (view) {
    case 'tracks':
      return {
        title: `Interactive Coding Courses (${trackCount} Tracks) | DevForge`,
        description: `Browse ${trackCount} structured programming tracks and ${totalLessonCount.toLocaleString()} interactive lessons in Python, JavaScript, TypeScript, SQL, React, Go, Rust, and more.`,
        canonicalPath: '/courses',
      };
    case 'course-detail':
      if (track) {
        return {
          title: `${track.title} | DevForge`,
          description: track.description || track.tagline,
          canonicalPath: `/courses/${track.slug || track.id}`,
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'Course',
            name: track.title,
            description: track.description || track.tagline,
            provider: {
              '@type': 'Organization',
              name: SITE_CONFIG.name,
              url: siteUrl,
            },
            educationalLevel: 'Beginner to Advanced',
            numberOfCredits: track.lessons.length,
            url: `${siteUrl}/courses/${track.slug || track.id}`,
          },
        };
      }
      return {
        title: `Course Syllabus | DevForge`,
        description: `Explore structured lessons, worked examples, and interactive coding exercises on DevForge.`,
        canonicalPath: '/courses',
      };
    case 'lesson':
      return {
        title: lessonTitle && track
          ? `${lessonTitle} — ${track.title.split(':')[0]} | DevForge`
          : lessonTitle
          ? `${lessonTitle} | DevForge`
          : 'Interactive Coding Lesson | DevForge',
        description: track
          ? `Practice ${lessonTitle || 'coding exercises'} in the ${track.title} interactive sandbox on DevForge.`
          : 'Run code in the browser with step-by-step hints and automated test checks.',
        canonicalPath: track ? `/courses/${track.slug || track.id}` : '/courses',
      };
    case 'projects':
      return {
        title: `Guided Coding Projects (${projectCount} Builds) | DevForge`,
        description: `Build ${projectCount} real-world coding projects with browser sandboxes, sequential milestones, and portfolio GitHub export.`,
        canonicalPath: '/projects',
      };
    case 'project-milestone':
      return {
        title: project ? `${project.title} — Guided Project | DevForge` : 'Guided Project | DevForge',
        description: project?.description || 'Complete multi-step coding milestones inside DevForge.',
        canonicalPath: project ? `/projects/${project.id}` : '/projects',
      };
    case 'daily':
      return {
        title: 'Daily Coding Sprint — Practice Challenges | DevForge',
        description: 'Solve daily coding challenges in Python, JavaScript, TypeScript, and SQL to sharpen problem solving and build consistency.',
        canonicalPath: '/daily',
      };
    case 'playground':
      return {
        title: 'Free Code Playground & Shareable Sandbox | DevForge',
        description: 'Write, run, download, and share multi-language code directly in your browser with zero setup.',
        canonicalPath: '/playground',
      };
    case 'leaderboard':
      return {
        title: 'Developer Rankings & League Tiers | DevForge',
        description: 'Track earned XP, completed lessons, and league standing across DevForge coding tracks.',
        canonicalPath: '/leaderboard',
      };
    case 'vault':
      return {
        title: 'Course Completion Certificates | DevForge',
        description: 'View earned DevForge course completion certificates, preview the certificate layout, and verify credential IDs.',
        canonicalPath: '/vault',
      };
    case 'purchases':
      return {
        title: 'My Purchases, Receipts & Refunds | DevForge',
        description: 'View your DevForge payment receipts, active entitlements, 30-day upgrade options, and 7-day refund requests.',
        canonicalPath: '/purchases',
        noIndex: true,
      };
    case 'verify':
      return {
        title: 'Verify DevForge Certificate | DevForge',
        description: 'Check the authenticity and recorded completion details of a DevForge certificate ID.',
        canonicalPath: '/verify',
        noIndex: true,
      };
    case 'bughunter':
      return {
        title: 'Bug Hunter — Debugging Drills | DevForge',
        description: 'Find and fix realistic bugs in interactive debugging challenges to earn XP.',
        canonicalPath: '/bughunter',
      };
    case 'system-design':
      return {
        title: 'System Design Architecture Studio | DevForge',
        description: 'Simulate load balancers, caches, replicas, and rough monthly cost estimates under latency and throughput targets.',
        canonicalPath: '/system-design',
      };
    case 'study':
      return {
        title: 'Study Center — Syntax Cheat Sheets & Flashcards | DevForge',
        description: 'Review concise programming cheat sheets and active-recall flashcards across languages.',
        canonicalPath: '/study',
      };
    case 'roadmap':
      return {
        title: `Learning Roadmap (${trackCount} Tracks) | DevForge`,
        description: `Explore the 5-tier DevForge curriculum roadmap spanning ${trackCount} tracks from Foundations to Masterclass.`,
        canonicalPath: '/roadmap',
      };
    case 'about':
      return {
        title: 'About DevForge Learning Studio | DevForge',
        description: 'Learn who builds DevForge, how our browser-based coding workspace operates, and how to contact us.',
        canonicalPath: '/about',
      };
    case 'contact':
      return {
        title: 'Contact Support | DevForge',
        description: `Reach DevForge Learning Studio support at ${SITE_CONFIG.contactEmail} for account, technical, or billing questions.`,
        canonicalPath: '/contact',
      };
    case 'terms':
      return {
        title: 'Terms and Conditions | DevForge',
        description: 'Terms and Conditions governing access to DevForge Learning Studio.',
        canonicalPath: '/terms',
      };
    case 'privacy':
      return {
        title: 'Privacy Policy | DevForge',
        description: 'Privacy Policy explaining how DevForge Learning Studio collects, uses, and protects your data.',
        canonicalPath: '/privacy',
      };
    case 'refund':
      return {
        title: 'Cancellation & Refund Policy | DevForge',
        description: 'Cancellation and Refund Policy for purchases on DevForge Learning Studio.',
        canonicalPath: '/refund',
      };
    case 'not_found':
    case 'decoy_404':
      return {
        title: 'Page Not Found (404) | DevForge',
        description: 'The requested page could not be found on DevForge Learning Studio.',
        canonicalPath: '/',
        noIndex: true,
      };
    case 'admin':
      return {
        title: 'Admin Console | DevForge',
        description: 'Restricted administration interface.',
        canonicalPath: '/admin',
        noIndex: true,
      };
    case 'receipt':
      return {
        title: 'Payment Receipt | DevForge',
        description: 'Transaction receipt record.',
        canonicalPath: '/receipt',
        noIndex: true,
      };
    case 'dashboard':
    default:
      return {
        title: 'DevForge Learning Studio — Interactive Coding Tracks & Browser Sandbox',
        description: `Learn programming by writing and running code in the browser across ${trackCount} tracks (${totalLessonCount.toLocaleString()} lessons) and ${projectCount} guided projects. Start free.`,
        canonicalPath: '/',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_CONFIG.name,
          url: siteUrl,
          description: `Interactive learn-to-code platform with ${trackCount} structured tracks, browser sandboxes, Daily Sprint, and guided projects.`,
        },
      };
  }
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLinkTag(rel: string, href: string) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applySeoForRoute(seo: RouteSeoData) {
  if (typeof document === 'undefined') return;
  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}${seo.canonicalPath === '/' ? '/' : seo.canonicalPath}`;

  document.title = seo.title;
  upsertMetaTag('name', 'description', seo.description);
  upsertMetaTag('name', 'robots', seo.noIndex ? 'noindex, nofollow' : 'index, follow');

  upsertLinkTag('canonical', canonicalUrl);

  upsertMetaTag('property', 'og:type', seo.ogType || 'website');
  upsertMetaTag('property', 'og:site_name', SITE_CONFIG.name);
  upsertMetaTag('property', 'og:title', seo.title);
  upsertMetaTag('property', 'og:description', seo.description);
  upsertMetaTag('property', 'og:url', canonicalUrl);

  upsertMetaTag('name', 'twitter:card', 'summary');
  upsertMetaTag('name', 'twitter:title', seo.title);
  upsertMetaTag('name', 'twitter:description', seo.description);

  const scriptId = 'devforge-route-jsonld';
  const existingJsonLd = document.getElementById(scriptId);
  if (seo.jsonLd) {
    const script = existingJsonLd || document.createElement('script');
    script.id = scriptId;
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(seo.jsonLd);
    if (!existingJsonLd) {
      document.head.appendChild(script);
    }
  } else if (existingJsonLd) {
    existingJsonLd.remove();
  }
}

let analyticsInitialized = false;

export function initAnalyticsAndVerification() {
  if (typeof document === 'undefined' || analyticsInitialized) return;
  analyticsInitialized = true;

  if (SITE_CONFIG.googleSiteVerification) {
    upsertMetaTag('name', 'google-site-verification', SITE_CONFIG.googleSiteVerification);
  }

  const gaId = SITE_CONFIG.ga4MeasurementId;
  if (gaId && /^G-[A-Z0-9]+$/i.test(gaId)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);

    const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag(...args: unknown[]) {
      w.dataLayer!.push(args);
    };
    w.gtag('js', new Date());
    w.gtag('config', gaId);
  }
}

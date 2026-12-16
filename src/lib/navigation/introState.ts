'use client';

let introSeenInMemory = false;
let storefrontVisitedInMemory = false;

const INTRO_STORAGE_KEY = 'dh-intro-seen';

function getNavigationType(): string | undefined {
  if (typeof window === 'undefined' || !window.performance) return undefined;
  const entries = window.performance.getEntriesByType('navigation');
  const nav = entries[0] as PerformanceNavigationTiming | undefined;
  return nav?.type;
}

export function markStorefrontVisited(): void {
  storefrontVisitedInMemory = true;
}

export function canGoBackToStorefront(): boolean {
  return storefrontVisitedInMemory && typeof window !== 'undefined' && window.history.length > 1;
}

export function markIntroSeen(): void {
  introSeenInMemory = true;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function shouldSkipIntro(): boolean {
  if (typeof window === 'undefined') return false;
  if (introSeenInMemory) return true;

  if (getNavigationType() === 'reload') {
    try {
      window.sessionStorage.removeItem(INTRO_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    return false;
  }

  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

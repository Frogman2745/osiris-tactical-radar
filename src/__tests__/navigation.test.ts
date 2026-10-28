import { describe, it, expect } from 'vitest';
import { PAGES } from '../components/PageNavigationFooter';
import { NavigationTab } from '../types';

describe('Application Page Navigation & Routing Matrix', () => {
  const expectedTabs: NavigationTab[] = [
    'pipelines',
    'predictive-bi',
    'analytics-studio',
    'reporting',
    'career-hub'
  ];

  it('contains all 5 mandatory application view sections in sequence', () => {
    expect(PAGES).toHaveLength(5);
    expect(PAGES.map((p) => p.id)).toEqual(expectedTabs);
  });

  it('correctly maps 1-indexed step numbers from 1 to 5', () => {
    PAGES.forEach((page, idx) => {
      expect(page.step).toBe(idx + 1);
    });
  });

  it('verifies boundary navigation logic for Page 1 (Pipelines)', () => {
    const currentIndex = PAGES.findIndex((p) => p.id === 'pipelines');
    const prevPage = currentIndex > 0 ? PAGES[currentIndex - 1] : null;
    const nextPage = currentIndex < PAGES.length - 1 ? PAGES[currentIndex + 1] : null;

    expect(prevPage).toBeNull();
    expect(nextPage).not.toBeNull();
    expect(nextPage?.id).toBe('predictive-bi');
    expect(nextPage?.step).toBe(2);
  });

  it('verifies intermediate navigation logic for Page 2 (Predictive BI)', () => {
    const currentIndex = PAGES.findIndex((p) => p.id === 'predictive-bi');
    const prevPage = currentIndex > 0 ? PAGES[currentIndex - 1] : null;
    const nextPage = currentIndex < PAGES.length - 1 ? PAGES[currentIndex + 1] : null;

    expect(prevPage?.id).toBe('pipelines');
    expect(nextPage?.id).toBe('analytics-studio');
    expect(nextPage?.step).toBe(3);
  });

  it('verifies intermediate navigation logic for Page 3 (Analytics Studio)', () => {
    const currentIndex = PAGES.findIndex((p) => p.id === 'analytics-studio');
    const prevPage = currentIndex > 0 ? PAGES[currentIndex - 1] : null;
    const nextPage = currentIndex < PAGES.length - 1 ? PAGES[currentIndex + 1] : null;

    expect(prevPage?.id).toBe('predictive-bi');
    expect(nextPage?.id).toBe('reporting');
    expect(nextPage?.step).toBe(4);
  });

  it('verifies intermediate navigation logic for Page 4 (Collaborative Briefings)', () => {
    const currentIndex = PAGES.findIndex((p) => p.id === 'reporting');
    const prevPage = currentIndex > 0 ? PAGES[currentIndex - 1] : null;
    const nextPage = currentIndex < PAGES.length - 1 ? PAGES[currentIndex + 1] : null;

    expect(prevPage?.id).toBe('analytics-studio');
    expect(nextPage?.id).toBe('career-hub');
    expect(nextPage?.step).toBe(5);
  });

  it('verifies boundary navigation logic for Page 5 (Career Hub)', () => {
    const currentIndex = PAGES.findIndex((p) => p.id === 'career-hub');
    const prevPage = currentIndex > 0 ? PAGES[currentIndex - 1] : null;
    const nextPage = currentIndex < PAGES.length - 1 ? PAGES[currentIndex + 1] : null;

    expect(prevPage?.id).toBe('reporting');
    expect(nextPage).toBeNull();
  });

  it('properly sanitizes and resolves URL hash routes', () => {
    const normalizeHash = (hash: string): NavigationTab | null => {
      const sanitized = hash.replace(/^#\/?/, '').trim();
      return expectedTabs.includes(sanitized as NavigationTab) ? (sanitized as NavigationTab) : null;
    };

    expect(normalizeHash('#pipelines')).toBe('pipelines');
    expect(normalizeHash('#/predictive-bi')).toBe('predictive-bi');
    expect(normalizeHash('#analytics-studio')).toBe('analytics-studio');
    expect(normalizeHash('#/reporting')).toBe('reporting');
    expect(normalizeHash('#career-hub')).toBe('career-hub');
    expect(normalizeHash('#unknown-tab')).toBeNull();
    expect(normalizeHash('')).toBeNull();
  });
});

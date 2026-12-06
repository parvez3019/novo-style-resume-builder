import type { ResumeTheme } from '../types/resume';

const CSS_PX_PER_MM = 96 / 25.4;

/** Height of one A4 page (297mm) in CSS pixels. */
export const A4_HEIGHT_PX = 297 * CSS_PX_PER_MM;

/**
 * A resume that fits on one page still measures exactly 297mm because of the
 * template's min-height, and browsers round that to a whole pixel. Anything
 * within this many pixels of a page boundary is treated as "fits".
 */
const TOLERANCE_PX = 2;

export interface PageOverflow {
  /** How many A4 pages the content needs (at least 1). */
  pages: number;
  /** True when the content runs past the first page. */
  overflows: boolean;
}

export function getPageOverflow(contentHeightPx: number): PageOverflow {
  if (!Number.isFinite(contentHeightPx) || contentHeightPx <= 0) {
    return { pages: 1, overflows: false };
  }
  const pages = Math.max(1, Math.ceil((contentHeightPx - TOLERANCE_PX) / A4_HEIGHT_PX));
  return { pages, overflows: pages > 1 };
}

/** Theme presets that would make the resume shorter than it is now. */
export function getFitSuggestions(theme: ResumeTheme): string[] {
  const suggestions: string[] = [];
  if (theme.fontSize !== 'small') suggestions.push('Small font size');
  if (theme.lineSpacing !== 'compact') suggestions.push('Compact line spacing');
  if (theme.sectionSpacing !== 'compact') suggestions.push('Compact section spacing');
  return suggestions;
}

export function describeOverflow(pages: number, suggestions: string[]): string {
  const base = `Your resume is ${pages} pages long. Most recruiters prefer one page.`;
  if (suggestions.length === 0) {
    return `${base} Try trimming older roles or shortening bullet points.`;
  }
  return `${base} Try ${suggestions.join(', ')}.`;
}

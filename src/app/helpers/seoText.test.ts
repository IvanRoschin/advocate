import { describe, expect, it } from 'vitest';

import {
  buildDescription,
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  fitTitle,
  TITLE_MAX,
} from './seoText';

describe('fitTitle', () => {
  it('adds the brand when it fits', () => {
    expect(fitTitle('Як повернути борг за розпискою')).toBe(
      'Як повернути борг за розпискою | Іван Рощин'
    );
  });

  it('drops the brand for long titles', () => {
    const t =
      'Коли потрібна юридична консультація адвоката: 7 ситуацій, коли не варто діяти самостійно';
    expect(fitTitle(t)).toBe(t);
  });

  it('keeps titles that already mention the brand', () => {
    expect(fitTitle('Адвокат Іван Рощин')).toBe('Адвокат Іван Рощин');
  });

  it('never exceeds the limit because of the suffix', () => {
    const t = 'x'.repeat(TITLE_MAX - 5);
    expect(fitTitle(t)).toBe(t);
  });
});

describe('buildDescription', () => {
  it('extends a short subtitle with the summary', () => {
    const d = buildDescription(
      'Покрокова інструкція: від претензії до виконання судового рішення',
      'Розповідаємо, як стягнути борг за розпискою через суд, які докази потрібні та скільки це триває.'
    )!;
    expect(d.length).toBeGreaterThanOrEqual(DESCRIPTION_MIN);
    expect(d.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect(d.startsWith('Покрокова інструкція')).toBe(true);
  });

  it('adds the brand tail when sources are too short', () => {
    const d = buildDescription('Короткий опис')!;
    expect(d).toContain('Іван Рощин');
    expect(d.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
  });

  it('truncates long text on a word boundary', () => {
    const d = buildDescription('слово '.repeat(60))!;
    expect(d.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect(d.endsWith('…')).toBe(true);
  });

  it('returns undefined when there is nothing', () => {
    expect(buildDescription(undefined, '  ')).toBeUndefined();
  });

  it('skips duplicated parts', () => {
    const d = buildDescription('Однаковий текст', 'Однаковий текст')!;
    expect(d.match(/Однаковий текст/g)).toHaveLength(1);
  });
});

import { describe, expect, it } from 'vitest';

import { formatDate } from './formatDate';

describe('helpers/formatDate', () => {
  // 22:30 UTC — у Києві вже наступний день
  const lateEvening = '2026-12-25T22:30:00.000Z';

  it('показує київську дату незалежно від поясу середовища', () => {
    expect(formatDate(lateEvening, { withTime: false })).toBe('26.12.2026');
  });

  it('за замовчуванням додає київський час', () => {
    expect(formatDate(lateEvening)).toContain('00:30');
  });
});

import { describe, expect, it } from 'vitest';

import { formatPhone, normalizePhone } from './formatPhone';

describe('formatPhone', () => {
  it('formats a tel: link without doubling the country code', () => {
    expect(formatPhone('tel:+380951983729')).toBe('+380 95 198 37 29');
  });

  it('formats a raw number', () => {
    expect(formatPhone('380961983729')).toBe('+380 96 198 37 29');
  });

  it('returns unknown formats unchanged', () => {
    expect(formatPhone('tel:+48123456789')).toBe('+48123456789');
  });
});

describe('normalizePhone', () => {
  it('fixes the extra zero after the +380 prefix', () => {
    expect(normalizePhone('+3800951983729')).toBe('+380951983729');
  });
  it('accepts local and full formats', () => {
    expect(normalizePhone('0951983729')).toBe('+380951983729');
    expect(normalizePhone('380951983729')).toBe('+380951983729');
    expect(normalizePhone('+38 (095) 198-37-29')).toBe('+380951983729');
  });
  it('keeps foreign numbers as is', () => {
    expect(normalizePhone('+48123456789')).toBe('+48123456789');
  });
});

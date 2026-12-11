/**
 * Довжини, які Google показує в сніпеті без обрізання (приблизно, у символах).
 */
export const TITLE_MAX = 60;
export const DESCRIPTION_MIN = 110;
export const DESCRIPTION_MAX = 160;

const BRAND_SUFFIX = ' | Іван Рощин';
const DESCRIPTION_TAIL = 'Адвокат Іван Рощин, Київ — консультація онлайн.';

const clean = (s?: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();

/** Обрізає по межі слова й додає «…», якщо текст довший за max. */
export const truncate = (text: string, max: number): string => {
  const t = clean(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:—-]+$/, '')}…`;
};

/**
 * Title сторінки: бренд додаємо лише якщо вміщається в TITLE_MAX
 * (інакше Google обрізає саме суть заголовка) і якщо його ще немає.
 */
export const fitTitle = (title: string, suffix = BRAND_SUFFIX): string => {
  const t = clean(title);
  if (/Рощин/i.test(t)) return t;
  return (t + suffix).length <= TITLE_MAX ? t + suffix : t;
};

const endSentence = (s: string) => (/[.!?…]$/.test(s) ? s : `${s}.`);

/**
 * Meta description з кількох джерел (підзаголовок, анотація…):
 * беремо унікальні непорожні частини, доки не наберемо DESCRIPTION_MIN,
 * і за потреби додаємо брендовий хвіст. Результат ≤ DESCRIPTION_MAX.
 */
export const buildDescription = (
  ...parts: Array<string | null | undefined>
): string | undefined => {
  const unique: string[] = [];
  for (const p of parts.map(clean)) {
    if (!p) continue;
    if (unique.some(u => u.includes(p) || p.includes(u))) {
      // залишаємо довший варіант
      const idx = unique.findIndex(u => p.includes(u));
      if (idx >= 0) unique[idx] = p;
      continue;
    }
    unique.push(p);
  }
  if (!unique.length) return undefined;

  let text = '';
  for (const part of unique) {
    text = text ? `${endSentence(text)} ${part}` : part;
    if (text.length >= DESCRIPTION_MIN) break;
  }
  if (text.length < DESCRIPTION_MIN) {
    text = `${endSentence(text)} ${DESCRIPTION_TAIL}`;
  }
  return truncate(text, DESCRIPTION_MAX);
};

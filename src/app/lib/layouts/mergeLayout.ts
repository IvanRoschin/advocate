import type { PageLayoutNode } from '@/app/types';

type Item = { key: string; display: boolean };

/** Вставляє відсутні елементи з defaults у saved, зберігаючи порядок і видимість saved. */
function mergeList<T extends { key: string }>(
  saved: T[],
  defaults: T[],
  mergeExisting?: (savedItem: T, defaultItem: T) => T
): T[] {
  const result = [...saved];
  defaults.forEach((def, i) => {
    const idx = result.findIndex(n => n.key === def.key);
    if (idx >= 0) {
      if (mergeExisting) result[idx] = mergeExisting(result[idx], def);
      return;
    }
    // після найближчого попереднього (за defaults) елемента, що вже є
    let insertAt = 0;
    for (let j = i - 1; j >= 0; j--) {
      const prevIdx = result.findIndex(n => n.key === defaults[j].key);
      if (prevIdx >= 0) {
        insertAt = prevIdx + 1;
        break;
      }
    }
    result.splice(insertAt, 0, def);
  });
  return result;
}

/**
 * Layout зберігається в БД цілком, тож секції, додані в код пізніше,
 * на сторінках не зʼявлялися (напр. «Повʼязані статті» на послугах).
 * Додаємо відсутні секції з дефолтного layout із їхньою видимістю за
 * замовчуванням; збережені налаштування адміна не змінюються.
 */
export function mergeLayoutWithDefaults(
  saved: PageLayoutNode[],
  defaults: PageLayoutNode[]
): PageLayoutNode[] {
  return mergeList<PageLayoutNode>(saved, defaults, (s, d) =>
    s.type === 'group' && d.type === 'group'
      ? { ...s, items: mergeList<Item>(s.items, d.items) }
      : s
  );
}

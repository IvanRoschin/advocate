import { describe, expect, it } from 'vitest';

import { mergeLayoutWithDefaults } from './mergeLayout';

import type { PageLayoutNode } from '@/app/types';

const defaults: PageLayoutNode[] = [
  { type: 'section', key: 'header', display: true },
  {
    type: 'group',
    key: 'main',
    display: true,
    items: [
      { key: 'faq', display: true },
      { key: 'reviews', display: true },
      { key: 'cta', display: true },
      { key: 'relatedArticles', display: true },
    ],
  },
  { type: 'section', key: 'footer', display: true },
];

describe('mergeLayoutWithDefaults', () => {
  it('adds a section missing inside a saved group', () => {
    const saved: PageLayoutNode[] = [
      { type: 'section', key: 'header', display: true },
      {
        type: 'group',
        key: 'main',
        display: true,
        items: [
          { key: 'faq', display: true },
          { key: 'reviews', display: false },
          { key: 'cta', display: true },
        ],
      },
      { type: 'section', key: 'footer', display: true },
    ];
    const merged = mergeLayoutWithDefaults(saved, defaults);
    const group = merged[1];
    expect(group.type === 'group' && group.items.map(i => i.key)).toEqual([
      'faq',
      'reviews',
      'cta',
      'relatedArticles',
    ]);
    // admin choice preserved
    expect(group.type === 'group' && group.items[1].display).toBe(false);
  });

  it('keeps saved order and adds missing top-level nodes', () => {
    const saved: PageLayoutNode[] = [
      { type: 'section', key: 'footer', display: true },
      { type: 'section', key: 'header', display: false },
    ];
    const merged = mergeLayoutWithDefaults(saved, defaults);
    expect(merged.map(n => n.key)).toEqual(['footer', 'header', 'main']);
    expect(merged[1].display).toBe(false);
  });

  it('returns defaults for an empty saved layout', () => {
    expect(mergeLayoutWithDefaults([], defaults).map(n => n.key)).toEqual([
      'header',
      'main',
      'footer',
    ]);
  });
});

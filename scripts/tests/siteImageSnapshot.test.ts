import { describe, expect, test } from 'bun:test';
import { parseSiteImageSnapshot, readSiteImageSnapshot, saveSiteImageSnapshot, removeSiteImageSnapshot } from '../../src/lib/siteImageSnapshot';

describe('public image first-paint snapshot', () => {
  test('retains the last configured product image instead of substituting a default', () => {
    const images = { 'product.indoorPlayground': 'https://images.example.com/current.jpg' };
    expect(parseSiteImageSnapshot(JSON.stringify(images))).toEqual(images);
  });
  test('invalid or unrelated storage cannot supply image configuration', () => {
    for (const raw of [null, '{}', '[]', '{', '{"email":"person@example.com"}', '{"hero.home":"javascript:alert(1)"}', '{"hero.home":7}']) {
      expect(parseSiteImageSnapshot(raw)).toBeNull();
    }
  });
  test('blocked browser storage is optional and never interrupts loading', () => {
    expect(readSiteImageSnapshot()).toBeNull();
    expect(() => saveSiteImageSnapshot({ 'hero.home': 'photo.jpg' })).not.toThrow();
    expect(() => removeSiteImageSnapshot()).not.toThrow();
  });
});
import { expect, test } from 'bun:test';
import { blockedLinkHosts } from '../../supabase/functions/_shared/link-safety';

test('confirmed malicious inquiry URL is blocked', () => {
  expect(blockedLinkHosts('Plans: https://drshare.online/en/ind/indoorplaygroundsolution')).toEqual(['drshare.online']);
});
test('subdomains, case, trailing DNS dot and defanged indicators are blocked', () => {
  for (const text of ['https://files.DRSHARE.online/a', 'https://drshare.online./a', 'hxxps://drshare[.]online/a', 'drshare.online']) {
    expect(blockedLinkHosts(text)).toEqual(['drshare.online']);
  }
});
test('unrelated domains and ordinary project messages are not blocked', () => {
  for (const text of ['https://dropbox.com/a', 'https://drshare.online.example.com/a', 'https://notdrshare.online/a', 'Please quote a 600 sqm ninja course']) {
    expect(blockedLinkHosts(text)).toEqual([]);
  }
});
test('a lookalike earlier in text cannot hide a later confirmed threat', () => {
  expect(blockedLinkHosts('notdrshare.online then https://drshare.online/a')).toEqual(['drshare.online']);
});
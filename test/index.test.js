'use strict';

const test = require('node:test');
const assert = require('node:assert');
const k = require('../src/index.js');

const noon = new Date(Date.UTC(2026, 11, 13, 12)); // 13 Dec 2026, a Sunday

test('month names by region and by country code', () => {
  assert.strictEqual(k.monthName(12, 'LY'), 'ديسمبر');
  assert.strictEqual(k.monthName(12, 'levant'), 'كانون الأول');
  assert.strictEqual(k.monthName(1, 'DZ'), 'جانفي');
  assert.strictEqual(k.monthName(8, 'MA'), 'غشت');
  assert.strictEqual(k.monthName(5, 'unknown'), 'مايو');
  assert.throws(() => k.monthName(13));
});

test('formatDate with weekday, region and Arabic digits', () => {
  assert.strictEqual(k.formatDate(noon, { region: 'LY', weekday: true, timeZone: 'UTC' }), 'الأحد 13 ديسمبر 2026');
  assert.strictEqual(k.formatDate(noon, { region: 'MA', digits: 'arab', timeZone: 'UTC' }), '١٣ دجنبر ٢٠٢٦');
});

test('time zone decides the day', () => {
  const late = new Date(Date.UTC(2026, 11, 13, 23, 30));
  assert.strictEqual(k.formatDate(late, { timeZone: 'UTC' }), '13 ديسمبر 2026');
  assert.strictEqual(k.formatDate(late, { timeZone: 'Africa/Tripoli' }), '14 ديسمبر 2026');
});

test('toHijri (Umm al-Qura)', () => {
  assert.deepStrictEqual(k.toHijri(new Date(Date.UTC(2026, 1, 18, 12)), { timeZone: 'UTC' }), {
    year: 1447, month: 9, day: 1, monthName: 'رمضان'
  });
  assert.strictEqual(k.formatHijri(noon, { timeZone: 'UTC' }), '4 رجب 1448 هـ');
});

test('formatBoth', () => {
  assert.strictEqual(k.formatBoth(noon, { timeZone: 'UTC' }), '13 ديسمبر 2026 م، 4 رجب 1448 هـ');
});

test('timeAgo uses Arabic dual and plural forms', () => {
  assert.strictEqual(k.timeAgo(Date.UTC(2026, 11, 10, 12), noon), 'قبل 3 أيام');
  assert.strictEqual(k.timeAgo(Date.UTC(2026, 11, 13, 10), noon), 'قبل ساعتين');
  assert.strictEqual(k.timeAgo(Date.UTC(2026, 11, 14, 12), noon), 'غدًا');
});

test('toArabicDigits', () => {
  assert.strictEqual(k.toArabicDigits('2026-12'), '٢٠٢٦-١٢');
});

test('invalid dates throw', () => {
  assert.throws(() => k.formatDate('not a date'));
});

(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ArabicDates = factory();
})(typeof self !== 'undefined' ? self : this, function () {
'use strict';

/**
 * arabic-dates
 * Arabic dates the way each region writes them, plus Hijri dates. No dependencies.
 * التواريخ بالعربي كيف يكتبها كل بلد، والتاريخ الهجري.
 */

const MONTHS = {
  // Libya, Egypt, Sudan and the Gulf
  eg: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  // Syria, Lebanon, Jordan, Palestine and Iraq
  levant: ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'],
  // Algeria and Tunisia
  dz: ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  // Morocco
  ma: ['يناير', 'فبراير', 'مارس', 'أبريل', 'ماي', 'يونيو', 'يوليوز', 'غشت', 'شتنبر', 'أكتوبر', 'نونبر', 'دجنبر']
};

const COUNTRY_REGION = {
  LY: 'eg', EG: 'eg', SD: 'eg', SA: 'eg', AE: 'eg', KW: 'eg', QA: 'eg', BH: 'eg', OM: 'eg', YE: 'eg',
  SY: 'levant', LB: 'levant', JO: 'levant', PS: 'levant', IQ: 'levant',
  DZ: 'dz', TN: 'dz',
  MA: 'ma'
};

const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function region(name) {
  const key = String(name || 'eg');
  if (MONTHS[key.toLowerCase()]) return key.toLowerCase();
  return COUNTRY_REGION[key.toUpperCase()] || 'eg';
}

function toDate(value) {
  const d = value instanceof Date ? value : new Date(value === undefined ? Date.now() : value);
  if (isNaN(d.getTime())) throw new Error('Invalid date: ' + value);
  return d;
}

function toArabicDigits(value) {
  return String(value).replace(/[0-9]/g, (c) => ARABIC_DIGITS[c]);
}

function digits(value, opts) {
  return opts && opts.digits === 'arab' ? toArabicDigits(value) : String(value);
}

// Day, month and weekday in a given time zone (local time when none is given).
function partsOf(date, timeZone, calendar) {
  const fmt = new Intl.DateTimeFormat('en-u-ca-' + (calendar || 'gregory') + '-nu-latn', {
    year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short', timeZone: timeZone
  });
  const out = {};
  fmt.formatToParts(date).forEach((p) => { out[p.type] = p.value; });
  const week = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(out.weekday);
  return { year: parseInt(out.year, 10), month: parseInt(out.month, 10), day: parseInt(out.day, 10), weekday: week };
}

function monthName(month, regionName) {
  const m = Number(month);
  if (!(m >= 1 && m <= 12)) throw new Error('Month must be 1 to 12');
  return MONTHS[region(regionName)][m - 1];
}

function hijriMonthName(month) {
  const m = Number(month);
  if (!(m >= 1 && m <= 12)) throw new Error('Month must be 1 to 12');
  return HIJRI_MONTHS[m - 1];
}

function toHijri(value, opts) {
  const o = opts || {};
  const p = partsOf(toDate(value), o.timeZone, 'islamic-umalqura');
  return { year: p.year, month: p.month, day: p.day, monthName: HIJRI_MONTHS[p.month - 1] };
}

function formatDate(value, opts) {
  const o = opts || {};
  const p = partsOf(toDate(value), o.timeZone);
  let text = digits(p.day, o) + ' ' + MONTHS[region(o.region)][p.month - 1] + ' ' + digits(p.year, o);
  if (o.weekday) text = WEEKDAYS[p.weekday] + ' ' + text;
  return text;
}

function formatHijri(value, opts) {
  const o = opts || {};
  const h = toHijri(value, o);
  return digits(h.day, o) + ' ' + h.monthName + ' ' + digits(h.year, o) + ' هـ';
}

function formatBoth(value, opts) {
  return formatDate(value, opts) + ' م، ' + formatHijri(value, opts);
}

const UNITS = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1]
];

function timeAgo(value, now, opts) {
  const o = opts || {};
  const diff = Math.round((toDate(value).getTime() - toDate(now).getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat('ar', { numeric: 'auto' });
  const abs = Math.abs(diff);
  for (let i = 0; i < UNITS.length; i++) {
    const [unit, secs] = UNITS[i];
    if (abs >= secs || unit === 'second') {
      return digits(rtf.format(Math.trunc(diff / secs), unit).replace(/[٠-٩]/g, (c) => ARABIC_DIGITS.indexOf(c)), o);
    }
  }
}

return {
  MONTHS,
  HIJRI_MONTHS,
  WEEKDAYS,
  region,
  monthName,
  hijriMonthName,
  toArabicDigits,
  toHijri,
  formatDate,
  formatHijri,
  formatBoth,
  timeAgo
};
});

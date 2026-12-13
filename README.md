# arabic-dates

Arabic dates the way each region actually writes them, Hijri dates, and "3 days ago" in Arabic. No dependencies, works in Node and the browser.

**Try it:** https://kodeabdo.github.io/arabic-dates/docs/

## Why

December is `ديسمبر` in Libya, `كانون الأول` in Syria and `دجنبر` in Morocco. Most libraries pick one. This one lets you pick the reader's.

| Region | Countries | December |
| --- | --- | --- |
| `eg` (default) | Libya, Egypt, Sudan, Gulf | ديسمبر |
| `levant` | Syria, Lebanon, Jordan, Palestine, Iraq | كانون الأول |
| `dz` | Algeria, Tunisia | ديسمبر (January is جانفي) |
| `ma` | Morocco | دجنبر |

You can also pass a country code: `{ region: 'LY' }`.

## Use

```js
const d = require('arabic-dates');

d.formatDate(new Date(), { region: 'LY', weekday: true, timeZone: 'Africa/Tripoli' });
// "الأحد 13 ديسمبر 2026"

d.formatHijri(new Date());          // "4 رجب 1448 هـ"
d.formatBoth(new Date(), { digits: 'arab' }); // "١٣ ديسمبر ٢٠٢٦ م، ٤ رجب ١٤٤٨ هـ"
d.timeAgo(someDate);                // "قبل ساعتين"
d.toHijri(new Date());              // { year: 1448, month: 7, day: 4, monthName: 'رجب' }
d.monthName(1, 'DZ');               // "جانفي"
```

Options for the format functions: `region`, `timeZone`, `weekday: true`, `digits: 'arab'`.

Hijri dates use the Umm al-Qura calendar built into modern browsers and Node. Local moon sighting can differ by a day.

## Tests

```bash
npm test
```

---

## بالعربي

مكتبة صغيرة تكتب التاريخ بالعربي كيف يكتبه كل بلد: ديسمبر في ليبيا ومصر، كانون الأول في الشام، جانفي في الجزائر وتونس، ودجنبر في المغرب. وتعطيك التاريخ الهجري وعبارات مثل "قبل ساعتين" بالصيغ الصحيحة.

Related: [arabic-text-kit](https://github.com/Kodeabdo/arabic-text-kit) · [arabic-srt-fix](https://github.com/Kodeabdo/arabic-srt-fix)

MIT License

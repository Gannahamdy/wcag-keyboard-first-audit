# WCAG 2.1 AA audit, keyboard first

An accessibility audit of [Swag Labs](https://www.saucedemo.com), Sauce Labs' public practice shop, covering the full purchase from login to order complete.

**axe reported 0 WCAG violations on nine screens. A keyboard user still cannot open the cart.**

| | |
|---|---|
| WCAG findings | 14, across 13 success criteria |
| Extra defect with no criterion | 1 (Enter in the checkout form cancels it) |
| Blockers | 1 |
| WCAG violations found by axe | 0 |
| Date | 27 December 2026 |

![Focus is on the first Add to cart button. Nothing on the page shows it](evidence/01-focus-is-on-add-to-cart.png)

*Focus is on the first "Add to cart" button in this screenshot. The site gives no sign of it.*

## Top three to fix

1. **The cart is unreachable by keyboard** (2.1.1). It is an `<a>` with no `href`. One attribute fixes it.
2. **Enter in the checkout form cancels it and wipes the data.** Cancel has no `type="button"`, so it acts as the form's submit button. Another one-attribute fix.
3. **Nothing shows where focus is** (2.4.7), and nothing is said after adding to the cart (4.1.3).

## What is in here

| File | What it is |
|---|---|
| [01-keyboard-walkthrough.md](01-keyboard-walkthrough.md) | Focus order for every screen, traps, and three suspicions that turned out wrong |
| [02-screen-reader-session.md](02-screen-reader-session.md) | One full purchase with a screen reader, key by key |
| [03-findings.md](03-findings.md) | Each finding with its criterion, cause and corrected markup |
| [04-repeat-with-nvda.md](04-repeat-with-nvda.md) | 45-minute script to repeat the main checks in NVDA |
| [fixed-demo/index.html](fixed-demo/index.html) | A small shop with every fix applied. Open it in a browser and use Tab |
| [evidence/](evidence) | Screenshots, screen reader transcripts, axe results |
| [scripts/verify.mjs](scripts/verify.mjs) | Repeats the key presses behind each finding |

## Method

1. **Keyboard.** Every screen forwards with Tab, Products backwards with Shift+Tab as well, plus Enter, Space, arrows and Esc on each type of control.
2. **Screen reader.** One complete purchase with Orca 46.1 on Chromium.
3. **Contrast, reflow, target size.** Measured from the live page.
4. **axe-core 4.14.1**, last, as a second pass.

Key presses were sent by script (Playwright and xdotool), so each step has a log and can be repeated. Suspicious results were tried again at normal typing speed, which removed one false alarm.

## Limits

- One browser (Chromium), one screen reader (Orca), Linux only. NVDA, VoiceOver, Safari and touch were not tested.
- One account, `standard_user`. The "Dynamic Catalog" pages were not covered.
- This is not a conformance statement for the whole site.

## Check it yourself

```
npm install
npx playwright install chromium
npm run verify:live     # 17 checks on saucedemo.com
npm run verify:fixed    # the same 17 on the fixed demo
```

On 27 December 2026: 17 of 17 checks showed the problem on the live site, 0 of 17 on the fixed demo. axe gave both the same score, 0 violations.

Swag Labs belongs to Sauce Labs. The screenshots are used here for review.

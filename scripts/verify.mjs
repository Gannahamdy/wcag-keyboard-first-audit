// Repeats the key presses behind each finding.
//   node scripts/verify.mjs live    -> is the problem still on saucedemo.com?
//   node scripts/verify.mjs fixed   -> is it gone in fixed-demo/index.html?
// Exit code is 1 when a "fixed" check fails. "live" only reports.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const target = process.argv[2] ?? 'fixed';
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const KEY = { delay: 100 }; // hold keys like a person; a 0 ms Space press gave a false alarm on the menu
const results = [];
const check = (id, sc, what, pass) => results.push({ id, sc, what, pass: !!pass });

const browser = await chromium.launch();
const newPage = async () => {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  page.setDefaultTimeout(10000);
  return page;
};
const focusId = page => page.evaluate(() => document.activeElement === document.body ? '(body)' : document.activeElement.id || document.activeElement.className || document.activeElement.tagName);
const press = async (page, key, wait = 400) => { await page.keyboard.press(key, KEY); await page.waitForTimeout(wait); };
const axe = async page => {
  await page.evaluate(axeSource);
  return page.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map(v => v.id));
};
// true when focusing the control changes any pixel around it
const focusShows = async (page, selector) => {
  const el = page.locator(selector).first();
  const b = await el.boundingBox();
  const clip = { x: Math.max(0, b.x - 8), y: Math.max(0, b.y - 8), width: b.width + 16, height: b.height + 16 };
  await page.evaluate(() => document.activeElement.blur());
  await page.waitForTimeout(300);
  const before = await page.screenshot({ clip });
  await page.keyboard.press('Shift');
  await el.focus();
  await page.waitForTimeout(300);
  return !before.equals(await page.screenshot({ clip }));
};
// press Tab until the wanted element has focus, or give up
const tabTo = async (page, selector, max = 40) => {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(s => document.activeElement.matches(s), selector)) return true;
  }
  return false;
};

const site = {
  live: {
    open: async page => {
      await page.goto('https://www.saucedemo.com/');
      await page.fill('#user-name', 'standard_user');
      await page.fill('#password', 'secret_sauce');
      await page.click('#login-button');
      await page.waitForSelector('.inventory_list');
      await page.waitForTimeout(500);
    },
    cart: '.shopping_cart_link', add: '.btn_inventory', sort: '.product_sort_container', menu: '#react-burger-menu-btn',
    inMenu: '.bm-menu-wrap', product: '#item_4_title_link', first: '#first-name', last: '#last-name', zip: '#postal-code',
    submit: '#continue', checkout: '#checkout', heading: '.title', done: '#finish',
  },
  fixed: {
    open: page => page.goto(new URL('../fixed-demo/index.html', import.meta.url).href),
    cart: '#cart-link', add: '#list button', sort: '#sort', menu: '#menu-btn',
    inMenu: '#menu', product: '#list a', first: '#first', last: '#last', zip: '#zip',
    submit: '#continue', checkout: '#checkout', heading: 'main h1', done: null,
  },
}[target];

const toForm = async page => {
  await site.open(page);
  await page.locator(site.add).first().click();
  await page.click(site.cart);
  await page.click(site.checkout);
  await page.waitForSelector(site.first);
  await page.waitForTimeout(300);
};

const suites = [
  async page => {
    await site.open(page);
    const title1 = await page.title();
    check('F-01', '2.1.1', 'Tab reaches the cart control', await tabTo(page, site.cart));
    check('F-02', '2.4.7', 'Add to cart shows visible focus', await focusShows(page, site.add));
    check('F-08', '1.3.1', 'Page title is marked up as a heading', await page.locator(site.heading).first().evaluate(e => /^H[1-6]$/.test(e.tagName)));
    await page.locator(site.add).first().focus();
    await press(page, 'Enter');
    check('F-03', '4.1.3', 'Adding to cart writes to a live region', await page.evaluate(() => [...document.querySelectorAll('[role=status],[aria-live]')].some(e => /cart/i.test(e.textContent))));
    check('F-04', '2.4.3', 'Focus survives Add to cart', (await focusId(page)) !== '(body)');
    await page.locator(site.product).first().focus();
    const role = await page.evaluate(() => document.activeElement.getAttribute('role') ?? 'link');
    check('F-07', '4.1.2', 'Product link is exposed as a link', role === 'link');
    await press(page, 'Enter', 700);
    check('F-04', '2.4.3', 'Focus moves into the new view', (await focusId(page)) !== '(body)');
    check('F-13', '2.4.2', 'New view has its own page title', (await page.title()) !== title1);
  },
  async page => {
    await site.open(page);
    await page.focus(site.sort);
    await press(page, 'ArrowDown');
    await press(page, 'ArrowDown');
    check('F-05', '3.2.2', 'Two Down presses reach the third sort option', (await page.locator(site.sort).inputValue()) === 'lohi');
    await page.focus(site.menu);
    await press(page, 'Enter', 800);
    let escaped = false;
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      escaped ||= await page.evaluate(s => document.activeElement !== document.body && !document.activeElement.closest(s), site.inMenu);
    }
    check('F-06', '2.4.3', 'Focus stays inside the open menu', !escaped);
    await press(page, 'Escape', 800);
    check('F-04', '2.4.3', 'Closing the menu returns focus to its button', await page.evaluate(s => document.activeElement.matches(s), site.menu));
  },
  async page => {
    await toForm(page);
    const inputs = [site.first, site.last, site.zip];
    check('F-10', '3.3.2', 'Fields have a visible label element', await page.evaluate(s => s.every(x => document.querySelector(x).labels.length), inputs));
    check('F-11', '1.3.5', 'Fields have autocomplete tokens', await page.evaluate(s => s.every(x => document.querySelector(x).autocomplete), inputs));
    check('F-12', '1.4.11', 'Field border has 3:1 contrast on white', await page.locator(site.first).evaluate(e => {
      const [r, g, b] = getComputedStyle(e).borderBottomColor.match(/\d+/g).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
      return 1.05 / (.2126 * r + .7152 * g + .0722 * b + .05) >= 3;
    }));
    await page.fill(site.first, 'Mona');
    await page.focus(site.submit);
    await press(page, 'Enter');
    const invalid = await page.evaluate(s => s.map(x => document.querySelector(x).getAttribute('aria-invalid')), inputs);
    check('F-09', '3.3.1', 'Only the empty fields are flagged invalid', JSON.stringify(invalid) === '[null,"true","true"]');
    await page.fill(site.last, 'Ali');
    await page.fill(site.zip, '11511');
    await page.focus(site.zip);
    await press(page, 'Enter', 700);
    check('D-01', '-', 'Enter in the last field goes forward, not back to the cart', !/cart/.test(page.url()));
    if (target === 'live') {
      await page.click(site.checkout);
      await page.fill(site.first, 'Mona'); await page.fill(site.last, 'Ali'); await page.fill(site.zip, '11511');
      await page.click(site.submit);
      await page.click(site.done);
      await page.waitForSelector('.complete-header');
    }
    check('F-14', '1.1.1', 'The tick image is not announced as "Pony Express"', await page.locator('img[alt="Pony Express"]').count() === 0);
  },
  async page => {
    const seen = {};
    await site.open(page); seen.products = await axe(page);
    await toForm(page); seen.form = await axe(page);
    await page.click(site.submit); await page.waitForTimeout(400); seen.errors = await axe(page);
    console.log('axe WCAG A/AA violations:', JSON.stringify(seen));
  },
];

const failures = await Promise.allSettled(suites.map(async s => s(await newPage())));
await browser.close();
for (const f of failures) if (f.status === 'rejected') { console.error(f.reason); process.exitCode = 1; }
results.sort((a, b) => a.id.localeCompare(b.id));
for (const r of results) console.log(`${r.pass ? 'OK     ' : 'PROBLEM'} ${r.id} ${r.sc.padEnd(6)} ${r.what}`);
console.log(`${target}: ${results.filter(r => !r.pass).length} of ${results.length} checks show the problem`);
if (target === 'fixed' && results.some(r => !r.pass)) process.exitCode = 1;

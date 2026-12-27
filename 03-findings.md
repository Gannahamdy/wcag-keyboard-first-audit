# Findings and fixes

Standard: WCAG 2.1 level AA. 14 findings against 13 success criteria, plus one defect that has no criterion.

Severity here means effect on the user:
**Blocker** the task cannot be finished. **High** very likely to get lost or lose work. **Medium** slower or confusing. **Low** small.

| ID | Problem | Criterion | Level | Severity |
|---|---|---|---|---|
| [F-01](#f-01) | The cart cannot be reached or opened by keyboard | 2.1.1 Keyboard | A | Blocker |
| [F-02](#f-02) | No visible focus on buttons, links or the sort list | 2.4.7 Focus Visible | AA | High |
| [F-03](#f-03) | Adding to the cart is never announced | 4.1.3 Status Messages | AA | High |
| [F-04](#f-04) | Focus is dropped when the page updates itself | 2.4.3 Focus Order | A | High |
| [F-05](#f-05) | The sort list acts on the first arrow press and drops focus | 3.2.2 On Input | A | Medium |
| [F-06](#f-06) | Focus walks behind the open menu | 2.4.3 Focus Order | A | Medium |
| [F-07](#f-07) | Links are announced as buttons and ignore Space | 4.1.2 Name, Role, Value | A | Medium |
| [F-08](#f-08) | Page and product titles are not headings | 1.3.1 Info and Relationships | A | Medium |
| [F-09](#f-09) | Errors point at the wrong fields | 3.3.1 Error Identification | A | High |
| [F-10](#f-10) | The only visible label disappears when you type | 3.3.2 Labels or Instructions | A | Medium |
| [F-11](#f-11) | Personal data fields have no autocomplete | 1.3.5 Identify Input Purpose | AA | Low |
| [F-12](#f-12) | Input border contrast is 1.17:1 | 1.4.11 Non-text Contrast | AA | Medium |
| [F-13](#f-13) | Every page is titled "Swag Labs" | 2.4.2 Page Titled | A | Medium |
| [F-14](#f-14) | The success tick is announced as "Pony Express" | 1.1.1 Non-text Content | A | Low |
| [D-01](#d-01) | Enter in a checkout field cancels the checkout | none, see note | - | High |

Every fix below runs in [`fixed-demo/index.html`](fixed-demo/index.html).

---

## F-01
**The cart cannot be reached or opened by keyboard.** 2.1.1 Keyboard (A), blocker

Where: header, every page after login.
Found by: full Tab and Shift+Tab loop on Products. The cart is skipped both ways. In Orca, Enter on the cart does nothing either. Only a simulated mouse click opens it.
Why: `<a>` without `href` is not focusable. `role="button"` makes it sound like a button without making it work like one.

```html
<!-- now -->
<a class="shopping_cart_link" role="button" aria-label="Cart, 1 items"></a>

<!-- fix -->
<a class="shopping_cart_link" href="/cart.html" aria-label="Cart, 1 item"></a>
```

## F-02
**No visible focus on buttons, links or the sort list.** 2.4.7 Focus Visible (AA), high

Where: every page.
Found by: comparing screenshots of a control with and without focus. On the 9 buttons, links and lists compared, 0 pixels change. The 3 text fields compared show only the caret, which is enough to pass but easy to miss.
Why: the stylesheet has `:focus { outline: none; }` and nothing replaces it.

```css
/* now */
:focus { outline: none; }

/* fix: 8.4:1 against white */
:focus-visible { outline: 3px solid #18583a; outline-offset: 3px; }
/* dark footer needs a light ring */
.footer :focus-visible { outline-color: #fff; }
```

## F-03
**Adding to the cart is never announced.** 4.1.3 Status Messages (AA), high

Where: Products and product detail.
Found by: Orca says nothing after Enter on "Add to cart". The page has no live region. The only feedback is a small red number on the cart icon.

```html
<!-- fix: empty on load, text written after the action -->
<p role="status" class="visually-hidden"></p>
```
```js
status.textContent = 'Sauce Labs Backpack added to cart. Cart: 1 item.';
```

## F-04
**Focus is dropped when the page updates itself.** 2.4.3 Focus Order (A), high

Where: after login, on every page change, after Add to cart / Remove, and after closing the menu.
Found by: focus was on the page body each time. After login Orca stayed silent for four key presses. A screen reader user has no sign that login worked.
Note: after Add to cart, Chromium still remembers the position, so the next Tab is sensible. After a page change it starts from the top.

```js
// page change
document.title = 'Your cart – Swag Labs';
const h1 = document.querySelector('h1');   // <h1 tabindex="-1">
h1.focus();
status.textContent = 'Your cart';          // why: last section of 02-screen-reader-session.md

// add to cart: keep the same <button> element and change its text
button.textContent = 'Remove';

// closing the menu
menuButton.focus();
```

## F-05
**The sort list acts on the first arrow press and drops focus.** 3.2.2 On Input (A), medium

Where: Products.
Found by: Down selects "Name (Z to A)", the list re-sorts, and focus goes to the page body. The second Down does nothing. The user has to Tab back to the list for each option.
Why: the whole header is rebuilt on every change, so the focused `<select>` is thrown away.
Tested on Linux only. Windows should behave the same, because arrows change a closed list there too. macOS opens the list first, so it should be less visible.

```js
// fix: redraw the products only, leave the <select> in the page
select.addEventListener('change', () => {
  renderProducts(select.value);
  status.textContent = `Sorted by ${select.selectedOptions[0].text}`;
});
```

## F-06
**Focus walks behind the open menu.** 2.4.3 Focus Order (A), medium

Where: menu, every page.
Found by: the sixth Tab lands on the sort list and the seventh on a product image fully covered by the menu, which is still open.

```html
<!-- fix: a native modal keeps focus inside, closes on Esc, and returns focus to the button -->
<button type="button" id="menu-btn" aria-haspopup="dialog">Menu</button>
<dialog id="menu" aria-label="Menu">
  <button type="button">Close menu</button>
  <nav aria-label="Main">...</nav>
</dialog>
```
```js
menuBtn.addEventListener('click', () => menu.showModal());
```

## F-07
**Links are announced as buttons and ignore Space.** 4.1.2 Name, Role, Value (A), medium

Where: product images and titles, menu items.
Found by: Orca says "View details for Sauce Labs Backpack push button". Space, which works on every real button, scrolls the page 210 px instead.

```html
<!-- now -->
<a href="#" role="button" aria-label="View details for Sauce Labs Backpack">...</a>

<!-- fix: goes to a page, so it is a link -->
<a href="/inventory-item.html?id=4">Sauce Labs Backpack</a>

<!-- fix: opens a submenu, so it is a button -->
<button type="button" aria-expanded="false" aria-controls="dynamic_catalog_submenu">Dynamic Catalog</button>
```

## F-08
**Page and product titles are not headings.** 1.3.1 Info and Relationships (A), medium

Where: Products, product detail, cart, checkout information, overview. None of the five has a single heading.
Found by: H in Orca finds nothing. "Products" is a `<span class="title">`.

```html
<!-- now -->
<span class="title">Products</span>
<div class="inventory_item_name">Sauce Labs Backpack</div>

<!-- fix -->
<h1 class="title" tabindex="-1">Products</h1>
<h2 class="inventory_item_name"><a href="/inventory-item.html?id=4">Sauce Labs Backpack</a></h2>
```

## F-09
**Errors point at the wrong fields.** 3.3.1 Error Identification (A), high

Where: checkout information and login.
Found by: with First Name filled in, submitting marks all three fields red, including the correct one. The message names only one field at a time. Login does the same: with a correct username and no password, both fields are marked. Orca reads the fields with no hint that any of them is wrong.
What works: the message itself has `role="alert"` and Orca read it within 0.2 seconds.

```html
<!-- fix: each field owns its error, only wrong fields are marked -->
<label for="last-name">Last name (required)</label>
<input id="last-name" name="lastName" autocomplete="family-name" required
       aria-invalid="true" aria-describedby="last-name-error">
<p id="last-name-error">Enter your last name</p>
```
Then move focus to the first field that is wrong.

## F-10
**The only visible label disappears when you type.** 3.3.2 Labels or Instructions (A), medium

Where: login and checkout forms.
Found by: there are no `<label>` elements. The placeholder is the label, so a filled form shows "Mona / Ali / 11511" with nothing saying which is which. `aria-label` is present, so the screen reader name is fine. This affects people who look at the page.

```html
<!-- now -->
<input placeholder="First Name" aria-label="First Name" id="first-name">

<!-- fix -->
<label for="first-name">First name (required)</label>
<input id="first-name" required>
```

## F-11
**Personal data fields have no autocomplete.** 1.3.5 Identify Input Purpose (AA), low

Where: login and checkout forms.

| Field | Token |
|---|---|
| Username | `username` |
| Password | `current-password` |
| First Name | `given-name` |
| Last Name | `family-name` |
| Zip/Postal Code | `postal-code` |

## F-12
**Input border contrast is 1.17:1.** 1.4.11 Non-text Contrast (AA), medium

Where: login and checkout forms.
Found by: the line under each field is `rgb(237,237,237)` on white. It is the only thing that shows where the field is. 3:1 is needed.

```css
/* now */  .input_error { border-bottom: 1px solid #ededed; }  /* 1.17:1 */
/* fix */  .input_error { border: 1px solid #6d7584; }          /* 4.64:1 */
```

## F-13
**Every page is titled "Swag Labs".** 2.4.2 Page Titled (A), medium

Where: all pages.
Found by: the tab title is the same on login, products, cart, and order complete. With several tabs open, or after a page change, the title tells you nothing.
Fix: `Your cart – Swag Labs`, `Checkout: your information – Swag Labs`, and so on.

## F-14
**The success tick is announced as "Pony Express".** 1.1.1 Non-text Content (A), low

Where: checkout complete.
Found by: the image is a green tick. Orca reads "Pony Express image".

```html
<!-- now -->
<img alt="Pony Express" src="checkmark.png">
<!-- fix: the heading next to it already says the order went through -->
<img alt="" src="checkmark.png">
```

## D-01
**Enter in a checkout field cancels the checkout.** Functional defect, high

Where: checkout information.
Steps: fill First Name, Last Name and Zip, then press Enter while still in Zip.
Expected: goes to the overview.
Actual: goes back to the cart. The three values are gone. Orca says nothing.
Why: Cancel is a `<button>` with no `type`, so the browser treats it as a submit button. It comes before Continue in the form, so Enter triggers it.

```html
<!-- fix -->
<button type="button" id="cancel">Cancel</button>
```

No WCAG 2.1 A or AA criterion covers this cleanly, so it is logged as a defect and not forced into one. It mostly hits keyboard users, because they are the ones pressing Enter.

---

## Advisories, not failures

- **Target size.** The menu and close buttons are 20 x 20 px and the dismiss button is 22 x 17 px. WCAG 2.1 only covers this at AAA (2.5.5, 44 x 44). WCAG 2.2 AA (2.5.8, 24 x 24) would pass, because each has enough empty space around it. Still worth raising to 44 for phones.
- **Six buttons all called "Add to cart".** Out of context in a buttons list they cannot be told apart. Add the product name in hidden text.
- **"Open Menu" is read twice**, once for the button and once for the icon. Give the icon `alt=""`.
- **"Cart, 1 items"** should be "1 item".
- **Image and title link to the same place.** One link per product would cut 6 Tab stops.

## What passes

| Check | Criterion | Result |
|---|---|---|
| Text contrast | 1.4.3 | All pass. Lowest is the placeholder text at 4.64:1 (needs 4.5:1) |
| Width 320 px | 1.4.10 | No sideways scrolling on Products, cart and checkout information |
| Zoom to 200%, tested as a 640 px wide window | 1.4.4 | No sideways scrolling on the same pages |
| Text spacing | 1.4.12 | Nothing cut off on Products |
| Keyboard trap | 2.1.2 | None |
| Page language | 3.1.1 | `lang="en"` set |
| Skip repeated content | 2.4.1 | `main` landmark present |
| Error message announced | 4.1.3 | `role="alert"` read straight away |

Text contrast was worked out from the computed colours. axe could not decide on the sort list because of its background icon. By hand it is 16.26:1.

## axe as a second pass

axe-core 4.14.1 ran on nine screens: login, login error, products, open menu, cart, checkout, checkout error, overview, complete.

**It reported 0 WCAG A/AA violations.** It did raise three best-practice notes: no level-one heading, content outside a landmark on login, and `role="alert"` on an `<h3>`. The heading note is a hint towards F-08.

The other 13 findings need someone to press a key, listen, or look: axe does not know that a `<span>` is meant to be a title, that Enter goes the wrong way, or that nothing was said.

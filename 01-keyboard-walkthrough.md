# Keyboard walkthrough log

Site: https://www.saucedemo.com (Swag Labs, Sauce Labs' public practice shop)
Account: `standard_user`
Date: 27 December 2026
Browser: Chromium 159, Linux, 1280 x 900
Keys used: Tab, Shift+Tab, Enter, Space, arrows, Esc. No mouse.

"Focus" is the element that had focus after the key press. `(nothing)` means focus fell back to the page body.

## Result per screen

| Screen | Tab stops | Can finish the job by keyboard? | Trap? | Visible focus? |
|---|---|---|---|---|
| Login | 3 | Yes | No | Text caret only |
| Products | 23 | **No. The cart is never reached** | No | No |
| Product detail | 6 | **No. Same cart problem** | No | No |
| Open menu | 6 | Yes, but focus leaves it while it is open | No | No |
| Cart | 8 | Yes, if you can get there | No | No |
| Checkout: information | 9 | Only with the Continue button. Enter in a field cancels | No | Text caret only |
| Checkout: overview | 7 | Yes | No | No |
| Checkout: complete | 6 | Yes | No | No |

No keyboard traps (2.1.2 passes). The blocker is the opposite: a control Tab can never reach.

## Login

| Key | Focus | Notes |
|---|---|---|
| Tab | Username | Caret shows, the box itself does not change |
| Tab | Password | |
| Tab | Login | No visible change. F-02 |
| Enter on the empty form | stays where it was | Red message appears |
| Tab from Username | Password, Dismiss error, Login | Order matches the screen |
| Enter with valid details | `(nothing)` | Page becomes Products. F-04 |

## Products

| Key | Focus | Notes |
|---|---|---|
| Tab 1 | Open Menu | No visible change |
| Tab 2 | Sort products | **The cart icon sits between these two on screen and is skipped. F-01** |
| Tab 3 | Backpack image link | |
| Tab 4 | Backpack title link | Same destination as the image |
| Tab 5 | Backpack "Add to cart" | See the screenshot below |
| Tab 6 to 20 | The same three stops for the other five products | |
| Tab 21 to 23 | X, Facebook, LinkedIn | |
| Tab 24 | leaves the page | Full loop done. Cart never reached |
| Shift+Tab from Sort | Open Menu | Skipped backwards too |

Focus is on "Add to cart" for the Backpack in this screenshot. Nothing shows it:

![Products page with focus on the first Add to cart button and no visible indicator](evidence/01-focus-is-on-add-to-cart.png)

Controls on this page:

| Action | Key | Result |
|---|---|---|
| Add to cart | Enter | Item added. Focus: `(nothing)`. Next Tab lands on Remove, so the place is kept in Chromium. F-04 |
| Sort | Down | Jumps to "Name (Z to A)", re-sorts at once, focus: `(nothing)` |
| Sort | Down again | Nothing happens, the list lost focus. F-05 |
| Product link | Space | Page scrolls 210 px, product does not open. F-07 |
| Product link | Enter | Opens the product. Focus: `(nothing)`. Tab title still "Swag Labs". F-04, F-13 |

## Menu

| Key | Focus | Notes |
|---|---|---|
| Enter on Open Menu | All Items | Good, focus moves in |
| Tab 1 to 5 | Dynamic Catalog, About, Logout, Reset App State, Close Menu | |
| Tab 6 | Sort products, on the page behind | Menu is still open. F-06 |
| Tab 7 | Backpack image link | Fully covered by the menu |
| Space on Dynamic Catalog | stays | Announced as a button, but Space does nothing. F-07 |
| Enter on Dynamic Catalog | stays | Expands |
| Esc | `(nothing)` | Menu closes, focus does not go back to Open Menu. F-04 |

![Menu open while focus is on a product image hidden behind it](evidence/02-menu-open-focus-behind.png)

## Cart and checkout

The cart was opened with a mouse click to continue, because there is no keyboard way in.

| Screen | Key | Focus / result |
|---|---|---|
| Cart | Tab 1 to 5 | Open Menu, product link, Remove, Continue Shopping, Checkout |
| Cart | Enter on Checkout | Information form. Focus: `(nothing)` |
| Information | Tab 1 to 6 | Open Menu, First Name, Last Name, Zip, Cancel, Continue |
| Information | Enter on Continue, form empty | "Error: First Name is required". All three fields turn red. Focus stays on Continue |
| Information | Fill First Name, submit again | "Error: Last Name is required". **First Name is still marked wrong. F-09** |
| Information | Fill all three, Enter from the Zip field | **Goes back to the cart. All three fields are empty on return. D-01** |
| Information | Fill all three, Enter on Continue | Overview. Focus: `(nothing)` |
| Overview | Tab 1 to 4 | Open Menu, product link, Cancel, Finish |
| Complete | Tab 1 to 3 | Open Menu, Back Home, Generate PDF order |

![First Name filled in with Mona but still flagged as an error](evidence/03-error-state.png)

## Checked and dropped

- **Space on the menu button.** It failed at first: the menu opened and closed again. The key was being pressed for 0 ms. Held for 30 ms or more, like a real key press, it works every time. Not a finding.
- **Closed menu read by the screen reader.** The menu had been opened by a stray key press during the test. On a clean load it is hidden correctly. Not a finding.
- **Focus ring missing because of the test setup.** Checked by adding an outline to the same button: the comparison picked it up straight away. The site really does remove it (`:focus { outline: none; }`).

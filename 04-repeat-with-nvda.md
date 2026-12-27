# Repeat it with NVDA

About 45 minutes on Windows. Fill in the last column. Where NVDA differs from Orca, write what NVDA said and update the finding.

Setup: NVDA from https://www.nvaccess.org/download/, Chrome or Firefox, mouse unplugged or out of reach.
Turn on **NVDA menu > Tools > Speech Viewer** to see the speech as text you can copy.
Log in at https://www.saucedemo.com with `standard_user` / `secret_sauce`.

NVDA version: ____  Browser: ____  Windows: ____  Date: ____

| # | Do this | Orca result | NVDA result |
|---|---|---|---|
| 1 | Tab through Products from top to bottom | Cart skipped | |
| 2 | While tabbing, look for the focus | Not visible | |
| 3 | After logging in, wait 5 seconds | Silence | |
| 4 | Press H on Products | No headings | |
| 5 | Tab to Sort, press Down twice | Silence, stuck on Z to A | |
| 6 | Enter on "Add to cart" | Silence | |
| 7 | Press B until you hear "Cart", then Enter | Nothing happens | |
| 8 | Open the menu, Tab seven times | Focus is behind the menu | |
| 9 | Press Esc, then Tab | Focus is lost | |
| 10 | Space on a product title | Page scrolls | |
| 11 | Submit the empty checkout form, go back through the fields | No "invalid entry" | |
| 12 | Fill the form, press Enter in Zip | Back to the cart, data gone | |
| 13 | Finish the order, arrow up from "Thank you" | "Pony Express image" | |

Row 7 is the one most likely to differ. NVDA sends a click when you press Enter in browse mode, so the cart may open. If it does, F-01 stays a blocker for keyboard users who do not run a screen reader, and the NVDA result belongs in the notes.

Then run rows 3 to 7 and 11 to 12 on [`fixed-demo/index.html`](fixed-demo/index.html). Open the file directly in the browser. Every one should now speak.

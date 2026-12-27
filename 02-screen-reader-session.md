# Screen reader session notes

Task: log in, add one product to the cart, check out, finish the order.
Screen reader: Orca 46.1 with Chromium 159 on Linux
Date: 27 December 2026
Full transcripts: [live site](evidence/orca-session-live.txt), [fixed demo](evidence/orca-session-fixed.txt)

NVDA and VoiceOver were not used. Orca is a full screen reader with the same browse mode and shortcuts (H for headings, B for buttons), but wording and timing differ. [`04-repeat-with-nvda.md`](04-repeat-with-nvda.md) lists what to confirm in NVDA.

The session was paused once, on the cart page, after a stray Tab opened the X link in a new tab. It carried on from the cart page.

## Could the task be finished?

Not with the keyboard alone. Opening the cart needed Orca's mouse-click command (numpad `/`), which many users never learn. Everything after that could be finished, with one restart because Enter cancelled the checkout.

## What was heard, step by step

| Step | Key | What Orca said | What a sighted user sees | Finding |
|---|---|---|---|---|
| Submit empty login | Enter | "Epic sadface: Username is required" | Red message | Works |
| Go back to the field | Shift+Tab | "Username entry." | Red field with an X icon | F-09 |
| Log in | Enter | *(silence)* | Products page | F-04 |
| Look for a heading | H | *(silence)* | "Products" title | F-08 |
| Read on | Down, Down, Tab | *(silence)* | Products page | F-04 |
| Reach the sort list | Tab | "Sort products combo box. Name (A to Z)" | | Works |
| Change the sort | Down | *(silence)* | List re-sorted | F-05 |
| Next option | Down | *(silence)*, nothing changes | Still Z to A | F-05 |
| Product title | Tab | "View details for Test.allTheThings() T-Shirt (Red) push button." | A link | F-07 |
| Add to cart | Enter | *(silence)* | Badge shows 1, button says Remove | F-03 |
| Open the cart | Enter | *(silence)*, still on Products | Cart icon | F-01 |
| Open the cart again | Enter | *(silence)*, still on Products | | F-01 |
| Mouse-click command | numpad / | *(silence)* | Cart page opens | F-04 |
| Checkout | Enter | *(silence)* | Form | F-04 |
| Submit empty form | Enter | "Error: First Name is required" | Three red fields | Works, but see F-09 |
| Back through the fields | Shift+Tab | "Zip/Postal Code entry." "Last Name entry." "First Name entry." | All three marked wrong | F-09 |
| Fill the form, submit from Zip | Enter | *(silence)* | Back on the cart, data gone | D-01 |
| Fill again, use Continue | Enter | *(silence)* | Overview | F-04 |
| Finish | Enter | *(silence)* | "Thank you for your order!" | F-04 |
| Look around | Up | "Pony Express image." | Green tick | F-14 |

The two worst moments sound identical. After "Add to cart" (it worked) and after Enter in the Zip field (it threw the form away), the user hears nothing.

## The same task on the fixed demo

| Step | Key | What Orca said |
|---|---|---|
| Look for a heading | H | "Products heading level 1." |
| Change the sort | Down | "Sorted by Name (Z to A)" |
| Next option | Down | "Sorted by Price (low to high)" |
| Add to cart | Enter | "Remove Onesie" "Onesie added to cart. Cart: 1 item." |
| Cart control | Shift+Tab | "Cart, 1 item link." |
| Open the cart | Enter | "Your cart." |
| Checkout | Enter | "Checkout: your information." |
| Submit empty form | Enter | "First name (required) entry required. invalid entry. Enter your first name." |
| Submit from Zip | Enter | "Order complete." |

## A fix that needed more than one try

First version of the demo: on a page change, set the title and move focus to the new heading. That is the usual advice, and a script would have passed it, because focus and title were right every time. Orca still stayed silent on some page changes.

The log showed why. When the link you just pressed is removed with the old content, Orca quietly moves itself to the first thing in the new content, which is the heading. Focus then arrives at the heading, Orca is already there, and it says nothing.

Delaying the focus move by 150 ms looked like a fix (5 out of 5), then failed on the normal path through the shop. What worked was also writing the page name to the live region. Over two full passes, all 8 page changes were announced. On one of them the heading was skipped and only the live region spoke. The cost is that most page names are read twice.

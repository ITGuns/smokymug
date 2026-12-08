# Client email after launch (forwarded by Guns, 8 Dec 2026)

Dan's first email after the domain switch. The date of the email itself was not in the paste; it was
forwarded on 8 Dec. His words are quoted; " / " marks his line breaks.

| # | Dan wrote | What it means | Status |
|---|---|---|---|
| 1 | "I don't know my login to the admin panel. Can you please forward to me. Also, is there functionality built in to add separate users?" | He has never had the admin login. | Guns to send (see "Admin login" below). Separate users: not built (see below). |
| 2 | "The holiday preorders menu loads in from \"Express Catering\" and not \"Holiday\". Just a quick link change." | On /menus the EXPRESS CATERING tile leads to /catering, where the Holiday Preorders button is; the HOLIDAY PREORDERS tile was not a link. | Built locally 8 Dec, NOT pushed: the tile opens `HOLIDAY_EXTERNAL_URL` in a new tab while the built-in page is off. |
| A | "I think I'm waiting for a synopsis of how you imagined the holiday and express catering would build out. Unless it's buried in these 100 emails." | He wants one document that explains the two ordering pages. | Written: `Smoky-Mug-Express-Catering-and-Holiday-Preorders.pdf` (not in git). Client-safe: no commercial terms. |
| B | "I'm engaging with inKind and they require this snippet be added. I'm curious what this does. I think it's going to pop out an ad. I don't want that, so I'm going to see if we can avoid. / `<script src=\"https://inkindscript.com/inkind.js\" async></script>`" | A question, not a request to add it. | Answered (see "inKind" below). Not added. |

## Admin login and separate users

- One account exists: `owner@smokymug.com`, role `admin`. Last login 25 Nov 2026 (ours, before launch).
- The `admin_users` table can hold more than one account (email, name, password hash, role), and sign-in
  looks accounts up by email. There is no screen to add, remove or reset another user, and `role` is stored
  but nothing checks it: every account would have full access.
- Dan can change the password himself: Admin, Settings, "Change password" (10 characters minimum).
- Do not put the password in an email thread or in chat. Send it by phone or a password manager share,
  and have Dan change it at first login.

## Found while checking (8 Dec): inquiries are waiting and nobody is alerted

- Production has no `RESEND_API_KEY` or `INQUIRY_FROM_EMAIL`, so `inquiryMailConfig()` returns null and no
  alert email is sent for catering inquiries or order requests. They are stored and show in Admin, Orders.
- Read-only count on production, 8 Dec: 5 catering inquiries, all status `new`, created 2 Dec to 7 Dec.
  Only counts were read, not the contents, so some may be tests.
- No order requests and no reservations in the site's own tables since launch (reservations go to SpotOn).
- `ordering_settings` has no row: both ordering switches are at their default, off.

## Holiday link

- `https://smokymug.squarespace.com/holiday` answered 404 to a logged-out visitor on 1 Dec and again on
  8 Dec. The Squarespace sitemap lists only /home-1, /menus, /catering, /contact. Dan most likely sees the
  page because he is logged in to Squarespace. He needs to enable it or send the right address.
- `HOLIDAY_EXTERNAL_URL` in `src/lib/ordering-menus.ts` is now `string | null`. Set it to null when the
  season ends: the tile goes back to unlinked with "Not taking holiday preorders right now." and the
  catering button disappears. The built-in page wins whenever its switch is on.
- `/holiday` on the new site still redirects to /catering (next.config.ts). Left alone until the
  Squarespace page is public.

## inKind

Read as text on 8 Dec, not run.

- `inkind.js` (267 bytes) only loads `https://inkindscript.com/modal.js` (about 135 KB).
- `modal.js` shows inKind's sign-up offer on the page: a pop-up or slide-up panel, and optionally a
  floating button, with copy such as "Get $X", "Toward your next ... visit", "Enter your email to claim",
  "Claim Now". Claiming means agreeing to marketing messages from the restaurant and inKind. After sign-up it
  opens inkind.com in a new tab (or sends the whole page there if the browser blocks the new tab) and asks
  the guest to add a phone number and get the inKind app.
- It builds a browser fingerprint (canvas, plugins, user agent, language, touch points), sets cookies that
  count how often the offer was shown (up to 365 days), and reports views and sign-ups to app.inkind.com.
- How often it shows, after what delay, and whether the floating button appears come from inKind's settings
  for the restaurant (`impressions_limit`, `delay_days`, `desktop_fab_none`, `mobile_fab_mobile_none`). That
  is where Dan can ask for it to be toned down.
- If it is ever added here: CSP needs inkindscript.com (script), app.inkind.com (connect), cloudinary
  (images) and inkind.com; the privacy page needs a new vendor paragraph; run the a11y suite with it on;
  it can be limited to chosen pages from our side, but what it shows is inKind's.

## Also still local, not pushed

- Calendar: neighbouring-month day numbers at 85% instead of 40% (CI a11y failure since 2 Dec).

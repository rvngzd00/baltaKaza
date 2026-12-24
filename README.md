# Baltā Kaza · RVNGZD

An independent bilingual restaurant website concept. React, Vite, CSS, Three.js and local fonts. No backend, account or API keys.

## Local preview

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`. For the optimized site, run `npm run build` then `npm run preview`. Open the URL printed in the terminal. The project is a web app and needs HTTP.

## Vercel demo

Import the extracted project root containing package.json and vercel.json. Choose Node.js 24, Vite, the build command `npm run build` and output directory `dist`. No environment variables are required. A preview deployment is sufficient. Add `/?lang=lv` to the preview origin to open in Latvian or `/?lang=en` for English. Verify access from a signed-out browser before sharing. Only share a URL that the intended recipient can open.

The preview includes a noindex directive in index.html and vercel.json. It does not provide access control. No booking data is sent to a server. Visitors can copy the generated request or open their own mail client. Staff must confirm by reply. The time selector represents requested times, not availability. Gift cards link to Dāvanu Sala.

## Content and assets

- src/content.js holds copy, links and menu selections. src/main.jsx holds the page, address, hours and phone links. src/Booking.jsx and src/reservation.js prepare the draft email. src/studio.js draws an original, stylized WebGL bust. The fallback in public/images/portrait.webp is a render of that model.
- The goat mark is original concept artwork. Food and interior images are AI-generated illustrations for this pitch. They are not documentation of the venue. Local typefaces are Cormorant Garamond and Manrope. See public/licenses.
- Before a public launch, get restaurant approval for the identity and award wording, replace concept photos with approved imagery, verify the current dishes, allergens, prices, hours, contacts, capacity, service times and reservation workflow. Review the demo notice and indexing settings then.

## Verification

Run `npm test`. For browser tests install the Playwright browser binaries with `npx playwright install chromium webkit`, start the production preview on port 4173 and run `npm run audit:ui`. A different preview origin can be set using BASE. Tests do not send emails or place orders. The WebGL renderer is loaded separately as visitors approach the story. Vite reports a size advisory for this module and client directive notices from lucide-react.

## Reference material

- [MICHELIN Guide](https://guide.michelin.com/us/en/riga-region/riga_1991577/restaurant/balta-kaza) for the name, sculpture, dining room, phone, opening hours and dishes
- [MICHELIN 2027 selection](https://www.michelin.com/en/publications/products-and-services/the-michelin-guide-latvia-fourth-edition) for the Bib Gourmand distinction
- [LiveRiga](https://www.liveriga.com/en/visit/eat-drink/latvian-cuisine-1) for the restaurant and its location
- [Dāvanu Sala](https://www.davanusala.lv/lv/26017-restorana-balta-kaza-davanu-karte.html) for the gift card and contact email
- [Wanderlog](https://wanderlog.com/place/details/14294706/balt%C4%81-kaza) and [Tripadvisor](https://www.tripadvisor.co.uk/Restaurant_Review-g274967-d33057253-Reviews-Balta_Kaza-Riga_Riga_Region.html) for historical guest-reported dishes


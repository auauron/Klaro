# Klaro

**Your Service Beyond Words.** Klaro helps people in the Philippines find a government service, understand what to prepare, and ask for help at the counter. It works in English and Filipino, and every page can be read aloud, enlarged, and changed to a higher-contrast or color-blind-friendly view.

Klaro does not issue documents or submit applications, and it is not an official government website. It points people to the official office or website, and always says when a detail still needs confirming.

## What is in the app

The app covers exactly four services:

| Service | Level |
| --- | --- |
| PSA Birth Certificate | National |
| PhilHealth Membership | National |
| Driver's License | National |
| Barangay Clearance (Barangay San Juan, Molo, Iloilo City) | Local |

Pages:

| Page | Address |
| --- | --- |
| Home | `/` |
| All services | `/services` |
| National services | `/services/national` |
| Local services | `/services/local` |
| One service guide | `/services/birth-certificate`, `/services/philhealth`, `/services/drivers-license`, `/services/barangay-clearance` |
| Accessibility settings | `/accessibility` |

Accessibility features:

- English and Filipino, with real translated labels (not machine translation at runtime).
- Text sizes of 100%, 125%, 150%, 170% and 200%.
- Standard, high and low contrast themes.
- Protanopia, deuteranopia and tritanopia simulation filters, plus grayscale. These are real color remapping filters, not tints.
- Read aloud with Play, Pause, Resume and Stop on every guide, the phrase board, the full-screen message and the whole page.
- Optional select-to-speech: select any text and it is read out.
- A movable screen magnifier that can be used with the mouse or arrow keys.
- A persistent accessibility button on every page that opens all controls, including Reset display.
- Large tap targets, visible focus, keyboard operation, and dialogs that keep focus inside and close with Escape.

Settings are saved in the browser (`localStorage`) on that device only. There is no account and no server.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer and [pnpm](https://pnpm.io).

```bash
pnpm install   # download the packages (first time only)
pnpm dev       # start the app at http://localhost:3000
pnpm build     # check that everything compiles before you push
pnpm start     # serve the production build
```

The app is fully static. There is no database, login or backend.

## Where things are

| What | Where |
| --- | --- |
| Service guides (the content) | `.v0-cms/services/*.md`, one file per service |
| Rules for what a guide may contain | `lib/service-schema.ts` |
| Loading guides and their routes | `lib/cms.ts` and `app/services/[slug]/page.tsx` |
| Words on the page, in English and Filipino | `components/klaro-copy.ts` |
| Home page and service cards | `components/home-dashboard.tsx`, `components/service-card.tsx` |
| Service directory (search and filters) | `components/service-directory.tsx` |
| One full service guide page | `components/service-page.tsx`, `components/service-details.tsx` |
| Page frame: header, navigation, footer | `components/app-shell.tsx` |
| Saved settings and shared dialog behaviour | `components/hooks.ts`, `components/settings-provider.tsx` |
| Accessibility controls (shared by the page and the menu) | `components/settings-controls.tsx` |
| Floating accessibility button and menu | `components/accessibility-menu.tsx` |
| Reading aloud | `components/speech-provider.tsx`, `components/read-aloud.tsx`, `components/select-to-speech.tsx` |
| Contrast themes and color filters | `app/globals.css`, `components/contrast-filters.tsx` |
| Screen magnifier | `components/screen-magnifier.tsx` |
| Full-screen "Show to staff" message | `components/show-message.tsx` |
| Colors, spacing and text-size rules | `app/globals.css` |

## Editing a service guide

Each guide is a Markdown file with fields at the top. Read `lib/service-schema.ts` for the full list.

The important rules:

- Only write requirements, fees and steps that you checked on an official source, and list that source under `sources`.
- Update `checked` (as `'YYYY-MM-DD'`) every time you re-check a guide.
- If a detail is not confirmed, say so with `notice` and leave the detail out. Do not guess a fee or a requirement.
- `simple` is the plain-language version. Write it only from the official details in the same file, and have a person compare the two.
- `channels` says how the service is completed: `online`, `portal`, `office` or `contact`.
- `phone` makes the main button a tap-to-call link. Write it like `'+63333331111,812'` (the comma waits, then dials the extension).
- `source` is the official website the main button opens. Links must start with `https://`, or the build fails.
- `location` is used for local services, for example `Barangay San Juan Hall (Molo, Iloilo City)`.
- `keywords` are extra search words, such as old agency names (NSO) or Filipino terms.
- Put the Filipino version of each field under `filipino`. Anything missing there is shown in English, and the guide says so.

A guide opens at `/services/<file-name-without-.md>`, for example `/services/birth-certificate`.

Adding a new Markdown file creates its route automatically. The category pages group guides by `level`, but the home page's featured list is set in `components/home-dashboard.tsx` (`FEATURED_SLUGS`). Klaro's current scope is the four services listed above, so check with the project owner before adding another.

## Accessibility details

- Contrast is applied with `data-contrast` on the `<html>` element. Color-blind filters are SVG color matrices in `components/contrast-filters.tsx`, applied to the page content so the fixed accessibility controls stay readable.
- Text size changes the root font size, so the layout grows with it. Long words and web addresses wrap and hyphenate instead of pushing the page sideways.
- Read aloud uses the voices installed on the device through the browser. If no Filipino voice is installed, the app says so; it never uses an outside service.
- The floating menu and the Accessibility page use the same controls (`components/settings-controls.tsx`), so a change in one appears in both.
- Reset display restores English, Standard contrast, 100% text, select-to-speech off and the magnifier off.

## Checking your changes

Before pushing:

```bash
pnpm build
```

Then, in the browser:

- Open every page in English and Filipino and check the labels really change.
- Set 200% text at a phone width (about 390px) and check nothing scrolls sideways.
- Try each contrast mode and each color filter.
- Use only the keyboard: Tab to the skip link, open the accessibility menu, move through every control, and close it with Escape.
- On a guide, use Play, Pause, Resume and Stop, then change page while it is reading.
- Tick a checklist item, reload, and check it is still ticked.
- Choose a phrase on the home page, open "Show to staff", and close it with Escape.
- Watch the browser console for errors.

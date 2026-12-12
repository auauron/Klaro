# KlaroPH: Your Service Beyond Words.

<p align="center">
  <img src="public/klaro-text-with-tagline.png" alt="KlaroPH: Your Service Beyond Words." width="360">
</p>

<p align="center"><b>Serbisyo Publiko, Pina-simple para sa'yo.</b></p>

<p align="center">KlaroPH is an accessibility-first government service application designed to help Filipinos understand and navigate national and local government services through simplified instructions, visual guides, and alternative communication tools. It features personalized service checklists, document tracking, text-to-speech, customizable display settings, and color accessibility filters to make government services more understandable, inclusive, and accessible to every Filipino. </p>

<p align="center">
  <a href="#screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#setup-and-run">Setup</a> ·
  <a href="#known-limitations">Limitations</a>
</p>

---

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/home-light.png" alt="Home page in light mode, with the hero, search and the Accessibility button in the top bar"><br><sub><b>Home</b>: search, one tap to each guide, and the yellow Accessibility button that is on every page.</sub></td>
    <td width="50%"><img src="docs/screenshots/home-dark.png" alt="Home page in dark mode"><br><sub><b>Dark mode</b>: a dark navy theme built for readability, not an inverted light one.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/guide-barangay-clearance.png" alt="Barangay Clearance guide marked Needs confirmation"><br><sub><b>Service guide</b>: verification status, official sources, and clearly marked unconfirmed local details.</sub></td>
    <td width="50%"><img src="docs/screenshots/guide-progress.png" alt="Requirements checklist on the PSA Birth Certificate guide"><br><sub><b>Requirements checklist</b>: choose how to apply, then tick off what you have. A Ready stamp appears when everything required is ticked. Ticks are remembered on this device.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/my-klaro.png" alt="My KlaroPH page with saved services and document checklist"><br><sub><b>My KlaroPH</b>: saved services and a personal document checklist, kept on this device.</sub></td>
    <td width="50%"><img src="docs/screenshots/express-your-need.png" alt="Express your need phrase board with topics"><br><sub><b>Express your need</b>: service-specific phrases for the counter, shown in large text or read aloud.</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/accessibility-panel-dark.png" alt="Make it yours accessibility panel in dark mode" width="60%"><br><sub><b>Make it yours</b>: opens from the yellow Accessibility button in the top bar of every page. Text size, language, contrast and color, dark mode, magnifier and reading aloud, in a panel that slides in from the side (or rises from the bottom on phones).</sub></td>
  </tr>
</table>

---

## What KlaroPH is

KlaroPH helps people in the Philippines find a government service, understand what to prepare, and ask for help at the counter. It is built for people who find long forms, complicated instructions or speaking up difficult, including people who are deaf or hard of hearing, people with reading difficulties, and people who cannot speak but can read.

KlaroPH is a guide, not a government service. It does not issue documents, submit applications or approve anything. It points people to the official office or website, and it always says when a detail still needs confirming.

## Background

Government services in the Philippines are spread across national agencies (PSA, PhilHealth, LTO) and local government units. Each has its own rules, forms and office hours, and the official pages are often long and hard to follow. Many people only learn what they need after they have already queued at the counter.

KlaroPH puts the most common steps in one place, in plain language, in English and Filipino, with a visual checklist and a way to show a message to staff without speaking. It was built as an accessibility-first project for a hackathon, with the aim that every feature works without an account and without sending personal information anywhere.

### Scope

KlaroPH covers exactly four services. Do not add others without checking with the project owner.

| Service | Level | Office |
| --- | --- | --- |
| PSA Birth Certificate | National | Philippine Statistics Authority |
| PhilHealth Membership | National | PhilHealth |
| Driver's License (student permit and first non-professional license) | National | Land Transportation Office (LTO) |
| Barangay Clearance | Local | Barangay San Juan Hall, Molo, Iloilo City |

### Verification status

Every guide shows how far it can be trusted:

- **Verified from official source**: checked against the official sources listed on the guide, with the date it was checked.
- **Needs confirmation**: not yet confirmed with the office. Barangay Clearance is marked this way, because barangays set their own requirements and fees.
- **Not yet verified**: no check has been recorded.

News articles are kept apart from official sources and labelled as news references.

---

## Features

### Finding a service
- **Search** on the home page and on the services page. Search also matches old agency names and Filipino words (`keywords` in each guide).
- **Browse by level**: national and local services each have their own page.
- **Continue where you left off**: the home page shows the guide you opened last, with your progress.

### Service guides
Each guide is one page with the same structure:
- A short description, **Can do online** / **Office visit** labels, and the main button (the official website, or a tap-to-call link).
- **Verification**: status and date checked, with the official sources in the last section.
- **Choose your application**, when a service has more than one route (for example walk-in or online delivery).
- **Requirements**: a checklist you tick yourself, with "only if it applies to you" items listed apart. A small bar shows your progress as you scroll.
- **Steps**: short numbered steps.
- **Fees**: large price tags where the official source gives a fixed amount.
- **Express your need**: questions for the counter, or type your own, shown full screen.
- **Write a note**: write down what the staff says and save it to your notes.
- **Important information and official sources**: eligibility, the full official wording, verification details and sources, folded away.
- **Read this guide aloud** and **Save** to My KlaroPH.

### Express your need
A board for alternative communication, on its own page (`/express`):
- Choose a topic (General, or one of the four services) and tap a phrase, or type your own message.
- **Show to staff** opens the message in very large text, with the Filipino version underneath when the phrase has one.
- **Read aloud** and **Read in Filipino** with Pause and Stop.

### My KlaroPH (`/my-klaro`)
A personal checklist and saved list. No account is needed.
- **Saved services**, with Open guide and Remove.
- **Recently viewed**.
- **My documents**: mark each document as *Have it*, *Need it* or *Not applicable*. This is only a personal checklist. KlaroPH never asks for ID numbers, photos or uploads, and never checks whether a document is valid.
- **Clear My KlaroPH data** removes all of it (and the guide checklist ticks) after a confirmation. Display settings are kept.

### Accessibility
- **Make it yours**: a yellow **Accessibility** button in the top bar of every page, on phones and computers, opens the most-used settings at once (text size, language, contrast and color, dark mode, magnifier, read aloud).
- **English and Filipino**, switched from the Make it yours panel or the Accessibility page. Interface labels and service guides are translated; guides without a Filipino version say so.
- **Text size** from 100% to 200%, with layouts that grow instead of breaking.
- **Light, Dark and System default** appearance. System default follows the device, and is the starting choice.
- **Contrast**: Standard, High and Low, each with its own light and dark version.
- **Color filters** for protanopia, deuteranopia and tritanopia, and **grayscale**.
- **Read aloud** of guides, phrases and whole pages, with Pause, Resume and Stop. Choose a **Female or Male** voice. It uses Microsoft's natural Philippine voices (Rosa and James for English, Blessica and Angelo for Filipino), made by the app's server; if that fails, it uses the device's own voices and skips the robotic ones.
- **Read selected text aloud** (select-to-speech).
- **Screen magnifier** that follows the pointer or the arrow keys, and also enlarges the sidebar.
- **Reset** returns every setting to its default.
- Settings are saved on the device and apply to every page, including after a reload.
- Keyboard use throughout: a skip link, visible focus, dialogs that keep focus inside and close with Escape.

Settings and My KlaroPH data are stored only in the browser (`localStorage`) and never sent to a server. Read aloud with natural voices sends only the text being read, to make the audio (see Privacy).

---

## Architecture

```mermaid
flowchart LR
  subgraph Content
    MD[".v0-cms/services/*.md<br/>one file per guide"]
    SCHEMA["lib/service-schema.ts<br/>field rules"]
  end
  subgraph App["Next.js app (static pages)"]
    LAYOUT["Root layout<br/>start-up script:<br/>theme, contrast, text size"]
    SHELL["AppShell<br/>sidebar, header, footer"]
    PAGES["Pages<br/>home, services, guides,<br/>My KlaroPH, accessibility"]
    STATE["SettingsProvider<br/>and SpeechProvider"]
  end
  subgraph Browser["On the device only"]
    LS[("localStorage<br/>klaro-settings, klaro-my,<br/>checklist ticks")]
    VOICES["Browser voices<br/>Web Speech API"]
  end
  MD --> SCHEMA --> PAGES
  LAYOUT --> SHELL --> PAGES
  STATE --> SHELL
  PAGES <--> STATE
  STATE <--> LS
  STATE --> VOICES
```

### Tech stack
- **Next.js 16** (App Router), **React 19**, **TypeScript**
- **Tailwind CSS 4** with CSS variables for colors (`app/globals.css`)
- **lucide-react** icons
- **v0-cms** for reading the service guides, with **zod** rules for their fields (`lib/service-schema.ts`)
- Browser **Web Speech API** for reading aloud, using the voices installed on the device
- **pnpm** as the package manager

Service guides are kept as Markdown files in `.v0-cms/services/`, which act as the content repository, and are read when the app is built. The hackathon prototype therefore runs as static pages, with no login and no database. A backend API and a Supabase/PostgreSQL database, as proposed in the project description, are the next step.

### Folder layout

```
app/                      Routes and global styles
  layout.tsx              Root layout; start-up script that sets theme, contrast and text size before the first paint
  page.tsx                Home (/)
  services/page.tsx       All services (/services)
  services/national/      National services
  services/local/         Local services
  services/[slug]/        One service guide, built from .v0-cms/services
  accessibility/          Accessibility settings
  my-klaro/               My KlaroPH
  not-found.tsx           Page not found
  globals.css             Colors, themes, contrast modes, color filters, focus styles
  assets/icons/           Illustrations of the four documents
components/               Shared UI (see "Where things are" below)
lib/
  service-schema.ts       Rules for every field in a guide
  cms.ts                  Loads guides through v0-cms
  localize.ts             Chooses the Filipino text of a guide where it exists
.v0-cms/services/         The four service guides (Markdown, one file per service)
public/                   Logos and images
```

### How a page is built
1. The **root layout** (`app/layout.tsx`) runs a small script before anything is painted. It reads the saved settings and sets the theme, contrast and text size on `<html>`, so there is no flash of the wrong look.
2. **`SettingsProvider`** (`components/settings-provider.tsx`) holds every display setting in one place and saves changes. Any component reads them with `useKlaroSettings()`.
3. **`SpeechProvider`** (`components/speech-provider.tsx`) owns reading aloud, so a reading can continue across pop-ups and is stopped when the page changes.
4. **`AppShell`** (`components/app-shell.tsx`) draws the top bar with Back and the Accessibility button on every screen, the sidebar on wide screens, the bottom navigation on phones, and the footer. The magnifier can enlarge everything inside it.
5. The **page** (for example `app/services/[slug]/page.tsx`) loads its data from `cms` and renders a component such as `ServicePage`.

### Data flow for a service guide
1. Each `.v0-cms/services/<slug>.md` file is checked against `lib/service-schema.ts` when the app builds. A missing field, an unsafe link (not `https://`) or a wrong date format stops the build with a message.
2. `app/services/[slug]/page.tsx` builds one page per file (`generateStaticParams`). Any other address returns not found.
3. `localize()` swaps in the Filipino fields when the language is Filipino and a translation exists.
4. Verification status is decided by `statusOf()` in `components/verification.tsx`. A guide only counts as verified when it has a checked date and at least one official source.

### Storage on the device
| Key | Holds |
| --- | --- |
| `klaro-settings` | Language, contrast, text size, theme, reading speed, voice, select-to-speech |
| `klaro-my` | Documents marked, saved services, recently viewed guides, preparation progress |
| `klaro-checklist-<slug>` | Ticked items in a guide's "What to prepare" list |

Data that is damaged or unexpected is ignored, not shown as an error. `components/my-klaro-store.ts` is the only place that reads or writes `klaro-my`.

---

## Setup and run

### What you need
- **Node.js 20.9 or newer** (required by Next.js 16; the project was tested with Node 24).
- **pnpm** (`npm install -g pnpm`, or see pnpm.io).
- A modern browser: Chrome, Edge, Firefox or Safari. Read aloud depends on the browser and the device's voices. Microsoft Edge on Windows has Filipino voices built in. Where there is no Filipino voice (iPhone, Mac, Chrome on Windows), Filipino is read with the closest voice the device has (Indonesian, Malay or Spanish), with numbers and short forms like PSA in English.

### Steps

1. **Get the code.**
   ```bash
   git clone <repository-url> klaro
   cd klaro
   ```

2. **Install the packages.**
   ```bash
   pnpm install
   ```

3. **Start the development server.**
   ```bash
   pnpm dev
   ```
   Open **http://localhost:3000** in the browser. Changes you save reload automatically.

4. **Check that it builds** before you commit or push. This also checks every service guide.
   ```bash
   pnpm build
   ```

5. **Run the built version** (optional, closer to how it will be deployed).
   ```bash
   pnpm start
   ```
   This serves the output of `pnpm build` at http://localhost:3000.

### Environment variables
None are needed to run locally. Read aloud gets its natural voices from the free service behind Microsoft Edge's Read Aloud, through the `msedge-tts` package. It needs no account, but it is not an official API and could stop working; the app then falls back to the device's voices.

For a dependable official service, set these two (in `.env.local`, never committed, and in the hosting provider's environment variables). The same voices then come from Azure Speech, whose free tier covers 500,000 characters a month:

| Name | What it does |
|---|---|
| `AZURE_SPEECH_KEY` | Key 1 of an Azure Speech resource. |
| `AZURE_SPEECH_REGION` | Its region, for example `southeastasia`. |

`VERCEL_PROJECT_PRODUCTION_URL` is read only to set the address used in link previews when deployed on Vercel; it falls back to a default when unset.

### Troubleshooting
- **Port 3000 is busy:** run `pnpm dev -p 3001` and open http://localhost:3001.
- **A guide shows "not found" after you added it:** check that the file is in `.v0-cms/services/` and ends in `.md`, then run `pnpm build` and read the error it prints.
- **Build fails with a schema error:** the message names the field. Check it against `lib/service-schema.ts`.
- **Reading aloud is silent or uses an English voice for Filipino:** the browser has no Filipino voice installed. Use Microsoft Edge on Windows, or add a Filipino voice in your device's text-to-speech settings.
- **Settings look wrong after testing:** clear the site's data in the browser, or use **Reset** in the accessibility settings.

---

## Editing content

Each guide is a Markdown file with fields at the top. The full list and the rules are in `lib/service-schema.ts`.

Rules for guide content:

- Write requirements, fees and steps only from an official source, and list that source under `sources`.
- Set `checked` (as `'YYYY-MM-DD'`) only on the day you actually check the guide.
- Set `verification` to `verified`, `needs-confirmation` or `not-verified`.
- If a detail is not confirmed, say so with `notice` and leave the detail out. Do not guess a fee or a requirement.
- Put news articles under `news`, never under `sources`.
- `simple` is the plain-language version. Write it only from the official details in the same file, and have a person compare the two.
- `channels` says how the service is completed: `online`, `portal`, `office` or `contact`.
- `phone` makes the main button a tap-to-call link, for example `'+63333331111,812'` (the comma waits, then dials the extension).
- `source` is the official website the main button opens. Links must start with `https://`.
- `prices` lists fixed amounts shown as large price tags. Only use amounts that also appear in the official fee text.
- `location` is used for local services.
- `keywords` are extra search words, such as old agency names or Filipino terms.
- Put the Filipino version of each field under `filipino`. Anything missing is shown in English.

Adding a new Markdown file creates its route automatically. Home-page featured services are set by `FEATURED_SLUGS` in `components/home-dashboard.tsx`.

---

## Where things are

| What | Where |
| --- | --- |
| Service guide content | `.v0-cms/services/*.md` |
| Rules for guide fields | `lib/service-schema.ts` |
| Loading guides and their pages | `lib/cms.ts`, `app/services/[slug]/page.tsx` |
| Words on the page (English and Filipino) | `components/klaro-copy.ts` |
| Home page | `components/home-dashboard.tsx` |
| Continue where you left off | `components/continue-card.tsx` |
| Service cards and directory | `components/service-card.tsx`, `components/service-directory.tsx` |
| Service guide page | `components/service-page.tsx`, `components/guide-sections.tsx` |
| Can do online / Office visit labels | `components/channel-tags.tsx` |
| Verification labels and sources panel | `components/verification.tsx` |
| Notes from the counter | `components/staff-notes.tsx`, `components/saved-notes.tsx` |
| Express your need (phrase board) | `components/communication-board.tsx` |
| Full-screen message for staff | `components/show-message.tsx` |
| My KlaroPH page | `components/my-klaro.tsx`, `components/my-klaro-store.ts` |
| Save button on a guide | `components/save-service.tsx` |
| Page frame, header and footer | `components/app-shell.tsx` |
| Sidebar navigation | `components/sidebar.tsx` |
| Make it yours (quick accessibility settings) | `components/quick-settings.tsx` |
| Settings state and saving | `components/hooks.ts`, `components/settings-provider.tsx` |
| Accessibility settings (page and panel) | `components/settings-controls.tsx`, `components/accessibility-panel.tsx`, `components/display-settings.tsx` |
| Language, theme and flag controls | `components/language-toggle.tsx`, `components/theme-toggle.tsx`, `components/flags.tsx` |
| Contrast modes, color filters, colors | `app/globals.css`, `components/contrast-filters.tsx` |
| Reading aloud | `components/speech-provider.tsx`, `components/read-aloud.tsx`, `components/select-to-speech.tsx` |
| Screen magnifier | `components/screen-magnifier.tsx` |
| Page not found | `app/not-found.tsx`, `components/not-found-message.tsx` |

---

## Accessibility notes for developers

- Use the existing color tokens (`--ui-*` and `--tone-*`) instead of fixed colors, so both light and dark themes and every contrast mode work. Text on a solid color fill uses `text-tone-on`.
- Do not rely on color alone. Pair every color with an icon and words.
- Icons inside buttons need an `aria-hidden="true"` attribute. Icon-only buttons need an `aria-label`.
- Any new dialog must use the shared `useDialog` helper in `components/hooks.ts`, so focus is kept inside and Escape closes it.
- Text must still fit at 200% size. Test at a phone width (about 390px).
- Reading aloud uses the browser's own voices. Do not add an outside speech service without checking the privacy rules first.

## Privacy

- No account, login, or password.
- No ID uploads. My KlaroPH does not store ID numbers, photos, disability information or other sensitive personal data.
- No analytics or tracking scripts.
- Everything a person enters (settings, checklists, saved services, document statuses) stays in their browser.
- The one exception is read aloud with natural voices: the text being read, including a typed Express message, is sent through the app's server to Microsoft's speech service to make the audio. It is not stored by the app.

## Testing before you push

Run `pnpm build`, then check in the browser:

- Each page in English and Filipino. Labels should change, not just the selector.
- 200% text at a phone width. Nothing should scroll sideways.
- Each contrast mode, each color filter and grayscale, in light and dark.
- Keyboard only: Tab through each page, open the accessibility controls and close them with Escape.
- Read aloud on a guide: Play, Pause, Resume, Stop, and navigating away while it reads.
- My KlaroPH: save a guide, mark documents, reload, then Clear and confirm everything is removed.
- Express your need: pick a topic, tap a phrase, Show to staff, close with Escape.
- Browser console: no errors.

## Known limitations

- Read aloud depends on the voices installed on the device. Some devices have no Filipino voice.
- Guides are only as current as their `checked` date. Re-check them against the official sources regularly.
- Barangay Clearance requirements and fees are not confirmed by the barangay. Always ask the office.
- The app does not translate every guide into Filipino. Missing translations are shown in English and marked as such.

## Acknowledgements

Built for a hackathon. Service information comes from the official sources linked in each guide. KlaroPH is not affiliated with the Philippine Statistics Authority, PhilHealth, the Land Transportation Office, or Barangay San Juan.

# Klaro

**Your e-Gov, made clear.** Klaro helps citizens in the Philippines find government services, understand what to prepare, and show staff what they need. It works in English and Filipino and includes contrast, text size, magnifier and read-aloud options.

Klaro does not issue documents or submit applications. It points people to the official office or website.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer and [pnpm](https://pnpm.io).

```bash
pnpm install   # download the packages (first time only)
pnpm dev       # start the app at http://localhost:3000
pnpm build     # check that everything compiles before you push
```

## Where things are

| What | Where |
| --- | --- |
| Service guides (the content) | `.v0-cms/services/*.md`, one file per service |
| Rules for what a guide may contain | `lib/service-schema.ts` |
| Words on the page, in English and Filipino | `components/klaro-copy.ts` |
| Main page layout | `components/klaro-dashboard.tsx` |
| Service guide pop-up | `components/service-dialog.tsx` and `components/service-details.tsx` |
| Display options bar | `components/accessibility-toolbar.tsx` |
| Full-screen "Show to staff" message | `components/show-message.tsx` |
| Saved settings, read aloud, dialogs | `components/hooks.ts` |

## Editing a service guide

Each guide is a Markdown file with fields at the top. The important rules:

- Only write requirements, fees and steps that you checked on an official source, and list that source under `sources`.
- Update `checked` (as `'YYYY-MM-DD'`) every time you re-check a guide.
- `simple` is the plain-language version. Write it only from the official details in the same file, and have a person compare the two.
- `notice` shows a yellow warning box. Use it when local details still need confirming.
- `channels` says how the service is completed: `online`, `portal`, `office` or `contact`.
- `phone` makes the main button a tap-to-call link. Write it like `'+63333331111,812'` (the comma waits, then dials the extension).
- `keywords` are extra search words, such as old agency names (NSO) or Filipino terms.
- Put the Filipino version of each field under `filipino`. Anything missing there is shown in English.

Links must start with `https://`, or the build will fail.

A guide can be opened directly with a link like `https://<your-site>/#guide/birth-certificate` (the file name without `.md`).

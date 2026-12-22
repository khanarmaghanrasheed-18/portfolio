# portfolio

My portfolio, built as a chat. The visitor's questions are already written, and scrolling asks the next one.

- `/` is the chat
- `/projects` is the same projects in a plain grid

Astro, TypeScript, plain CSS. Static output, no UI framework.

## Setup

Needs Node.js 22.23.4 or newer.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # type-checks, then writes dist/
npm run preview   # serves dist/
```

The chat remembers where you were for as long as the tab is open. To watch it from the start again, open it in a new tab.

## Editing the words

All the copy is in `src/content/`:

| File | What's in it |
| --- | --- |
| `transcript.ts` | The conversation |
| `projects.ts` | The project cards, used by both pages |
| `links.ts` | Name, email, GitHub, LinkedIn, CV |
| `site.ts` | Header labels, input placeholder, page description |

Each exchange in `transcript.ts` looks like this:

```ts
{
  visitor: 'what have you built?',
  verbs: ['Rummaging', 'Dusting things off'], // shown one after the other
  reply: ["three I'd happily be questioned on:"], // one string per paragraph
  cards: ['society-os', 'haq', 'dataset-explorer'], // optional
}
```

Add, remove or reorder entries and the chat follows. A project with an empty `links` list simply shows no links.

Timing and scroll distances are the constants at the top of `src/scripts/chat.ts`.

## CV

The site serves `public/cv.pdf`. Its source is `cv/cv.html`. To update it, edit that file, open it in Chrome, and print to PDF (A4, no margins, background graphics on) over `public/cv.pdf`. If the PDF is missing, every CV link disappears.

## Deploy

The site is static, so on Vercel the defaults work: import the repository and deploy. Build command `npm run build`, output directory `dist`.

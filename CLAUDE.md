# Portfolio

A portfolio that looks and behaves like a chat, where the "assistant" is Khan Armaghan Rasheed. Readers are recruiters with little time.

## Commands

- `npm run dev`: dev server on port 4321
- `npm run build`: type-check and build. Must pass before committing.

## Rules

Content
- All copy lives in `src/content/`, never in components.
- Transcript wording is the owner's. Ask before changing it.
- Never invent links, numbers or claims about the owner. Ask if something is missing.
- A project shows only links that open for someone who is logged out. No dead buttons.

Stack
- Astro, TypeScript, plain CSS, vanilla JS. No UI framework. Static output on Vercel.

Chat
- Native scrolling only. Never lock or hijack it.
- Each exchange: visitor bubble, thinking status, reply word by word, then cards.
- Each thinking verb shows for 1.2 s. Replies stream at about 40 words per second and never take longer than 4 s.
- Scrolling ahead mid-reply finishes that reply at once and moves on.
- Follow new text only when the visitor is already at the bottom.
- Coming back to `/` restores the conversation and scroll position. No replay.
- No sound.

Look
- Near-black background, one accent (`--accent`, `#d97757`), Inter for text, mono for small labels.
- Its own identity: no logo or name from Claude, ChatGPT or any other product.

Accessibility
- The full transcript is in the HTML at build time and readable without JS.
- `prefers-reduced-motion` shows everything at once.
- Screen readers get complete messages, not word-by-word updates.
- Works at 375px wide with no horizontal scroll.
- Lighthouse mobile: Performance and Accessibility at 95 or above.

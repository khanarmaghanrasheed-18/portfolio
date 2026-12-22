/**
 * Replays the transcript that is already in the page.
 *
 * Scrolling is always the browser's own. The page keeps a short strip of empty
 * space (the "runway") under the conversation, and scrolling into it is what
 * sends the next message.
 */

// Timing, in milliseconds
const START_DELAY = 400;
const BUBBLE_PAUSE = 350;
const VERB_TIME = 1200; // each verb of the thinking status
const WORDS_PER_SECOND = 40;
const MAX_STREAM = 4000;
const WORD_FADE = 160;
const CARD_STAGGER = 140;

// Scrolling, in pixels
const RUNWAY = 120; // how far past the end of the conversation the page can go
const PULL = 24; // how far into the runway sends the next message
const NEAR_BOTTOM = 60; // still counts as "at the bottom" for following new text
const FAST_SCROLL = 600; // one uninterrupted scroll this long skips ahead mid-reply
const SCROLL_PAUSE = 150; // ms without input that separates one scroll from the next

const STORAGE_KEY = 'chat';

declare global {
  interface Window {
    chatReady?: boolean;
  }
}

interface Saved {
  shown: number;
  y: number;
}

/** One exchange being played. Skipping makes every wait resolve at once. */
class Run {
  skipped = false;
  private wake?: () => void;

  constructor(readonly gesture: number) {}

  wait(ms: number): Promise<void> {
    if (this.skipped) return Promise.resolve();
    return new Promise((resolve) => {
      const timer = setTimeout(resolve, ms);
      this.wake = () => {
        clearTimeout(timer);
        resolve();
      };
    });
  }

  /** Calls `frame` on every animation frame until it returns false. */
  frames(frame: (elapsed: number) => boolean): Promise<void> {
    if (this.skipped) return Promise.resolve();
    return new Promise((resolve) => {
      const start = performance.now();
      const tick = () => {
        if (this.skipped) return;
        if (frame(performance.now() - start)) requestAnimationFrame(tick);
        else resolve();
      };
      this.wake = resolve;
      requestAnimationFrame(tick);
    });
  }

  skip() {
    this.skipped = true;
    this.wake?.();
  }
}

export function startChat() {
  window.chatReady = true;
  if (!document.documentElement.classList.contains('live')) return;

  const find = <T extends HTMLElement>(name: string) => document.querySelector<T>(`[data-${name}]`)!;
  const list = find('exchanges');
  const runway = find('runway');
  const showAllButton = find<HTMLButtonElement>('show-all');
  const announcer = find('announcer');
  const thinkingTemplate = find<HTMLTemplateElement>('thinking');
  const exchanges = [...list.querySelectorAll<HTMLElement>('[data-exchange]')];

  let shown = 0;
  let run: Run | undefined;

  // ---------------------------------------------------------------- geometry

  let endY = 0; // scroll position where the conversation ends just above the input bar
  let restY = 0; // where the visitor last came to rest inside the runway

  const hasMore = () => shown < exchanges.length;

  function measure() {
    const contentBottom = runway.getBoundingClientRect().top + scrollY;
    endY = Math.max(0, contentBottom - innerHeight);
    const furthest = Math.max(endY, restY) + (hasMore() || run ? RUNWAY : 0);
    // Never shorter than where the visitor already is, or the browser would yank them up.
    const height = Math.max(furthest, scrollY) + innerHeight - contentBottom;
    runway.style.height = `${Math.max(0, Math.ceil(height))}px`;
  }

  // --------------------------------------------------------------- following

  let atBottom = true;
  let following = false;
  let ownY = -1; // the last position we scrolled to ourselves

  function followTarget() {
    const current = exchanges[shown - 1];
    if (!current) return 0;
    // Don't push the start of a long reply off the top of the screen.
    const top = current.getBoundingClientRect().top + scrollY;
    const headerHeight = document.querySelector('.site-header')!.clientHeight;
    return Math.min(endY, Math.max(0, top - headerHeight - 16));
  }

  function follow() {
    if (following) return;
    following = true;
    let position = scrollY;
    let last = performance.now();
    const step = () => {
      const now = performance.now();
      const elapsed = now - last;
      last = now;
      if (!atBottom) {
        following = false;
        return;
      }
      if (now - lastInput < SCROLL_PAUSE) {
        // The visitor is scrolling. Stay out of the way.
        position = scrollY;
        requestAnimationFrame(step);
        return;
      }
      const target = followTarget();
      if (target - position < 0.5) {
        following = false;
        return;
      }
      position += (target - position) * (1 - Math.exp(-elapsed / 90));
      if (target - position < 0.5) position = target;
      ownY = position;
      scrollTo(0, position);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function grew() {
    measure();
    if (atBottom) follow();
  }

  // ------------------------------------------------------------ playing back

  function announce(exchange: HTMLElement) {
    announcer.textContent = [...exchange.querySelectorAll<HTMLElement>('.visitor, .me')]
      .map((message) => message.innerText.trim())
      .join(' ');
    setTimeout(() => (announcer.textContent = ''), 3000);
  }

  function complete(exchange: HTMLElement) {
    exchange.dataset.state = 'done';
    exchange.querySelector('.thinking')?.remove();
    for (const block of exchange.querySelectorAll<HTMLElement>('[data-text]')) {
      block.textContent = block.dataset.text!;
      delete block.dataset.text;
      block.removeAttribute('aria-hidden');
    }
    for (const part of exchange.querySelectorAll<HTMLElement>('[data-waiting]')) {
      delete part.dataset.waiting;
    }
  }

  async function think(exchange: HTMLElement, current: Run) {
    const verbs: string[] = JSON.parse(exchange.dataset.verbs!);
    const thinking = thinkingTemplate.content.firstElementChild!.cloneNode(true) as HTMLElement;
    const label = thinking.querySelector('[data-verb]')!;
    exchange.querySelector('[data-reply]')!.before(thinking);
    exchange.dataset.state = 'thinking';
    for (const verb of verbs) {
      label.textContent = `${verb}…`;
      grew();
      await current.wait(VERB_TIME);
    }
    thinking.remove();
  }

  /** Hides the reply and returns the steps that bring it back, one word or link at a time. */
  function splitReply(exchange: HTMLElement) {
    const steps: (() => void)[] = [];
    for (const part of exchange.querySelectorAll<HTMLElement>('[data-words], [data-item]')) {
      part.dataset.waiting = '';
      if (part.dataset.words === undefined) {
        steps.push(() => delete part.dataset.waiting);
        continue;
      }
      const text = part.textContent!;
      part.dataset.text = text;
      part.textContent = '';
      // Screen readers get the finished message from the announcer instead.
      part.setAttribute('aria-hidden', 'true');
      for (const word of text.match(/\S+\s*/g) ?? []) {
        steps.push(() => {
          const span = document.createElement('span');
          span.className = 'word';
          span.textContent = word;
          part.append(span);
          delete part.dataset.waiting;
        });
      }
    }
    return steps;
  }

  async function stream(exchange: HTMLElement, current: Run) {
    if (current.skipped) return;
    const cards = [...exchange.querySelectorAll<HTMLElement>('[data-card]')];
    for (const card of cards) card.dataset.waiting = '';
    const steps = splitReply(exchange);
    exchange.dataset.state = 'streaming';
    const perMs = Math.max(WORDS_PER_SECOND / 1000, steps.length / (MAX_STREAM - WORD_FADE));
    let done = 0;
    await current.frames((elapsed) => {
      const due = Math.min(steps.length, Math.floor(elapsed * perMs) + 1);
      if (due > done) {
        while (done < due) steps[done++]();
        grew();
      }
      return done < steps.length;
    });
    await current.wait(WORD_FADE);
    for (const card of cards) {
      delete card.dataset.waiting;
      grew();
      await current.wait(CARD_STAGGER);
    }
  }

  async function play(index: number) {
    const exchange = exchanges[index];
    const current = new Run(gesture);
    run = current;
    travel.wheel = travel.scroll = 0;
    shown = index + 1;
    save();

    exchange.dataset.state = 'sent';
    grew();
    await current.wait(BUBBLE_PAUSE);
    await think(exchange, current);
    await stream(exchange, current);

    complete(exchange);
    announce(exchange);
    run = undefined;
    grew();
    if (!hasMore()) showAllButton.hidden = true;
    else if (current.skipped) play(shown);
    else advanceIfPulled();
  }

  function showAll() {
    shown = exchanges.length;
    run?.skip();
    exchanges.forEach(complete);
    showAllButton.hidden = true;
    atBottom = false;
    measure();
    save();
    list.focus({ preventScroll: true });
  }

  // --------------------------------------------------------------- scrolling

  // A "gesture" is one uninterrupted stretch of scrolling. The flick that sent
  // a message keeps coasting for a while, and that must not skip the reply.
  let gesture = 0;
  let lastInput = -Infinity;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;
  const travel = { wheel: 0, scroll: 0 };

  function input() {
    const now = performance.now();
    if (now - lastInput > SCROLL_PAUSE) newGesture();
    lastInput = now;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, SCROLL_PAUSE);
  }

  function newGesture() {
    gesture++;
    travel.wheel = travel.scroll = 0;
  }

  function settle() {
    if (!run) advanceIfPulled();
    // Whatever was left of the flick is spent; the next pull counts from here.
    if (run?.gesture === gesture) restY = scrollY;
    measure();
    if (atBottom) follow();
    save();
  }

  function advanceIfPulled() {
    if (!run && !hasMore()) return;
    if (scrollY < Math.max(endY, restY) + PULL) return;
    if (!run) {
      play(shown);
      return;
    }
    const coasting = run.gesture === gesture;
    if (coasting && Math.max(travel.wheel, travel.scroll) < FAST_SCROLL) return;
    run.skip();
  }

  let lastY = scrollY;

  addEventListener(
    'scroll',
    () => {
      const y = scrollY;
      const moved = y - lastY;
      lastY = y;
      if (Math.abs(y - ownY) < 1.5) return;
      input();
      if (moved < 0) {
        restY = Math.min(restY, y);
        if (y < endY - 4) atBottom = false;
      } else {
        travel.scroll += moved;
        if (y >= endY - NEAR_BOTTOM) atBottom = true;
      }
      advanceIfPulled();
    },
    { passive: true },
  );

  addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey) return; // pinch zoom
      input();
      const unit = event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? innerHeight : 1;
      travel.wheel += Math.max(0, event.deltaY * unit);
      advanceIfPulled();
    },
    { passive: true },
  );

  addEventListener('touchstart', newGesture, { passive: true });
  addEventListener('touchmove', input, { passive: true });
  addEventListener('resize', grew);
  showAllButton.addEventListener('click', showAll);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (event) => {
    if (event.matches) showAll();
  });

  // ------------------------------------------------- remembering the position

  function save() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ shown, y: scrollY } satisfies Saved));
    } catch {
      // Storage is blocked. The chat just starts over next time.
    }
  }

  function load(): Saved | undefined {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Saved | null;
      if (saved && saved.shown > 0) return saved;
    } catch {
      // Same as having nothing saved.
    }
  }

  history.scrollRestoration = 'manual';
  addEventListener('pagehide', save);

  const saved = load();
  if (saved) {
    shown = Math.min(saved.shown, exchanges.length);
    exchanges.slice(0, shown).forEach(complete);
    showAllButton.hidden = !hasMore();
    restY = saved.y;
    measure();
    ownY = saved.y;
    scrollTo(0, saved.y);
    atBottom = saved.y >= endY - NEAR_BOTTOM;
  } else {
    measure();
    setTimeout(() => {
      if (!shown) play(0);
    }, START_DELAY);
  }
  document.fonts.ready.then(measure);
}

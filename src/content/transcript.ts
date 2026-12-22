import type { LinkId } from './links';
import type { ProjectId } from './projects';

/**
 * The conversation, in order. Each entry is one exchange:
 * - visitor: the bubble on the right
 * - verbs:   the thinking status; two verbs are shown one after the other
 * - reply:   one string per paragraph, or { links: [...] } for a row of profile links
 * - cards:   project cards that fade in after the reply
 */
export interface Exchange {
  visitor: string;
  verbs: string[];
  reply: (string | { links: LinkId[] })[];
  cards?: ProjectId[];
}

export const transcript: Exchange[] = [
  {
    visitor: "what's this? I expected a better UI",
    verbs: ['Bracing', 'Composing myself'],
    reply: [
      'fair.',
      "you've probably opened a lot of portfolios today. mine is a chat window.",
      "I figured you'd have questions, so I went ahead and typed them for you.",
    ],
  },
  {
    visitor: "wait, I didn't type that",
    verbs: ['Looking innocent'],
    reply: [
      "I know. you're doing great though.",
      "keep scrolling, you're about to ask something really insightful.",
    ],
  },
  {
    visitor: 'ok, who are you?',
    verbs: ['Introspecting'],
    reply: [
      "I'm Khan Armaghan Rasheed, a CS student at FAST-NUCES in Islamabad, class of 2029.",
      "I build things around AI models: tools they can call, backends they sit on, and the checks that catch them when they're wrong.",
      "also, to be clear, I'm a real person. the loading messages are just for atmosphere.",
    ],
  },
  {
    visitor: 'what have you built?',
    verbs: ['Rummaging', 'Dusting things off'],
    reply: ["three I'd happily be questioned on:"],
    cards: ['society-os', 'haq', 'dataset-explorer'],
  },
  {
    visitor: 'which one taught you the most?',
    verbs: ['Reminiscing'],
    reply: [
      "Dataset Explorer. I built the tools first, then realised I didn't really know what happens after a model picks one.",
      'so I tried writing my own client to find out. slower than reading about it, but it stuck.',
    ],
  },
  {
    visitor: 'any real work experience?',
    verbs: ['Fetching receipts'],
    reply: [
      'yes, an ML internship at FlyRank AI. my capstone looked at pages on the same site that compete with each other in search.',
      "I started with clustering, and ended up with a simple overlap baseline tested on clients it hadn't seen.",
      "it ranks pairs for a human to review. it doesn't pretend to make the decision.",
    ],
  },
  {
    visitor: 'what are you bad at?',
    verbs: ['Stalling', 'Still stalling'],
    reply: [
      "I'm forgetful. and when something doesn't interest me, I get lazy about it.",
      "the good news is you've just scrolled past the things that do interest me.",
    ],
  },
  {
    visitor: 'how do I reach you?',
    verbs: ['Smoothing my hair'],
    reply: [
      { links: ['email', 'github', 'linkedin', 'cv'] },
      "you've asked excellent questions, by the way. the next one you'll have to type yourself.",
    ],
  },
];

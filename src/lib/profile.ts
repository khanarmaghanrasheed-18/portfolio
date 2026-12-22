import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { profileLinks, type LinkId, type ProfileLink } from '../content/links';

const hasCv = existsSync(join(process.cwd(), 'public', 'cv.pdf'));

export interface ResolvedLink extends ProfileLink {
  id: LinkId;
  external: boolean;
}

/** Looks up links by id and drops the CV when there is no file behind it. */
export function linksFor(ids: LinkId[]): ResolvedLink[] {
  return ids
    .filter((id) => id !== 'cv' || hasCv)
    .map((id) => ({ id, ...profileLinks[id], external: id !== 'email' }));
}

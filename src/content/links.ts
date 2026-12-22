export type LinkId = 'email' | 'github' | 'linkedin' | 'cv';

export interface ProfileLink {
  label: string;
  href: string;
}

export const person = {
  name: 'Khan Armaghan Rasheed',
  initials: 'KAR',
};

/** The CV link only appears once public/cv.pdf exists (see src/lib/profile.ts). */
export const profileLinks: Record<LinkId, ProfileLink> = {
  email: { label: 'khanarmaghanrasheed@gmail.com', href: 'mailto:khanarmaghanrasheed@gmail.com' },
  github: { label: 'GitHub', href: 'https://github.com/khanarmaghanrasheed-18' },
  linkedin: { label: 'LinkedIn', href: 'https://www.linkedin.com/in/khan-armaghan-rasheed-7997a6398/' },
  cv: { label: 'CV', href: '/cv.pdf' },
};

export type Era = 1995 | 2005 | 2015 | 2026;
export const ERAS: readonly Era[] = [1995, 2005, 2015, 2026];

export interface EraMeta {
  year: Era;
  name: string;
  os: string;
  blurb: string;
  accent: string;
  /** Height in px reserved by the taskbar / dock on desktop. */
  taskbar: number;
}

export const ERA_META: Record<Era, EraMeta> = {
  1995: { year: 1995, name: "The Dial-Up Age", os: "WinNine 95", blurb: "Beige boxes, screeching modems and homepages built by hand.", accent: "#000080", taskbar: 30 },
  2005: { year: 2005, name: "The Web 2.0 Boom", os: "Luna Desktop", blurb: "Glossy buttons, blogs, forums and the first viral videos.", accent: "#2b6fe0", taskbar: 34 },
  2015: { year: 2015, name: "The Social Era", os: "Flat OS", blurb: "Feeds, filters, flat design and a phone in every pocket.", accent: "#1da1f2", taskbar: 52 },
  2026: { year: 2026, name: "The Assistant Age", os: "Aether", blurb: "Ambient, assisted and always on. Quietly futuristic.", accent: "#7c8cff", taskbar: 76 },
};

export function isEra(v: unknown): v is Era {
  return v === 1995 || v === 2005 || v === 2015 || v === 2026;
}
export const MOBILE_BREAKPOINT = 768;

import type { Era } from "./eras";

export interface AppDef {
  id: string;
  era: Era;
  title: string;
  /** Default window size on desktop. */
  w: number;
  h: number;
  /** Not shown on the desktop or Start menu until discovered. */
  hidden?: boolean;
}

export const APPS: readonly AppDef[] = [
  { id: "browser95", era: 1995, title: "Web Navigator", w: 720, h: 500 },
  { id: "dialup", era: 1995, title: "Dial-up Networking", w: 380, h: 330 },
  { id: "guestbook", era: 1995, title: "Cyber Guestbook", w: 480, h: 460 },
  { id: "notepad", era: 1995, title: "Notepad", w: 460, h: 380 },
  { id: "mines", era: 1995, title: "Mine Sweeper", w: 330, h: 440 },
  { id: "archive95", era: 1995, title: "My Discoveries", w: 560, h: 470 },
  { id: "dos", era: 1995, title: "MS-DOS Prompt", w: 560, h: 340, hidden: true },

  { id: "videos05", era: 2005, title: "ClipVault", w: 820, h: 560 },
  { id: "blog05", era: 2005, title: "Static Dreams Blog", w: 720, h: 540 },
  { id: "music05", era: 2005, title: "WaveAmp", w: 420, h: 440 },
  { id: "forum05", era: 2005, title: "BoardZone Forums", w: 740, h: 520 },
  { id: "profile05", era: 2005, title: "MySpot Profile", w: 700, h: 560 },
  { id: "archive05", era: 2005, title: "My Discoveries", w: 600, h: 500 },

  { id: "feed15", era: 2015, title: "Loop", w: 520, h: 620 },
  { id: "photos15", era: 2015, title: "Lumen", w: 700, h: 600 },
  { id: "video15", era: 2015, title: "Playlist", w: 860, h: 580 },
  { id: "trending15", era: 2015, title: "Pulse", w: 560, h: 580 },
  { id: "archive15", era: 2015, title: "Discoveries", w: 640, h: 540 },

  { id: "assistant26", era: 2026, title: "Atlas", w: 620, h: 640 },
  { id: "browser26", era: 2026, title: "Orbit", w: 900, h: 600 },
  { id: "stream26", era: 2026, title: "Reel", w: 900, h: 620 },
  { id: "archive26", era: 2026, title: "Digital Archive", w: 760, h: 600 },
];

const BY_ID = new Map(APPS.map((a) => [a.id, a] as const));
export const getApp = (id: string): AppDef | undefined => BY_ID.get(id);
export const appsForEra = (era: Era, includeHidden = false): AppDef[] => APPS.filter((a) => a.era === era && (includeHidden || !a.hidden));
export const archiveIdFor = (era: Era): string => ({ 1995: "archive95", 2005: "archive05", 2015: "archive15", 2026: "archive26" })[era];

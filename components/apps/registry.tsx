"use client";
import type { ComponentType } from "react";
import type { Era } from "@/lib/eras";
import { Archive } from "./Archive";
import { Dialup, Dos, Guestbook, Mines, Notepad } from "./Apps95";
import { Browser95 } from "./Browser95";
import { Blog, ClipVault, Forum, Profile, WaveAmp } from "./Apps05";
import { Feed, Photos, Trending, VideoPlatform } from "./Apps15";
import { Assistant, Browser26, Streaming } from "./Apps26";

const MAP: Record<string, ComponentType<{ era: Era }>> = {
  browser95: Browser95, dialup: Dialup, guestbook: Guestbook, notepad: Notepad, mines: Mines, dos: Dos,
  videos05: ClipVault, blog05: Blog, music05: WaveAmp, forum05: Forum, profile05: Profile,
  feed15: Feed, photos15: Photos, video15: VideoPlatform, trending15: Trending,
  assistant26: Assistant, browser26: Browser26, stream26: Streaming,
  archive95: Archive, archive05: Archive, archive15: Archive, archive26: Archive,
};

export function AppView({ id, era }: { id: string; era: Era }) {
  const C = MAP[id];
  return C ? <C era={era} /> : null;
}

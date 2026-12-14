export const introCuts = {
  "trim-the-pauses": { name: "Trim the Pauses", description: "Shorter pauses after the portrait leaves, after hiroo forms, and before the title rises." },
  "one-wonder-landing": { name: "One Wonder Landing", description: "The portrait clears both sides of the o in Wonder with a single landing." },
  "overlapping-exit": { name: "Overlap the Exit", description: "The remaining letters start gathering while the portrait is still arcing away." },
  "one-pass-reorder": { name: "One-Pass Reorder", description: "The five letters move straight into Two Lanes from their spots in the sentence." },
  "shared-fade": { name: "Shared Fade", description: "The bio and Selected work fade in together as Hiroo finishes rising." },
} as const;

export type IntroCut = keyof typeof introCuts;

export const homeIntroCuts: readonly IntroCut[] = ["one-wonder-landing", "overlapping-exit", "shared-fade"];

export function isIntroCut(choice: string): choice is IntroCut {
  return Object.prototype.hasOwnProperty.call(introCuts, choice);
}

import { workAssets } from "../sections/Work/Values";
import type { Gesture } from "./robot3D";

// Match the order of the five project tokens and Work cards.
const reactions: [Gesture, string, string][] = [
  ["scan", "QR", "#fff170"],
  ["pulse", "DENT", "#67ffcf"],
  ["ticket", "POS", "#ffbc6c"],
  ["party", "RSVP", "#ff9dd9"],
  ["code", "INGEN", "#a7beff"],
];
export const projectReactions = Object.fromEntries(
  workAssets.map(({ host }, i) => [host, reactions[i]]),
);

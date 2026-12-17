import { loadPlayer } from "@/arcade/loadPlayer";
import { startStage } from "../robotStage";
let scene;
let stage;
export function updateScene(next, move) {
  scene = next;
  if (!stage) {
    stage = startStage({ demoId: "demo", getScene: () => scene });
    loadPlayer();
  }
  stage.settings();
  if (move) stage.act(move);
}

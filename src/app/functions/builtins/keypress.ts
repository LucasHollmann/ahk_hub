import type { FunctionMeta } from "../types";
import { comboSegmentsForHold, comboToSendTarget, quoteAhkString } from "../ahk";

const NAME = "KeyPress";

/**
 * A full tap (press and release) is just AHK's own Send syntax (`^c`, `{Enter}`...). Holding
 * or releasing only half of it needs the explicit `{Name down}`/`{Name up}` form instead, in
 * press order for "down" and reverse order for "up" — the modifier releases after the key it
 * modifies.
 */
function buildSendArg(combo: string, action: string): string {
  if (action !== "down" && action !== "up") return comboToSendTarget(combo);
  const segments = comboSegmentsForHold(combo);
  const ordered = action === "down" ? segments : [...segments].reverse();
  return ordered.map((segment) => `{${segment} ${action}}`).join("");
}

export const meta: FunctionMeta = {
  id: "keyPress",
  name: NAME,
  category: "input",
  description:
    "Envia uma combinação de teclas (modificador + tecla). Pode também apenas pressionar ou apenas soltar, para deixar a tecla segurada entre dois passos.",
  params: [
    { key: "combo", label: "Tecla", type: "keyCombo" },
    {
      key: "action",
      label: "Ação",
      type: "select",
      optional: true,
      options: [
        { value: "press", label: "Toque (pressiona e solta)" },
        { value: "down", label: "Segurar (só pressiona)" },
        { value: "up", label: "Soltar (só libera)" },
      ],
    },
  ],
  usableDirectly: true,
  toAhkCall: (values) =>
    `Send(${quoteAhkString(buildSendArg(String(values.combo ?? ""), String(values.action ?? "")))})`,
};

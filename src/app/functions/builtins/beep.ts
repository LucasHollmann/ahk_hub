import type { FunctionMeta } from "../types";

const NAME = "Beep";

export const meta: FunctionMeta = {
  id: "beep",
  name: NAME,
  category: "ui",
  description: "Toca um som curto (bipe) como feedback sonoro.",
  params: [
    { key: "frequency", label: "Frequência (Hz, opcional — padrão 523)", type: "number", optional: true },
    { key: "duration", label: "Duração (ms, opcional — padrão 150)", type: "number", optional: true },
  ],
  usableDirectly: true,
  toAhkCall: (values) => {
    const frequency = Number(values.frequency ?? 0);
    const duration = Number(values.duration ?? 0);
    return `SoundBeep(${frequency > 0 ? frequency : 523}, ${duration > 0 ? duration : 150})`;
  },
};

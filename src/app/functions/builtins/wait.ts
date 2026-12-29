import type { FunctionMeta } from "../types";

const NAME = "Esperar";

export const meta: FunctionMeta = {
  id: "wait",
  name: NAME,
  category: "system",
  description: "Aguarda um tempo determinado (em milissegundos) antes de continuar.",
  params: [{ key: "ms", label: "Tempo (ms)", type: "number" }],
  usableDirectly: false,
  toAhkCall: (values) => `Sleep(${Number(values.ms ?? 0)})`,
};
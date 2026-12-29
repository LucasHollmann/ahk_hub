import type { FunctionMeta } from "../types";
import { quoteAhkString } from "../ahk";

const NAME = "Abrir";

export const meta: FunctionMeta = {
  id: "open",
  name: NAME,
  category: "system",
  description: "Abre um programa, arquivo ou link.",
  params: [{ key: "path", label: "Caminho ou link", type: "text" }],
  usableDirectly: true,
  toAhkCall: (values) => `Run(${quoteAhkString(String(values.path ?? ""))})`,
};

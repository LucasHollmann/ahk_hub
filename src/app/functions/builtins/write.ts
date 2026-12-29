import type { FunctionMeta } from "../types";
import { escapeForSend, quoteAhkString } from "../ahk";

const NAME = "Escrever";

export const meta: FunctionMeta = {
  id: "write",
  name: NAME,
  category: "input",
  description: "Digita um texto definido automaticamente.",
  params: [{ key: "text", label: "Texto", type: "text", sendEscape: true }],
  usableDirectly: true,
  toAhkCall: (values) => `Send(${quoteAhkString(escapeForSend(String(values.text ?? "")))})`,
};

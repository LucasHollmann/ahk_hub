import type { FunctionMeta } from "../types";
import { quoteAhkString } from "../ahk";

const NAME = "Exibir Mensagem";

export const meta: FunctionMeta = {
  id: "showMessage",
  name: NAME,
  category: "system",
  description: "Mostra um popup com um texto na tela.",
  params: [{ key: "text", label: "Texto", type: "text" }],
  usableDirectly: true,
  toAhkCall: (values) => `MsgBox(${quoteAhkString(String(values.text ?? ""))})`,
};

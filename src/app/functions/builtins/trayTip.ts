import type { FunctionMeta } from "../types";
import { quoteAhkString } from "../ahk";

const NAME = "Notificação";

export const meta: FunctionMeta = {
  id: "trayTip",
  name: NAME,
  category: "ui",
  description: "Mostra uma notificação do Windows (balão perto da bandeja do sistema).",
  params: [
    { key: "title", label: "Título", type: "text" },
    { key: "text", label: "Texto", type: "text" },
  ],
  usableDirectly: true,
  toAhkCall: (values) =>
    `TrayTip(${quoteAhkString(String(values.text ?? ""))}, ${quoteAhkString(String(values.title ?? ""))})`,
};

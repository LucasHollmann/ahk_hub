import type { FunctionMeta } from "../types";
import { quoteAhkString } from "../ahk";

const NAME = "Ativar Janela";

export const meta: FunctionMeta = {
  id: "activateWindow",
  name: NAME,
  category: "window",
  description: "Ativa (foca) uma janela pelo título, podendo excluir janelas com um texto específico.",
  params: [
    { key: "title", label: "Título da janela", type: "text" },
    {
      key: "excludeTitle",
      label: "Texto que a janela NÃO deve conter",
      type: "text",
      optional: true,
    },
  ],
  usableDirectly: true,
  toAhkCall: (values) =>
    `WinActivate(${quoteAhkString(String(values.title ?? ""))}, , ${quoteAhkString(
      String(values.excludeTitle ?? "")
    )})`,
};

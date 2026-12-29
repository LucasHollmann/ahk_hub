import type { FunctionMeta, ParamValues } from "./types";
import type { RemappingTrigger } from "../components/types";
import { comboToHotkey, comboToKeyWaitName, isMouseWheelHotkey } from "./ahk";

/**
 * Builds the AHK text to append for a single quick-created remapping: the function's
 * declaration (only when it isn't already present in `code`, so creating several remappings
 * that use the same builtin doesn't redeclare it, and only when the builtin actually needs
 * one — most map directly to a real AHK command/function) followed by the hotkey itself.
 */
export function buildQuickRemapSnippet(
  code: string,
  from: string,
  trigger: RemappingTrigger,
  meta: FunctionMeta,
  paramValues: ParamValues
): string {
  const callExpr = meta.toAhkCall ? meta.toAhkCall(paramValues) : `${meta.name}()`;
  const hotkey = comboToHotkey(from);

  const hotkeyLines: string[] = [];
  if (isMouseWheelHotkey(from)) {
    hotkeyLines.push(`${hotkey}::${callExpr}`);
  } else if (trigger === "up") {
    hotkeyLines.push(`${hotkey} Up::${callExpr}`);
  } else if (trigger === "down") {
    hotkeyLines.push(
      `${hotkey}::`,
      "{",
      `    ${callExpr}`,
      `    KeyWait "${comboToKeyWaitName(from)}"`,
      "}"
    );
  } else {
    hotkeyLines.push(`${hotkey}::${callExpr}`);
  }

  const blocks: string[] = [];

  if (meta.toAhkDeclaration) {
    const declaration = meta.toAhkDeclaration();
    const declarationHead = declaration.split("\n")[0];
    if (!code.includes(declarationHead)) blocks.push(declaration);
  }

  blocks.push(hotkeyLines.join("\n"));

  return blocks.join("\n\n");
}

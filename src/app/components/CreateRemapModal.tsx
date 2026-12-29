"use client";

import { useState } from "react";
import KeyComboPicker from "./sections/KeyComboPicker";
import ParamsFields from "./sections/ParamsFields";
import FunctionPicker, { type FunctionPickerItem } from "./sections/FunctionPicker";
import { BUILTIN_FUNCTIONS } from "../functions/builtins";
import {
  areParamsFilled,
  defaultParamValues,
  tFunctionCategoryLabel,
  tFunctionDescription,
  tFunctionName,
  type FunctionMeta,
  type ParamValues,
} from "../functions/types";
import type { RemappingTrigger } from "./types";
import { useTranslation } from "../i18n/I18nContext";
import { isMouseWheelHotkey } from "../functions/ahk";

const DIRECT_BUILTIN_FUNCTIONS = BUILTIN_FUNCTIONS.filter((f) => f.usableDirectly);

type Props = {
  onClose: () => void;
  onCreate: (from: string, trigger: RemappingTrigger, meta: FunctionMeta, paramValues: ParamValues) => void;
};

export default function CreateRemapModal({ onClose, onCreate }: Props) {
  const { t } = useTranslation();
  const [from, setFrom] = useState("");
  const [trigger, setTrigger] = useState<RemappingTrigger>("full");
  const [toFunction, setToFunction] = useState("");
  const [paramValues, setParamValues] = useState<ParamValues>({});
  const [paramValuesFor, setParamValuesFor] = useState("");

  const selectedFunction = DIRECT_BUILTIN_FUNCTIONS.find((f) => f.name === toFunction);

  // Resets the param values whenever the selected function changes, following React's
  // "adjust state while rendering" pattern instead of an effect (avoids an extra render).
  if (paramValuesFor !== toFunction) {
    setParamValuesFor(toFunction);
    setParamValues(selectedFunction ? defaultParamValues(selectedFunction) : {});
  }

  const items: FunctionPickerItem[] = DIRECT_BUILTIN_FUNCTIONS.map((f) => ({
    value: f.name,
    label: tFunctionName(t, f),
    description: tFunctionDescription(t, f),
    group: tFunctionCategoryLabel(t, f.category),
  }));

  const paramsFilled = !selectedFunction || areParamsFilled(selectedFunction, paramValues);
  const canSubmit = Boolean(from) && Boolean(selectedFunction?.toAhkCall) && paramsFilled;

  function setParamValue(key: string, value: string | number | boolean) {
    setParamValues((prev) => ({ ...prev, [key]: value }));
  }

  function submit() {
    if (!selectedFunction || !canSubmit) return;
    onCreate(from, trigger, selectedFunction, paramValues);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50" onMouseDown={onClose}>
      <div
        className="bg-menu-dark rounded-lg shadow-lg flex flex-col max-h-[85vh] overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 className="shrink-0 px-4 pt-4 pb-3 border-b border-white/10 text-base font-semibold">
          {t("remappings.newTitle", "Novo remapeamento")}
        </h2>
        <div className="flex flex-col gap-3 p-4 min-h-0 overflow-y-auto">
          <div className="flex gap-2 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-sm">{t("remappings.sourceKey", "Tecla ou ação de origem")}</label>
              <KeyComboPicker resetSignal={0} onChange={setFrom} />
            </div>

            <span className="pb-2 opacity-60">→</span>

            <div className="flex flex-col gap-1">
              <label className="text-sm">{t("remappings.destFunction", "Função de destino")}</label>
              <FunctionPicker
                items={items}
                value={toFunction}
                onChange={setToFunction}
                placeholder={t("remappings.selectFunction", "Selecione uma função")}
                tone="target"
                className="w-56"
              />
            </div>
          </div>

          {isMouseWheelHotkey(from) ? (
            <span className="text-xs opacity-60">
              {t("remappings.mouseWheelTriggerHint", "Dispara ao girar a roda do mouse.")}
            </span>
          ) : (
            <div className="flex flex-col gap-1">
              <label className="text-sm">{t("remappings.triggerLabel", "Disparar")}</label>
              <div className="flex gap-1 bg-menu-secondary rounded-md p-0.5 text-xs w-fit">
                <button
                  type="button"
                  className={`px-2.5 py-1.5 rounded outline-none focus:outline-none cursor-pointer ${
                    trigger === "full" ? "bg-(--main) text-white" : "opacity-60"
                  }`}
                  onClick={() => setTrigger("full")}
                >
                  {t("remappings.triggerFull", "Padrão")}
                </button>
                <button
                  type="button"
                  className={`px-2.5 py-1.5 rounded outline-none focus:outline-none cursor-pointer ${
                    trigger === "down" ? "bg-(--main) text-white" : "opacity-60"
                  }`}
                  onClick={() => setTrigger("down")}
                >
                  {t("remappings.triggerDown", "Ao pressionar")}
                </button>
                <button
                  type="button"
                  className={`px-2.5 py-1.5 rounded outline-none focus:outline-none cursor-pointer ${
                    trigger === "up" ? "bg-(--main) text-white" : "opacity-60"
                  }`}
                  onClick={() => setTrigger("up")}
                >
                  {t("remappings.triggerUp", "Ao soltar")}
                </button>
              </div>
              {trigger === "down" && (
                <span className="text-xs opacity-60">
                  {t(
                    "remappings.triggerDownHint",
                    "Executa uma vez ao pressionar e só permite disparar de novo depois de soltar a tecla."
                  )}
                </span>
              )}
              {trigger === "full" && (
                <span className="text-xs opacity-60">
                  {t(
                    "remappings.triggerFullHint",
                    "Remapeamento padrão — dispara ao pressionar e pode repetir se a tecla ficar segurada."
                  )}
                </span>
              )}
            </div>
          )}

          {selectedFunction && selectedFunction.params.length > 0 && (
            <ParamsFields meta={selectedFunction} values={paramValues} onChange={setParamValue} resetSignal={0} />
          )}
        </div>

        <div className="shrink-0 flex gap-2 justify-end px-4 py-3 border-t border-white/10">
          <button className="button-secondary" onClick={onClose}>
            {t("remappings.cancel", "Cancelar")}
          </button>
          <button
            className="button-main disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={!canSubmit}
            onClick={submit}
          >
            {t("remappings.add", "Adicionar")}
          </button>
        </div>
      </div>
    </div>
  );
}

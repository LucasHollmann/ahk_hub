"use client";

import { useMemo, useState } from "react";
import ParamsFields from "./sections/ParamsFields";
import { FunctionPickerPopup, type FunctionPickerItem } from "./sections/FunctionPicker";
import { BUILTIN_FUNCTIONS } from "../functions/builtins";
import {
  areParamsFilled,
  defaultParamValues,
  tFunctionCategoryLabel,
  tFunctionDescription,
  tFunctionName,
  type ParamValues,
} from "../functions/types";
import { extractDeclaredFunctions } from "../functions/ahk";
import { useTranslation } from "../i18n/I18nContext";

type Props = {
  code: string;
  onClose: () => void;
  onCreate: (callExpr: string, declaration?: string) => void;
};

export default function CreateFunctionStepModal({ code, onClose, onCreate }: Props) {
  const { t } = useTranslation();
  const [target, setTarget] = useState("");
  const [paramValues, setParamValues] = useState<ParamValues>({});
  const [customArgs, setCustomArgs] = useState<Record<string, string>>({});
  const [paramsFor, setParamsFor] = useState("");

  const customFunctions = useMemo(() => extractDeclaredFunctions(code), [code]);

  const selectedBuiltin = target.startsWith("b:")
    ? BUILTIN_FUNCTIONS.find((f) => `b:${f.id}` === target)
    : undefined;
  const selectedCustom = target.startsWith("c:")
    ? customFunctions.find((f) => `c:${f.name}` === target)
    : undefined;

  // Resets param values whenever the selected target changes (React's "adjust state while
  // rendering" pattern, used instead of an effect to avoid an extra render).
  if (paramsFor !== target) {
    setParamsFor(target);
    setParamValues(selectedBuiltin ? defaultParamValues(selectedBuiltin) : {});
    setCustomArgs({});
  }

  const items: FunctionPickerItem[] = [
    ...BUILTIN_FUNCTIONS.map((f) => ({
      value: `b:${f.id}`,
      label: tFunctionName(t, f),
      description: tFunctionDescription(t, f),
      group: tFunctionCategoryLabel(t, f.category),
    })),
    ...customFunctions.map((f) => ({
      value: `c:${f.name}`,
      label: f.name,
      description: f.params.length > 0 ? f.params.join(", ") : undefined,
      group: t("remappings.groupCustom", "Personalizadas"),
    })),
  ];

  // No target picked yet: go straight to the function list instead of showing an
  // intermediate modal whose only content is a field that opens that same list.
  if (!target) {
    return <FunctionPickerPopup items={items} value={target} onSelect={setTarget} onClose={onClose} />;
  }

  const selectedLabel = selectedBuiltin ? tFunctionName(t, selectedBuiltin) : (selectedCustom?.name ?? "");
  const paramsFilled = !selectedBuiltin || areParamsFilled(selectedBuiltin, paramValues);
  const canSubmit = Boolean(selectedCustom) || (Boolean(selectedBuiltin?.toAhkCall) && paramsFilled);

  function setParamValue(key: string, value: string | number | boolean) {
    setParamValues((prev) => ({ ...prev, [key]: value }));
  }

  function setCustomArg(key: string, value: string) {
    setCustomArgs((prev) => ({ ...prev, [key]: value }));
  }

  function submit() {
    if (!canSubmit) return;
    const callExpr = selectedCustom
      ? `${selectedCustom.name}(${selectedCustom.params.map((p) => (customArgs[p] ?? "").trim()).join(", ")})`
      : selectedBuiltin?.toAhkCall
        ? selectedBuiltin.toAhkCall(paramValues)
        : null;
    if (!callExpr) return;
    onCreate(callExpr, selectedBuiltin?.toAhkDeclaration?.());
    onClose();
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50" onMouseDown={onClose}>
      <div
        className="bg-menu-dark rounded-lg shadow-lg flex flex-col max-h-[85vh] overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 className="shrink-0 px-4 pt-4 pb-3 border-b border-white/10 text-base font-semibold">
          {t("functions.newStepTitle", "Novo passo")}
        </h2>
        <div className="flex flex-col gap-3 p-4 min-h-0 overflow-y-auto">
          <div className="flex flex-col gap-1">
            <label className="text-sm">{t("functions.stepTargetLabel", "Função a chamar")}</label>
            <button
              type="button"
              className="picker-target px-3 py-2 h-10 text-sm font-semibold text-left outline-none cursor-pointer w-72 truncate"
              onClick={() => setTarget("")}
            >
              {selectedLabel}
            </button>
          </div>

          {selectedBuiltin && selectedBuiltin.params.length > 0 && (
            <ParamsFields meta={selectedBuiltin} values={paramValues} onChange={setParamValue} resetSignal={0} />
          )}

          {selectedCustom && selectedCustom.params.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="text-sm opacity-80">
                {t("functions.customArgsTitle", "Argumentos de {{name}}", { name: selectedCustom.name })}
              </span>
              {selectedCustom.params.map((p) => (
                <div key={p} className="flex flex-col gap-1">
                  <label className="text-xs opacity-70">{p}</label>
                  <input
                    className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none h-9 w-full text-sm"
                    value={customArgs[p] ?? ""}
                    onChange={(e) => setCustomArg(p, e.target.value)}
                    placeholder={t("functions.customArgPlaceholder", "expressão AHK, ex: \"texto\" ou 5")}
                  />
                </div>
              ))}
            </div>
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

"use client";

import { useState } from "react";
import { isValidAhkIdentifier } from "../functions/ahk";
import { useTranslation } from "../i18n/I18nContext";

type Props = {
  onClose: () => void;
  onCreate: (snippet: string) => void;
};

export default function CreateFunctionModal({ onClose, onCreate }: Props) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [params, setParams] = useState<string[]>([""]);

  const trimmedName = name.trim();
  const nameValid = isValidAhkIdentifier(trimmedName);
  const trimmedParams = params.map((p) => p.trim());
  const paramsValid = trimmedParams.every((p) => p === "" || isValidAhkIdentifier(p));
  const canSubmit = nameValid && paramsValid;

  function setParam(index: number, value: string) {
    setParams((prev) => prev.map((p, i) => (i === index ? value : p)));
  }

  function addParam() {
    setParams((prev) => [...prev, ""]);
  }

  function removeParam(index: number) {
    setParams((prev) => prev.filter((_, i) => i !== index));
  }

  function submit() {
    if (!canSubmit) return;
    const paramList = trimmedParams.filter(Boolean).join(", ");
    const snippet = [`${trimmedName}(${paramList}) {`, "    ", "}"].join("\n");
    onCreate(snippet);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50" onMouseDown={onClose}>
      <div
        className="bg-menu-dark rounded-lg shadow-lg flex flex-col max-h-[85vh] overflow-hidden w-[420px]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 className="shrink-0 px-4 pt-4 pb-3 border-b border-white/10 text-base font-semibold">
          {t("functions.newTitle", "Nova função")}
        </h2>
        <div className="flex flex-col gap-3 p-4 min-h-0 overflow-y-auto">
          <div className="flex flex-col gap-1">
            <label className="text-sm">{t("functions.nameLabel", "Nome da função")}</label>
            <input
              className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none h-9 w-full text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("functions.namePlaceholder", "MinhaFuncao")}
            />
            {trimmedName !== "" && !nameValid && (
              <span className="text-xs text-red-400">
                {t(
                  "functions.invalidName",
                  "Nome inválido — use apenas letras, números e _, sem começar com número."
                )}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm">{t("functions.paramsLabel", "Parâmetros")}</label>
            <div className="flex flex-col gap-1.5">
              {params.map((p, i) => (
                <div key={i} className="flex gap-1.5 items-center">
                  <input
                    className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none h-9 w-full text-sm"
                    value={p}
                    onChange={(e) => setParam(i, e.target.value)}
                    placeholder={t("functions.paramPlaceholder", "parâmetro {{n}}", { n: i + 1 })}
                  />
                  <button
                    type="button"
                    className="button-secondary button-compact px-2.5 py-1.5 text-xs shrink-0"
                    onClick={() => removeParam(i)}
                  >
                    {t("functions.removeParam", "Remover")}
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="button-secondary w-fit mt-1" onClick={addParam}>
              {t("functions.addParam", "Adicionar parâmetro")}
            </button>
          </div>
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

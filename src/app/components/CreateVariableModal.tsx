"use client";

import { useState } from "react";
import type { CoordinateLiteral, VariableInitialValue, VariableType } from "./types";
import {
  defaultVariableValue,
  formatVariableInitialLiteral,
  isValidAhkIdentifier,
  toCoordinateLiteral,
} from "../functions/ahk";
import { ArrayValueField, ValueField } from "./sections/VariablesSection";
import { CoordinateLiteralFields } from "./sections/CoordinateFields";
import { useTranslation } from "../i18n/I18nContext";

export type VariableScope = "none" | "global" | "static";

type Props = {
  onClose: () => void;
  onCreate: (snippet: string) => void;
  initialScope?: VariableScope;
};

export default function CreateVariableModal({ onClose, onCreate, initialScope = "global" }: Props) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [type, setType] = useState<VariableType>("text");
  const [initialValue, setInitialValue] = useState<VariableInitialValue>("");
  const [scope, setScope] = useState<VariableScope>(initialScope);

  const trimmedName = name.trim();
  const canSubmit = isValidAhkIdentifier(trimmedName);

  function submit() {
    if (!canSubmit) return;
    const prefix = scope === "none" ? "" : `${scope} `;
    const snippet = `${prefix}${trimmedName} := ${formatVariableInitialLiteral(type, initialValue)}`;
    onCreate(snippet);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50" onMouseDown={onClose}>
      <div
        className="bg-menu-dark rounded-lg shadow-lg flex flex-col w-full max-w-sm max-h-[85vh] overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 className="shrink-0 px-4 pt-4 pb-3 border-b border-white/10 text-base font-semibold">
          {t("variablesSection.newVariable", "Nova variável")}
        </h2>
        <div className="flex flex-col gap-3 p-4 min-h-0 overflow-y-auto">
          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-70">{t("variablesSection.nameLabel", "Nome")}</label>
            <input
              className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("variablesSection.namePlaceholder", "Ex: contador")}
              autoFocus
            />
            {trimmedName !== "" && !canSubmit && (
              <span className="text-xs text-red-400">
                {t(
                  "functionsSection.invalidName",
                  "Nome inválido: use apenas letras, números e _, sem começar com número."
                )}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-70">{t("variablesSection.scopeLabel", "Escopo")}</label>
            <div className="flex gap-1 bg-menu-secondary rounded-md p-0.5 text-xs w-fit">
              <button
                type="button"
                className={`px-2.5 py-1.5 rounded outline-none focus:outline-none cursor-pointer ${
                  scope === "none" ? "bg-(--main) text-white" : "opacity-60"
                }`}
                onClick={() => setScope("none")}
              >
                {t("variablesSection.scopeNone", "Nenhum")}
              </button>
              <button
                type="button"
                className={`px-2.5 py-1.5 rounded outline-none focus:outline-none cursor-pointer ${
                  scope === "global" ? "bg-(--main) text-white" : "opacity-60"
                }`}
                onClick={() => setScope("global")}
              >
                {t("variablesSection.scopeGlobal", "Global")}
              </button>
              <button
                type="button"
                className={`px-2.5 py-1.5 rounded outline-none focus:outline-none cursor-pointer ${
                  scope === "static" ? "bg-(--main) text-white" : "opacity-60"
                }`}
                onClick={() => setScope("static")}
              >
                {t("variablesSection.scopeStatic", "Static")}
              </button>
            </div>
            <span className="text-xs opacity-60">
              {scope === "none"
                ? t(
                    "variablesSection.scopeNoneHint",
                    "Sem palavra-chave: vira global se inserida fora de função, ou local (reiniciada a cada chamada) se inserida dentro de uma."
                  )
                : scope === "global"
                  ? t(
                      "variablesSection.scopeGlobalHint",
                      "Acessível em qualquer função do script, bastando declarar \"global\" nela também."
                    )
                  : t(
                      "variablesSection.scopeStaticHint",
                      "Local à função onde for declarada, mas mantém o valor entre chamadas."
                    )}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-70">{t("variablesSection.typeLabel", "Tipo")}</label>
            <select
              className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none cursor-pointer h-9 appearance-none"
              value={type}
              onChange={(e) => {
                const nextType = e.target.value as VariableType;
                setType(nextType);
                setInitialValue(defaultVariableValue(nextType));
              }}
            >
              <option value="text">{t("functionsSection.paramTypeText", "Texto")}</option>
              <option value="number">{t("functionsSection.paramTypeNumber", "Número")}</option>
              <option value="boolean">{t("functionsSection.paramTypeBoolean", "Booleano")}</option>
              <option value="array">{t("functionsSection.paramTypeArray", "Array")}</option>
              <option value="coordinate">
                {t("functionsSection.paramTypeCoordinate", "Coordenada na tela")}
              </option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-70">
              {type === "array"
                ? t("variablesSection.arrayItemsLabel", "Itens iniciais do array")
                : t("variablesSection.initialValueLabel", "Valor inicial")}
            </label>
            {type === "array" ? (
              <ArrayValueField
                items={Array.isArray(initialValue) ? initialValue : []}
                onChange={setInitialValue}
              />
            ) : type === "coordinate" ? (
              <CoordinateLiteralFields
                value={toCoordinateLiteral(initialValue)}
                onChange={(point: CoordinateLiteral) => setInitialValue(point)}
              />
            ) : (
              <ValueField
                type={type}
                value={initialValue as string | number | boolean}
                onChange={setInitialValue}
              />
            )}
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

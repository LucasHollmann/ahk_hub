"use client";

import { useState } from "react";
import ConditionsEditor from "./sections/ConditionsEditor";
import KeyComboPicker from "./sections/KeyComboPicker";
import { areConditionsReady, conditionsToAhkExpression } from "./sections/stepTypes";
import type { ConditionValue } from "./types";
import { comboToHotkey, isValidAhkIdentifier, quoteAhkString } from "../functions/ahk";
import { useTranslation } from "../i18n/I18nContext";

type LoopType = "infinite" | "count" | "while" | "for" | "parse" | "files" | "read" | "reg" | "interval";

type Props = {
  onClose: () => void;
  onCreate: (snippet: string) => void;
};

export default function CreateLoopModal({ onClose, onCreate }: Props) {
  const { t } = useTranslation();
  const [loopType, setLoopType] = useState<LoopType>("infinite");

  const [count, setCount] = useState("10");

  const [whileConditions, setWhileConditions] = useState<ConditionValue[]>([{ kind: "code", code: "" }]);

  const [forUseIndex, setForUseIndex] = useState(false);
  const [forIndexVar, setForIndexVar] = useState("indice");
  const [forValueVar, setForValueVar] = useState("item");
  const [forCollection, setForCollection] = useState("");

  const [parseString, setParseString] = useState("");
  const [parseDelimiters, setParseDelimiters] = useState("");
  const [parseOmitChars, setParseOmitChars] = useState("");

  const [filesPattern, setFilesPattern] = useState("");
  const [filesIncludeFiles, setFilesIncludeFiles] = useState(true);
  const [filesIncludeFolders, setFilesIncludeFolders] = useState(false);
  const [filesRecurse, setFilesRecurse] = useState(false);

  const [readInput, setReadInput] = useState("");
  const [readOutput, setReadOutput] = useState("");

  const [regKeyName, setRegKeyName] = useState("");
  const [regIncludeKeys, setRegIncludeKeys] = useState(true);
  const [regIncludeValues, setRegIncludeValues] = useState(true);
  const [regRecurse, setRegRecurse] = useState(false);

  const [intervalName, setIntervalName] = useState("MeuIntervalo");
  const [intervalMs, setIntervalMs] = useState("1000");
  const [intervalAddStop, setIntervalAddStop] = useState(true);
  const [intervalStopCombo, setIntervalStopCombo] = useState("");

  const canSubmit = (() => {
    switch (loopType) {
      case "infinite":
        return true;
      case "count":
        return count.trim() !== "";
      case "while":
        return areConditionsReady(whileConditions);
      case "for":
        return (
          forValueVar.trim() !== "" &&
          isValidAhkIdentifier(forValueVar.trim()) &&
          forCollection.trim() !== "" &&
          (!forUseIndex || isValidAhkIdentifier(forIndexVar.trim()))
        );
      case "parse":
        return parseString.trim() !== "";
      case "files":
        return filesPattern.trim() !== "" && (filesIncludeFiles || filesIncludeFolders);
      case "read":
        return readInput.trim() !== "";
      case "reg":
        return regKeyName.trim() !== "" && (regIncludeKeys || regIncludeValues);
      case "interval":
        return (
          isValidAhkIdentifier(intervalName.trim()) &&
          intervalMs.trim() !== "" &&
          (!intervalAddStop || intervalStopCombo !== "")
        );
      default:
        return false;
    }
  })();

  function buildSnippet(): string {
    switch (loopType) {
      case "infinite":
        return ["Loop {", "    ", "}"].join("\n");
      case "count":
        return [`Loop ${count.trim()} {`, "    ", "}"].join("\n");
      case "while":
        return [`while (${conditionsToAhkExpression(whileConditions)}) {`, "    ", "}"].join("\n");
      case "for": {
        const vars = forUseIndex ? `${forIndexVar.trim()}, ${forValueVar.trim()}` : forValueVar.trim();
        return [`for ${vars} in ${forCollection.trim()} {`, "    ", "}"].join("\n");
      }
      case "parse": {
        const args = [parseString.trim()];
        if (parseOmitChars.trim()) {
          args.push(parseDelimiters.trim() || '""');
          args.push(parseOmitChars.trim());
        } else if (parseDelimiters.trim()) {
          args.push(parseDelimiters.trim());
        }
        return [`Loop Parse, ${args.join(", ")} {`, "    ", "}"].join("\n");
      }
      case "files": {
        const mode = `${filesIncludeFiles ? "F" : ""}${filesIncludeFolders ? "D" : ""}${filesRecurse ? "R" : ""}`;
        const args = mode === "F" ? [filesPattern.trim()] : [filesPattern.trim(), quoteAhkString(mode)];
        return [`Loop Files, ${args.join(", ")} {`, "    ", "}"].join("\n");
      }
      case "read": {
        const args = [readInput.trim()];
        if (readOutput.trim()) args.push(readOutput.trim());
        return [`Loop Read, ${args.join(", ")} {`, "    ", "}"].join("\n");
      }
      case "reg": {
        const mode = `${regIncludeKeys ? "K" : ""}${regIncludeValues ? "V" : ""}${regRecurse ? "R" : ""}`;
        const args = mode === "KV" ? [regKeyName.trim()] : [regKeyName.trim(), quoteAhkString(mode)];
        return [`Loop Reg, ${args.join(", ")} {`, "    ", "}"].join("\n");
      }
      case "interval": {
        const fnName = intervalName.trim();
        const lines = [`${fnName}(*) {`, "    ", "}", "", `SetTimer(${fnName}, ${intervalMs.trim()})`];
        if (intervalAddStop && intervalStopCombo) {
          lines.push("", `${comboToHotkey(intervalStopCombo)}::SetTimer(${fnName}, 0)`);
        }
        return lines.join("\n");
      }
      default:
        return "";
    }
  }

  function submit() {
    if (!canSubmit) return;
    onCreate(buildSnippet());
    onClose();
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50" onMouseDown={onClose}>
      <div
        className="bg-menu-dark rounded-lg shadow-lg flex flex-col w-full max-w-lg max-h-[85vh] overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 className="shrink-0 px-4 pt-4 pb-3 border-b border-white/10 text-base font-semibold">
          {t("loop.newTitle", "Novo loop")}
        </h2>
        <div className="flex flex-col gap-3 p-4 min-h-0 overflow-y-auto">
          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-70">{t("loop.typeLabel", "Tipo de loop")}</label>
            <select
              className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none cursor-pointer h-9 appearance-none"
              value={loopType}
              onChange={(e) => setLoopType(e.target.value as LoopType)}
            >
              <option value="infinite">{t("loop.typeInfinite", "Infinito (Loop)")}</option>
              <option value="count">{t("loop.typeCount", "Quantidade de vezes (Loop N)")}</option>
              <option value="while">{t("loop.typeWhile", "Enquanto uma condição for verdadeira (While)")}</option>
              <option value="for">{t("loop.typeFor", "Percorrer um array/mapa (For)")}</option>
              <option value="parse">{t("loop.typeParse", "Percorrer partes de um texto (Loop Parse)")}</option>
              <option value="files">{t("loop.typeFiles", "Percorrer arquivos (Loop Files)")}</option>
              <option value="read">{t("loop.typeRead", "Ler linhas de um arquivo (Loop Read)")}</option>
              <option value="reg">{t("loop.typeReg", "Percorrer o registro do Windows (Loop Reg)")}</option>
              <option value="interval">{t("loop.typeInterval", "Em intervalos de tempo (SetTimer)")}</option>
            </select>
          </div>

          {loopType === "count" && (
            <div className="flex flex-col gap-1">
              <label className="text-xs opacity-70">{t("loop.countLabel", "Quantas vezes")}</label>
              <input
                className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                value={count}
                onChange={(e) => setCount(e.target.value)}
                placeholder={t("loop.countPlaceholder", "Ex: 10 ou A_Index")}
              />
            </div>
          )}

          {loopType === "while" && (
            <ConditionsEditor
              conditions={whileConditions}
              onChange={setWhileConditions}
              headerParams={[]}
              localVariables={[]}
              globalVariables={[]}
            />
          )}

          {loopType === "for" && (
            <>
              <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={forUseIndex}
                  onChange={(e) => setForUseIndex(e.target.checked)}
                />
                {t("loop.forUseIndex", "Também capturar o índice/chave")}
              </label>
              {forUseIndex && (
                <div className="flex flex-col gap-1">
                  <label className="text-xs opacity-70">{t("loop.forIndexLabel", "Nome da variável de índice/chave")}</label>
                  <input
                    className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                    value={forIndexVar}
                    onChange={(e) => setForIndexVar(e.target.value)}
                  />
                </div>
              )}
              <div className="flex flex-col gap-1">
                <label className="text-xs opacity-70">{t("loop.forValueLabel", "Nome da variável de valor")}</label>
                <input
                  className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                  value={forValueVar}
                  onChange={(e) => setForValueVar(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs opacity-70">{t("loop.forCollectionLabel", "Array, mapa ou expressão a percorrer")}</label>
                <input
                  className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                  value={forCollection}
                  onChange={(e) => setForCollection(e.target.value)}
                  placeholder={t("loop.forCollectionPlaceholder", "Ex: meuArray")}
                />
              </div>
            </>
          )}

          {loopType === "parse" && (
            <>
              <div className="flex flex-col gap-1">
                <label className="text-xs opacity-70">{t("loop.parseStringLabel", "Texto (código AHK)")}</label>
                <input
                  className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                  value={parseString}
                  onChange={(e) => setParseString(e.target.value)}
                  placeholder={t("loop.parseStringPlaceholder", 'Ex: "a,b,c" ou minhaVariavel')}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs opacity-70">
                  {t("loop.parseDelimitersLabel", "Delimitadores (código AHK, opcional)")}
                </label>
                <input
                  className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                  value={parseDelimiters}
                  onChange={(e) => setParseDelimiters(e.target.value)}
                  placeholder={t("loop.parseDelimitersPlaceholder", 'Ex: ","')}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs opacity-70">
                  {t("loop.parseOmitCharsLabel", "Caracteres a ignorar (código AHK, opcional)")}
                </label>
                <input
                  className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                  value={parseOmitChars}
                  onChange={(e) => setParseOmitChars(e.target.value)}
                  placeholder={t("loop.parseOmitCharsPlaceholder", 'Ex: " "')}
                />
              </div>
            </>
          )}

          {loopType === "files" && (
            <>
              <div className="flex flex-col gap-1">
                <label className="text-xs opacity-70">{t("loop.filesPatternLabel", "Padrão de arquivo (código AHK)")}</label>
                <input
                  className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                  value={filesPattern}
                  onChange={(e) => setFilesPattern(e.target.value)}
                  placeholder={t("loop.filesPatternPlaceholder", 'Ex: "C:\\\\Users\\\\*.txt"')}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={filesIncludeFiles}
                    onChange={(e) => setFilesIncludeFiles(e.target.checked)}
                  />
                  {t("loop.filesIncludeFiles", "Incluir arquivos")}
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={filesIncludeFolders}
                    onChange={(e) => setFilesIncludeFolders(e.target.checked)}
                  />
                  {t("loop.filesIncludeFolders", "Incluir pastas")}
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                  <input type="checkbox" checked={filesRecurse} onChange={(e) => setFilesRecurse(e.target.checked)} />
                  {t("loop.filesRecurse", "Percorrer subpastas")}
                </label>
              </div>
            </>
          )}

          {loopType === "read" && (
            <>
              <div className="flex flex-col gap-1">
                <label className="text-xs opacity-70">{t("loop.readInputLabel", "Arquivo de entrada (código AHK)")}</label>
                <input
                  className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                  value={readInput}
                  onChange={(e) => setReadInput(e.target.value)}
                  placeholder={t("loop.readInputPlaceholder", 'Ex: "C:\\\\Users\\\\log.txt"')}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs opacity-70">
                  {t("loop.readOutputLabel", "Arquivo de saída (código AHK, opcional)")}
                </label>
                <input
                  className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                  value={readOutput}
                  onChange={(e) => setReadOutput(e.target.value)}
                  placeholder={t("loop.readOutputPlaceholder", 'Ex: "C:\\\\Users\\\\saida.txt"')}
                />
              </div>
            </>
          )}

          {loopType === "reg" && (
            <>
              <div className="flex flex-col gap-1">
                <label className="text-xs opacity-70">{t("loop.regKeyLabel", "Chave do registro (código AHK)")}</label>
                <input
                  className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                  value={regKeyName}
                  onChange={(e) => setRegKeyName(e.target.value)}
                  placeholder={t("loop.regKeyPlaceholder", 'Ex: "HKLM\\\\Software"')}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={regIncludeKeys}
                    onChange={(e) => setRegIncludeKeys(e.target.checked)}
                  />
                  {t("loop.regIncludeKeys", "Incluir subchaves")}
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={regIncludeValues}
                    onChange={(e) => setRegIncludeValues(e.target.checked)}
                  />
                  {t("loop.regIncludeValues", "Incluir valores")}
                </label>
                <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                  <input type="checkbox" checked={regRecurse} onChange={(e) => setRegRecurse(e.target.checked)} />
                  {t("loop.regRecurse", "Percorrer subchaves recursivamente")}
                </label>
              </div>
            </>
          )}

          {loopType === "interval" && (
            <>
              <div className="flex flex-col gap-1">
                <label className="text-xs opacity-70">{t("loop.intervalNameLabel", "Nome da função")}</label>
                <input
                  className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                  value={intervalName}
                  onChange={(e) => setIntervalName(e.target.value)}
                />
                {intervalName.trim() !== "" && !isValidAhkIdentifier(intervalName.trim()) && (
                  <span className="text-xs text-red-400">
                    {t(
                      "functionsSection.invalidName",
                      "Nome inválido: use apenas letras, números e _, sem começar com número."
                    )}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs opacity-70">{t("loop.intervalMsLabel", "Intervalo (ms)")}</label>
                <input
                  className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none w-full text-sm font-mono"
                  value={intervalMs}
                  onChange={(e) => setIntervalMs(e.target.value)}
                  placeholder={t("loop.intervalMsPlaceholder", "Ex: 1000")}
                />
                <span className="text-xs opacity-60">
                  {t("loop.intervalMsHint", "Negativo = roda só uma vez, após esse tempo.")}
                </span>
              </div>
              <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={intervalAddStop}
                  onChange={(e) => setIntervalAddStop(e.target.checked)}
                />
                {t("loop.intervalAddStop", "Criar um atalho para interromper o intervalo")}
              </label>
              {intervalAddStop && (
                <div className="flex flex-col gap-1">
                  <label className="text-xs opacity-70">{t("loop.intervalStopKeyLabel", "Tecla para interromper")}</label>
                  <KeyComboPicker resetSignal={0} onChange={setIntervalStopCombo} />
                </div>
              )}
            </>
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

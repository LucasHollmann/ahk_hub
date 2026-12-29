"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactCodeMirrorRef } from "@uiw/react-codemirror";
import CodeEditor from "./CodeEditor";
import CreateRemapModal from "./CreateRemapModal";
import CreateHotIfModal from "./CreateHotIfModal";
import CreateFunctionModal from "./CreateFunctionModal";
import CreateFunctionStepModal from "./CreateFunctionStepModal";
import CreateConditionModal from "./CreateConditionModal";
import CreateLoopModal from "./CreateLoopModal";
import CreateVariableModal, { type VariableScope } from "./CreateVariableModal";
import ScriptSettingsModal from "./ScriptSettingsModal";
import TopbarMenu from "./TopbarMenu";
import { AHK_HUB_HEADER } from "../functions/serialize";
import { applyScriptSettings, readScriptSettings, type ScriptSettings } from "../functions/ahk";
import { buildQuickRemapSnippet } from "../functions/quickRemap";
import type { FunctionMeta, ParamValues } from "../functions/types";
import type { RemappingTrigger } from "./types";
import { useTranslation, type Locale } from "../i18n/I18nContext";

function basename(filePath: string) {
  return filePath.split(/[\\/]/).pop() ?? filePath;
}

const DEFAULT_SCRIPT = [
  AHK_HUB_HEADER,
  "#Requires AutoHotkey v2.0",
  "#SingleInstance Force",
  'SendMode "Input"',
  "",
  "",
].join("\n");

export default function Dashboard() {
  const { t, locale, setLocale } = useTranslation();
  const [code, setCode] = useState(DEFAULT_SCRIPT);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [lastSavedPath, setLastSavedPath] = useState<string | null>(null);
  const [isCreateRemapOpen, setIsCreateRemapOpen] = useState(false);
  const [isCreateHotIfOpen, setIsCreateHotIfOpen] = useState(false);
  const [isCreateFunctionOpen, setIsCreateFunctionOpen] = useState(false);
  const [isCreateStepOpen, setIsCreateStepOpen] = useState(false);
  const [isCreateConditionOpen, setIsCreateConditionOpen] = useState(false);
  const [isCreateLoopOpen, setIsCreateLoopOpen] = useState(false);
  const [variableModalScope, setVariableModalScope] = useState<VariableScope | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const editorRef = useRef<ReactCodeMirrorRef>(null);

  function applyTitle(path: string | null) {
    const title = path ? basename(path) : t("dashboard.untitledTitle", "novo script.ahk*");
    document.title = title;
    // Runs again on the next tick in case Next.js re-applies its static
    // metadata <title> right after this (observed race on first mount).
    setTimeout(() => {
      document.title = title;
    }, 0);
  }

  useEffect(() => {
    applyTitle(lastSavedPath);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastSavedPath, locale]);

  async function saveAndRun(forcePathPrompt: boolean) {
    if (!window.desktop?.saveScript || !window.desktop?.runScript) {
      setSaveStatus(t("dashboard.desktopOnlySave", "Salvar só está disponível no aplicativo desktop."));
      return;
    }

    const targetPath = forcePathPrompt ? undefined : lastSavedPath ?? undefined;
    const saveResult = await window.desktop.saveScript(code, targetPath);
    if (saveResult.status === "canceled") {
      setSaveStatus(null);
      return;
    }
    if (saveResult.status === "error") {
      setSaveStatus(t("dashboard.saveError", "Erro ao salvar: {{error}}", { error: saveResult.error }));
      return;
    }

    setLastSavedPath(saveResult.path);
    applyTitle(saveResult.path);

    const runResult = await window.desktop.runScript(saveResult.path);
    setSaveStatus(
      runResult.status === "ok"
        ? t("dashboard.savedAndReloaded", "Script salvo e recarregado em {{path}}", {
            path: saveResult.path,
          })
        : t("dashboard.savedButRunError", "Salvo, mas houve erro ao executar: {{error}}", {
            error: runResult.error,
          })
    );
  }

  function handleSave() {
    saveAndRun(false);
  }

  function handleSaveAs() {
    saveAndRun(true);
  }

  async function handleLoad() {
    if (!window.desktop?.loadScript) {
      setSaveStatus(t("dashboard.desktopOnlyLoad", "Carregar só está disponível no aplicativo desktop."));
      return;
    }

    const result = await window.desktop.loadScript();
    if (result.status === "canceled") {
      setSaveStatus(null);
      return;
    }
    if (result.status === "error") {
      setSaveStatus(t("dashboard.loadError", "Erro ao carregar: {{error}}", { error: result.error }));
      return;
    }

    if (!result.path.toLowerCase().endsWith(".ahk")) {
      setSaveStatus(
        t(
          "dashboard.outOfSpecExtension",
          "Arquivo fora do padrão, não é possível carregar (precisa ser um .ahk)."
        )
      );
      return;
    }

    setCode(result.content);
    setLastSavedPath(result.path);
    applyTitle(result.path);
    setSaveStatus(t("dashboard.loadedFrom", "Script carregado de {{path}}", { path: result.path }));
  }

  function handleLocaleChange(next: Locale) {
    setLocale(next);
  }

  function handleCreateRemap(
    from: string,
    trigger: RemappingTrigger,
    meta: FunctionMeta,
    paramValues: ParamValues
  ) {
    insertSnippetAtCursor(buildQuickRemapSnippet(code, from, trigger, meta, paramValues));
    setSaveStatus(t("dashboard.remapCreated", "Remapeamento inserido no código."));
  }

  /**
   * Inserts a snippet right after the line the cursor is on, matching that line's
   * indentation — so a new function or step lands wherever the user is editing, not always
   * at the end of the file. Falls back to appending at the end if the editor view isn't
   * mounted yet (shouldn't normally happen, since this is only called from a modal that
   * requires the editor to already be on screen).
   */
  function insertSnippetAtCursor(snippet: string) {
    const view = editorRef.current?.view;
    if (!view) {
      setCode((prev) => `${prev.replace(/\s+$/, "")}\n${snippet}\n`);
      return;
    }

    const state = view.state;
    const line = state.doc.lineAt(state.selection.main.head);
    const indent = /^[ \t]*/.exec(line.text)?.[0] ?? "";
    const indentedLines = snippet.split("\n").map((l) => (l ? indent + l : l));
    const insertText = `\n${indentedLines.join("\n")}`;
    const insertPos = line.to;

    view.dispatch({
      changes: { from: insertPos, insert: insertText },
      selection: { anchor: insertPos + insertText.length },
      scrollIntoView: true,
    });
    view.focus();
  }

  /**
   * Appends a snippet at the very end of the document, in its own editor transaction — used
   * right after `insertSnippetAtCursor` to drop a builtin's function declaration at the top
   * level, since the cursor itself may be nested inside another function's body.
   */
  function appendSnippetAtEnd(snippet: string) {
    const view = editorRef.current?.view;
    if (!view) {
      setCode((prev) => `${prev.replace(/\s+$/, "")}\n\n${snippet}\n`);
      return;
    }

    const docText = view.state.doc.toString();
    const trimmedLength = docText.replace(/\s+$/, "").length;
    view.dispatch({
      changes: { from: trimmedLength, to: docText.length, insert: `\n\n${snippet}\n` },
    });
  }

  function handleCreateFunction(snippet: string) {
    insertSnippetAtCursor(snippet);
    setSaveStatus(t("dashboard.functionCreated", "Função inserida no código."));
  }

  function handleCreateStep(callExpr: string, declaration?: string) {
    insertSnippetAtCursor(callExpr);
    if (declaration) {
      const docText = editorRef.current?.view?.state.doc.toString() ?? code;
      const declarationHead = declaration.split("\n")[0];
      if (!docText.includes(declarationHead)) appendSnippetAtEnd(declaration);
    }
    setSaveStatus(t("dashboard.stepCreated", "Passo inserido no código."));
  }

  function handleCreateVariable(snippet: string) {
    insertSnippetAtCursor(snippet);
    setSaveStatus(t("dashboard.variableCreated", "Variável inserida no código."));
  }

  function handleCreateHotIf(snippet: string) {
    insertSnippetAtCursor(snippet);
    setSaveStatus(t("dashboard.hotIfCreated", "#HotIf inserido no código."));
  }

  function handleCreateCondition(snippet: string) {
    insertSnippetAtCursor(snippet);
    setSaveStatus(t("dashboard.conditionCreated", "Condição inserida no código."));
  }

  function handleCreateLoop(snippet: string) {
    insertSnippetAtCursor(snippet);
    setSaveStatus(t("dashboard.loopCreated", "Loop inserido no código."));
  }

  function handleApplyScriptSettings(settings: ScriptSettings) {
    setCode((prev) => applyScriptSettings(prev, settings));
    setSaveStatus(t("dashboard.settingsApplied", "Configurações do script atualizadas."));
  }

  return (
    <div className="w-full h-full flex flex-col">
      <div className="min-w-full h-6 shrink-0 bg-menu-dark flex items-center justify-between">
        <div className="shrink-0 flex items-center h-full">
          <button
            className="button-topbar"
            onClick={handleSave}
            title={t(
              "dashboard.saveTooltip",
              "Salva no arquivo atual (ou pede o local, se ainda não houver um) e recarrega o script — útil durante testes"
            )}
          >
            {t("dashboard.save", "Salvar")}
          </button>
          <button
            className="button-topbar"
            onClick={handleSaveAs}
            title={t("dashboard.saveAsTooltip", "Pede um novo local para salvar e recarrega o script")}
          >
            {t("dashboard.saveAs", "Salvar como")}
          </button>
          <button
            className="button-topbar"
            onClick={handleLoad}
            title={t("dashboard.loadTooltip", "Carrega um script .ahk gerado por este app")}
          >
            {t("dashboard.load", "Carregar")}
          </button>
          <button
            className="button-topbar"
            onClick={() => setIsSettingsOpen(true)}
            title={t(
              "dashboard.settingsTooltip",
              "Configura #SingleInstance e SendMode no cabeçalho do script"
            )}
          >
            {t("dashboard.settings", "Configurações")}
          </button>
          <TopbarMenu
            label={t("dashboard.menuRemapping", "Remapeamento")}
            items={[
              {
                label: t("dashboard.createRemap", "Criar remapeamento"),
                title: t(
                  "dashboard.createRemapTooltip",
                  "Monta um remapeamento e insere o código correspondente"
                ),
                onClick: () => setIsCreateRemapOpen(true),
              },
              {
                label: t("dashboard.createHotIf", "Criar HotIf"),
                title: t(
                  "dashboard.createHotIfTooltip",
                  "Insere um #HotIf no cursor, restringindo os remapeamentos abaixo a uma condição"
                ),
                onClick: () => setIsCreateHotIfOpen(true),
              },
            ]}
          />
          <TopbarMenu
            label={t("dashboard.menuFunction", "Função")}
            items={[
              {
                label: t("dashboard.createFunction", "Criar função"),
                title: t("dashboard.createFunctionTooltip", "Insere o cabeçalho de uma nova função no cursor"),
                onClick: () => setIsCreateFunctionOpen(true),
              },
              {
                label: t("dashboard.createStep", "Criar passo de função"),
                title: t("dashboard.createStepTooltip", "Insere a chamada de uma função no cursor"),
                onClick: () => setIsCreateStepOpen(true),
              },
              {
                label: t("dashboard.createCondition", "Criar condição"),
                title: t("dashboard.createConditionTooltip", "Insere um bloco if com a condição montada no cursor"),
                onClick: () => setIsCreateConditionOpen(true),
              },
              {
                label: t("dashboard.createLoop", "Criar loop"),
                title: t(
                  "dashboard.createLoopTooltip",
                  "Insere um loop (Loop, While, For, Parse, Files, Read, Reg ou intervalo) no cursor"
                ),
                onClick: () => setIsCreateLoopOpen(true),
              },
            ]}
          />
          <TopbarMenu
            label={t("dashboard.menuVariable", "Variável")}
            items={[
              {
                label: t("dashboard.createVariableNone", "Criar variável normal"),
                title: t(
                  "dashboard.createVariableNoneTooltip",
                  "Insere uma variável sem palavra-chave de escopo no cursor"
                ),
                onClick: () => setVariableModalScope("none"),
              },
              {
                label: t("dashboard.createVariableStatic", "Criar variável estática"),
                title: t("dashboard.createVariableStaticTooltip", "Insere uma variável static no cursor"),
                onClick: () => setVariableModalScope("static"),
              },
              {
                label: t("dashboard.createVariableGlobal", "Criar variável global"),
                title: t("dashboard.createVariableGlobalTooltip", "Insere uma variável global no cursor"),
                onClick: () => setVariableModalScope("global"),
              },
            ]}
          />
        </div>
        <div className="flex items-center gap-2 min-w-0">
          {saveStatus && (
            <span className="text-xs px-3 opacity-70 min-w-0 truncate" title={saveStatus}>
              {saveStatus}
            </span>
          )}
          <div className="flex gap-1 shrink-0 bg-menu-secondary rounded-md p-0.5 text-xs mr-2">
            <button
              type="button"
              className={`px-2 py-0.5 rounded outline-none focus:outline-none cursor-pointer ${
                locale === "pt" ? "bg-(--main) text-white" : "opacity-60"
              }`}
              onClick={() => handleLocaleChange("pt")}
            >
              PT
            </button>
            <button
              type="button"
              className={`px-2 py-0.5 rounded outline-none focus:outline-none cursor-pointer ${
                locale === "en" ? "bg-(--main) text-white" : "opacity-60"
              }`}
              onClick={() => handleLocaleChange("en")}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 p-4">
        <CodeEditor ref={editorRef} value={code} onChange={setCode} />
      </div>

      {isCreateRemapOpen && (
        <CreateRemapModal onClose={() => setIsCreateRemapOpen(false)} onCreate={handleCreateRemap} />
      )}
      {isCreateHotIfOpen && (
        <CreateHotIfModal onClose={() => setIsCreateHotIfOpen(false)} onCreate={handleCreateHotIf} />
      )}
      {isCreateFunctionOpen && (
        <CreateFunctionModal onClose={() => setIsCreateFunctionOpen(false)} onCreate={handleCreateFunction} />
      )}
      {isCreateStepOpen && (
        <CreateFunctionStepModal
          code={code}
          onClose={() => setIsCreateStepOpen(false)}
          onCreate={handleCreateStep}
        />
      )}
      {isCreateConditionOpen && (
        <CreateConditionModal onClose={() => setIsCreateConditionOpen(false)} onCreate={handleCreateCondition} />
      )}
      {isCreateLoopOpen && (
        <CreateLoopModal onClose={() => setIsCreateLoopOpen(false)} onCreate={handleCreateLoop} />
      )}
      {variableModalScope && (
        <CreateVariableModal
          initialScope={variableModalScope}
          onClose={() => setVariableModalScope(null)}
          onCreate={handleCreateVariable}
        />
      )}
      {isSettingsOpen && (
        <ScriptSettingsModal
          initial={readScriptSettings(code)}
          onClose={() => setIsSettingsOpen(false)}
          onApply={handleApplyScriptSettings}
        />
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import type { ScriptSettings, SendModeValue, SingleInstanceMode } from "../functions/ahk";
import { useTranslation } from "../i18n/I18nContext";

type Props = {
  initial: ScriptSettings;
  onClose: () => void;
  onApply: (settings: ScriptSettings) => void;
};

export default function ScriptSettingsModal({ initial, onClose, onApply }: Props) {
  const { t } = useTranslation();
  const [singleInstance, setSingleInstance] = useState<SingleInstanceMode>(initial.singleInstance);
  const [sendMode, setSendMode] = useState<SendModeValue>(initial.sendMode);

  function submit() {
    onApply({ singleInstance, sendMode });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50" onMouseDown={onClose}>
      <div
        className="bg-menu-dark rounded-lg shadow-lg flex flex-col w-full max-w-sm max-h-[85vh] overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 className="shrink-0 px-4 pt-4 pb-3 border-b border-white/10 text-base font-semibold">
          {t("scriptSettings.title", "Configurações do script")}
        </h2>
        <div className="flex flex-col gap-3 p-4 min-h-0 overflow-y-auto">
          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-70">
              {t("scriptSettings.singleInstanceLabel", "#SingleInstance")}
            </label>
            <select
              className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none cursor-pointer h-9 appearance-none"
              value={singleInstance}
              onChange={(e) => setSingleInstance(e.target.value as SingleInstanceMode)}
            >
              <option value="Force">{t("scriptSettings.singleInstanceForce", "Force")}</option>
              <option value="Prompt">{t("scriptSettings.singleInstancePrompt", "Prompt")}</option>
              <option value="Ignore">{t("scriptSettings.singleInstanceIgnore", "Ignore")}</option>
              <option value="Off">{t("scriptSettings.singleInstanceOff", "Off")}</option>
            </select>
            <span className="text-xs opacity-60">
              {singleInstance === "Force"
                ? t(
                    "scriptSettings.singleInstanceForceHint",
                    "Abrir o script de novo substitui a instância em execução, sem avisar."
                  )
                : singleInstance === "Prompt"
                  ? t(
                      "scriptSettings.singleInstancePromptHint",
                      "Abrir o script de novo pergunta se deve substituir a instância em execução."
                    )
                  : singleInstance === "Ignore"
                    ? t(
                        "scriptSettings.singleInstanceIgnoreHint",
                        "Abrir o script de novo não faz nada enquanto a instância atual estiver rodando."
                      )
                    : t(
                        "scriptSettings.singleInstanceOffHint",
                        "Permite várias instâncias do script rodando ao mesmo tempo."
                      )}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs opacity-70">{t("scriptSettings.sendModeLabel", "SendMode")}</label>
            <select
              className="bg-menu-secondary rounded-lg px-2.5 py-1.5 outline-none cursor-pointer h-9 appearance-none"
              value={sendMode}
              onChange={(e) => setSendMode(e.target.value as SendModeValue)}
            >
              <option value="Input">{t("scriptSettings.sendModeInput", "Input")}</option>
              <option value="Event">{t("scriptSettings.sendModeEvent", "Event")}</option>
              <option value="Play">{t("scriptSettings.sendModePlay", "Play")}</option>
            </select>
            <span className="text-xs opacity-60">
              {sendMode === "Input"
                ? t(
                    "scriptSettings.sendModeInputHint",
                    "Mais rápido e confiável — recomendado para a maioria dos casos."
                  )
                : sendMode === "Event"
                  ? t(
                      "scriptSettings.sendModeEventHint",
                      "Mais compatível com jogos e apps antigos, porém mais lento."
                    )
                  : t(
                      "scriptSettings.sendModePlayHint",
                      "Usa drivers alternativos — útil quando os outros modos não funcionam em um jogo."
                    )}
            </span>
          </div>
        </div>

        <div className="shrink-0 flex gap-2 justify-end px-4 py-3 border-t border-white/10">
          <button className="button-secondary" onClick={onClose}>
            {t("remappings.cancel", "Cancelar")}
          </button>
          <button className="button-main" onClick={submit}>
            {t("scriptSettings.save", "Salvar")}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import ConditionsEditor from "./sections/ConditionsEditor";
import { areConditionsReady, conditionsToAhkExpression } from "./sections/stepTypes";
import type { ConditionValue } from "./types";
import { useTranslation } from "../i18n/I18nContext";

type Props = {
  onClose: () => void;
  onCreate: (snippet: string) => void;
};

export default function CreateHotIfModal({ onClose, onCreate }: Props) {
  const { t } = useTranslation();
  const [conditions, setConditions] = useState<ConditionValue[]>([{ kind: "code", code: "" }]);

  const canSubmit = areConditionsReady(conditions);

  function submit() {
    if (!canSubmit) return;
    const snippet = [`#HotIf ${conditionsToAhkExpression(conditions)}`, "", "#HotIf"].join("\n");
    onCreate(snippet);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50" onMouseDown={onClose}>
      <div
        className="bg-menu-dark rounded-lg shadow-lg flex flex-col w-full max-w-lg max-h-[85vh] overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 className="shrink-0 px-4 pt-4 pb-3 border-b border-white/10 text-base font-semibold">
          {t("hotif.newTitle", "Novo #HotIf")}
        </h2>
        <div className="flex flex-col gap-3 p-4 min-h-0 overflow-y-auto">
          <p className="text-xs opacity-60">
            {t(
              "hotif.hint",
              "Insere o #HotIf com a condição e, logo abaixo de um espaço para os remapeamentos, um #HotIf final para voltar ao contexto global."
            )}
          </p>
          <ConditionsEditor
            conditions={conditions}
            onChange={setConditions}
            headerParams={[]}
            localVariables={[]}
            globalVariables={[]}
          />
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

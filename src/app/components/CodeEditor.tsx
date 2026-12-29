"use client";

import { forwardRef } from "react";
import CodeMirror, { type ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { oneDark } from "@codemirror/theme-one-dark";
import { indentUnit } from "@codemirror/language";
import { ahkLanguage } from "../functions/ahkLanguage";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

const CodeEditor = forwardRef<ReactCodeMirrorRef, Props>(function CodeEditor({ value, onChange }, ref) {
  return (
    <div className="h-full w-full overflow-hidden rounded-lg">
      <CodeMirror
        ref={ref}
        value={value}
        onChange={onChange}
        height="100%"
        theme={oneDark}
        extensions={[ahkLanguage, indentUnit.of("    ")]}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          highlightActiveLine: true,
          highlightActiveLineGutter: true,
          tabSize: 4,
        }}
        className="h-full text-sm"
      />
    </div>
  );
});

export default CodeEditor;

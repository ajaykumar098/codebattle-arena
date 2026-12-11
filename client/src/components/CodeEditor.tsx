import Editor, { type BeforeMount } from "@monaco-editor/react";

interface CodeEditorProps {
  value: string;
  language?: string;
  onChange: (value: string) => void;
  height?: string;
  options?: Record<string, unknown>;
}

const beforeMount: BeforeMount = (monaco) => {
  monaco.editor.defineTheme("arena-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#0a0f1c",
      "editor.foreground": "#eef2fa",
      "editorLineNumber.foreground": "#6e7681",
      "editorLineNumber.activeForeground": "#94a3bf",
      "editor.lineHighlightBackground": "#111828",
      "editor.selectionBackground": "#2dd4bf40",
      "editorCursor.foreground": "#2dd4bf",
      "editorWidget.background": "#111828",
      "editorWidget.border": "#222e45",
    },
  });
};

export default function CodeEditor({
  value,
  language = "python",
  onChange,
  height = "400px",
  options,
}: CodeEditorProps) {
  return (
    <Editor
      height={height}
      defaultLanguage={language}
      language={language}
      value={value}
      onChange={(val) => onChange(val ?? "")}
      theme="arena-dark"
      beforeMount={beforeMount}
      options={{
        fontSize: 14,
        fontFamily: "JetBrains Mono, ui-monospace, monospace",
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        padding: { top: 12, bottom: 12 },
        ...options,
      }}
    />
  );
}

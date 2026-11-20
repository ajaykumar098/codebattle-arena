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
      "editor.background": "#0d1117",
      "editor.foreground": "#e6edf3",
      "editorLineNumber.foreground": "#6e7681",
      "editorLineNumber.activeForeground": "#8b949e",
      "editor.lineHighlightBackground": "#161b22",
      "editor.selectionBackground": "#4f8ff740",
      "editorCursor.foreground": "#4f8ff7",
      "editorWidget.background": "#161b22",
      "editorWidget.border": "#2d333b",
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

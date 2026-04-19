import React, { useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";

export default function CodeEditor({ language, value, onChange, testIdPrefix = "workspace-editor" }) {
  const editorRef = useRef(null);

  const handleMount = (editor, monaco) => {
    editorRef.current = editor;
    // Custom dark theme aligned with our palette
    monaco.editor.defineTheme("frontforge", {
      base: "vs-dark",
      inherit: true,
      rules: [],
      colors: {
        "editor.background": "#0b1220",
        "editor.foreground": "#e5e7eb",
        "editor.lineHighlightBackground": "#111a2d",
        "editorLineNumber.foreground": "#475569",
        "editorLineNumber.activeForeground": "#22d3ee",
        "editorCursor.foreground": "#22d3ee",
        "editor.selectionBackground": "#164e63AA",
        "editorIndentGuide.background": "#1e293b",
        "editorGutter.background": "#0b1220",
      },
    });
    monaco.editor.setTheme("frontforge");
  };

  return (
    <div className="h-full w-full" data-testid={`${testIdPrefix}-${language}`}>
      <Editor
        height="100%"
        language={language === "js" ? "javascript" : language}
        theme="vs-dark"
        value={value}
        onChange={(v) => onChange(v ?? "")}
        onMount={handleMount}
        options={{
          minimap: { enabled: false },
          fontSize: 13,
          fontFamily: "'Source Code Pro', ui-monospace, Menlo, monospace",
          fontLigatures: true,
          wordWrap: "on",
          tabSize: 2,
          scrollBeyondLastLine: false,
          smoothScrolling: true,
          cursorBlinking: "smooth",
          renderLineHighlight: "all",
          automaticLayout: true,
          padding: { top: 12, bottom: 12 },
        }}
      />
    </div>
  );
}

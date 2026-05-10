import { useRef } from "react";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
}

const CodeEditor = ({ value, onChange, label, placeholder }: CodeEditorProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lineCount = value ? value.split('\n').length : 1;

  return (
    <div className="card-glass overflow-hidden flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <div className="flex gap-1.5">
          <span className="w-3 h-3 rounded-full bg-danger/80" />
          <span className="w-3 h-3 rounded-full bg-warning/80" />
          <span className="w-3 h-3 rounded-full bg-success/80" />
        </div>
        <span className="font-mono text-xs text-muted-foreground ml-2">{label}</span>
      </div>
      <div className="flex flex-1 min-h-0">
        <div className="py-4 px-3 text-right select-none border-r border-border">
          {Array.from({ length: Math.max(lineCount, 15) }, (_, i) => (
            <div key={i} className="font-mono text-xs leading-relaxed text-muted-foreground/50">
              {i + 1}
            </div>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="code-editor flex-1 min-h-[320px] border-0 rounded-none bg-transparent focus:ring-0"
          spellCheck={false}
        />
      </div>
    </div>
  );
};

export default CodeEditor;

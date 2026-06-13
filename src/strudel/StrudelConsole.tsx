import { useEffect, useRef } from 'react';
import '@strudel/repl';
import '../types/music';

interface StrudelConsoleProps {
  code: string;
  isOpen: boolean;
  onCodeChange: (code: string) => void;
}

export function StrudelConsole({ code, isOpen, onCodeChange }: StrudelConsoleProps) {
  const editorRef = useRef<HTMLElement>(null);

  useEffect(() => {
    editorRef.current?.setAttribute('code', code);
  }, [code]);

  return (
    <aside className={`strudel-console${isOpen ? ' open' : ''}`}>
      <div className="console-header">
        <span>Strudel Console</span>
        <span>45s sketch</span>
      </div>
      <div className="strudel-embed">
        <strudel-editor ref={editorRef} code={code} />
      </div>
      <textarea
        aria-label="Strudel code"
        className="code-fallback"
        spellCheck={false}
        value={code}
        onChange={(event) => onCodeChange(event.target.value)}
      />
    </aside>
  );
}

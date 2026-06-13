import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import '@strudel/repl';
import '../types/music';

interface StrudelConsoleProps {
  code: string;
  isOpen: boolean;
  onCodeChange: (code: string) => void;
}

export interface StrudelConsoleHandle {
  play: () => void;
  stop: () => void;
}

type PlaybackMethods = {
  play?: () => void;
  start?: () => void;
  evaluate?: () => void;
  run?: () => void;
  stop?: () => void;
  hush?: () => void;
};

type StrudelPlaybackTarget = HTMLElement &
  PlaybackMethods & {
    editor?: PlaybackMethods;
  };

function callFirstAvailableMethod(target: PlaybackMethods | undefined, methodNames: Array<keyof PlaybackMethods>) {
  for (const methodName of methodNames) {
    const method = target?.[methodName];

    if (typeof method === 'function') {
      method.call(target);
      return true;
    }
  }

  return false;
}

function invokeEditorMethod(
  element: StrudelPlaybackTarget | null,
  methodNames: Array<keyof PlaybackMethods>,
  action: keyof StrudelConsoleHandle,
) {
  try {
    if (!callFirstAvailableMethod(element?.editor, methodNames)) {
      callFirstAvailableMethod(element ?? undefined, methodNames);
    }
  } catch (error) {
    console.warn(`Unable to ${action} Strudel editor.`, error);
  }
}

export const StrudelConsole = forwardRef<StrudelConsoleHandle, StrudelConsoleProps>(function StrudelConsole(
  { code, isOpen, onCodeChange },
  ref,
) {
  const editorRef = useRef<HTMLElement>(null);

  useEffect(() => {
    editorRef.current?.setAttribute('code', code);
  }, [code]);

  useImperativeHandle(ref, () => ({
    play: () => invokeEditorMethod(editorRef.current as StrudelPlaybackTarget | null, ['play', 'start', 'evaluate', 'run'], 'play'),
    stop: () => invokeEditorMethod(editorRef.current as StrudelPlaybackTarget | null, ['stop', 'hush'], 'stop'),
  }));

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
});

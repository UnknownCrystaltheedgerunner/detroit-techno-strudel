import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import '@strudel/repl';
import '../types/music';

interface StrudelConsoleProps {
  code: string;
  isOpen: boolean;
  onCodeChange: (code: string) => void;
}

export interface StrudelConsoleHandle {
  play: () => Promise<boolean>;
  stop: () => Promise<void>;
}

type PlaybackMethods = {
  play?: () => void | Promise<void>;
  start?: () => void | Promise<void>;
  evaluate?: () => void | Promise<void>;
  run?: () => void | Promise<void>;
  stop?: () => void | Promise<void>;
  hush?: () => void | Promise<void>;
};

type StrudelPlaybackTarget = HTMLElement &
  PlaybackMethods & {
    editor?: PlaybackMethods;
  };

async function callFirstAvailableMethod(target: PlaybackMethods | undefined, methodNames: Array<keyof PlaybackMethods>) {
  for (const methodName of methodNames) {
    const method = target?.[methodName];

    if (typeof method === 'function') {
      await method.call(target);
      return true;
    }
  }

  return false;
}

async function invokeEditorMethod(
  element: StrudelPlaybackTarget | null,
  methodNames: Array<keyof PlaybackMethods>,
  action: keyof StrudelConsoleHandle,
) {
  try {
    if (!(await callFirstAvailableMethod(element?.editor, methodNames))) {
      if (!(await callFirstAvailableMethod(element ?? undefined, methodNames))) {
        console.warn(`Unable to find a ${action} method on the Strudel editor.`);
        return false;
      }
    }
    return true;
  } catch (error) {
    console.warn(`Unable to ${action} Strudel editor.`, error);
    return false;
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
    stop: async () => {
      await invokeEditorMethod(editorRef.current as StrudelPlaybackTarget | null, ['stop', 'hush'], 'stop');
    },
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

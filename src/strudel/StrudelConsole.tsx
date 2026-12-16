import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import '@strudel/repl';
import { bufferLiveCode } from '../music/projectLibrary';
import '../types/music';

interface StrudelConsoleProps {
  code: string;
  isOpen: boolean;
  onCodeChange: (code: string) => void;
}

export interface StrudelConsoleHandle {
  play: () => Promise<boolean>;
  evaluateCode: (nextCode: string) => Promise<boolean>;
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

type StrudelEditorApi = PlaybackMethods & {
  setCode?: (nextCode: string) => void;
  onDraw?: () => void;
};

type StrudelPlaybackTarget = HTMLElement &
  StrudelEditorApi & {
    editor?: StrudelEditorApi;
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

const BASE_URL = (import.meta.env?.BASE_URL ?? '/').replace(/\/?$/, '/');

function resolveSampleUrlsForDeployment(code: string): string {
  if (BASE_URL === '/') {
    return code;
  }
  return code.replace(/samples\((['"])\/samples\//g, `samples($1${BASE_URL}samples/`);
}

export const StrudelConsole = forwardRef<StrudelConsoleHandle, StrudelConsoleProps>(function StrudelConsole(
  { code, isOpen, onCodeChange },
  ref,
) {
  const editorRef = useRef<HTMLElement>(null);

  useEffect(() => {
    editorRef.current?.setAttribute('code', resolveSampleUrlsForDeployment(code));
    bufferLiveCode(code);
  }, [code]);

  // Neutralize @strudel/draw's unused full-screen 2x Retina canvas (#test-canvas) so StrudelMirror
  // doesn't clearRect 5+ million pixels on every animation frame while playing!
  useEffect(() => {
    const shrinkUnusedStrudelCanvas = () => {
      const target = editorRef.current as StrudelPlaybackTarget | null;
      if (target?.editor && typeof target.editor.onDraw === 'function') {
        target.editor.onDraw = () => undefined;
      }
      const canvas = document.getElementById('test-canvas') as HTMLCanvasElement | null;
      if (canvas && (canvas.width > 1 || canvas.height > 1)) {
        canvas.width = 1;
        canvas.height = 1;
      }
    };

    shrinkUnusedStrudelCanvas();
    const timer = window.setTimeout(shrinkUnusedStrudelCanvas, 400);
    window.addEventListener('resize', shrinkUnusedStrudelCanvas);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', shrinkUnusedStrudelCanvas);
    };
  }, []);

  useImperativeHandle(ref, () => ({
    play: () => invokeEditorMethod(editorRef.current as StrudelPlaybackTarget | null, ['play', 'start', 'evaluate', 'run'], 'play'),
    evaluateCode: async (nextCode: string) => {
      const target = editorRef.current as StrudelPlaybackTarget | null;
      const resolved = resolveSampleUrlsForDeployment(nextCode);
      if (target) {
        target.setAttribute('code', resolved);
        target.editor?.setCode?.(resolved);
      }
      return invokeEditorMethod(target, ['evaluate', 'play', 'start', 'run'], 'play');
    },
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

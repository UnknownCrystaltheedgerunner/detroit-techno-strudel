import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { StrudelConsole, type StrudelConsoleHandle } from './StrudelConsole';

vi.mock('@strudel/repl', () => ({}));

describe('StrudelConsole', () => {
  it('renders fallback textarea with generated code', () => {
    render(<StrudelConsole code="stack(s('bd'), s('hh'))" isOpen={false} onCodeChange={vi.fn()} />);

    expect(screen.getByLabelText('Strudel code')).toHaveValue("stack(s('bd'), s('hh'))");
  });

  it('emits edited code when textarea changes', () => {
    const onCodeChange = vi.fn();
    render(<StrudelConsole code="s('bd')" isOpen={false} onCodeChange={onCodeChange} />);

    fireEvent.change(screen.getByLabelText('Strudel code'), { target: { value: "s('cp')" } });

    expect(onCodeChange).toHaveBeenCalledWith("s('cp')");
  });

  it('adds the open class when the console is open', () => {
    const { container } = render(<StrudelConsole code="s('bd')" isOpen={true} onCodeChange={vi.fn()} />);

    expect(container.querySelector('aside')).toHaveClass('strudel-console', 'open');
  });

  it('exposes async play and stop methods for the embedded editor', async () => {
    const ref = createRef<StrudelConsoleHandle>();
    const play = vi.fn().mockResolvedValue(undefined);
    const stop = vi.fn().mockResolvedValue(undefined);
    const { container } = render(<StrudelConsole ref={ref} code="s('bd')" isOpen={true} onCodeChange={vi.fn()} />);
    const editorElement = container.querySelector('strudel-editor') as HTMLElement & {
      editor?: { play: () => Promise<void>; stop: () => Promise<void> };
    };
    editorElement.editor = { play, stop };

    await expect(ref.current?.play()).resolves.toBe(true);
    await ref.current?.stop();

    expect(play).toHaveBeenCalledTimes(1);
    expect(stop).toHaveBeenCalledTimes(1);
  });

  it('returns false and warns when play rejects', async () => {
    const ref = createRef<StrudelConsoleHandle>();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { container } = render(<StrudelConsole ref={ref} code="s('bd')" isOpen={true} onCodeChange={vi.fn()} />);
    const editorElement = container.querySelector('strudel-editor') as HTMLElement & {
      editor?: { play: () => Promise<void> };
    };
    editorElement.editor = { play: vi.fn().mockRejectedValue(new Error('play failed')) };

    await expect(ref.current?.play()).resolves.toBe(false);

    expect(warn).toHaveBeenCalledWith('Unable to play Strudel editor.', expect.any(Error));
    warn.mockRestore();
  });

  it('returns false when the embedded editor has no playback API yet', async () => {
    const ref = createRef<StrudelConsoleHandle>();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    render(<StrudelConsole ref={ref} code="s('bd')" isOpen={true} onCodeChange={vi.fn()} />);

    await expect(ref.current?.play()).resolves.toBe(false);

    expect(warn).toHaveBeenCalledWith('Unable to find a play method on the Strudel editor.');
    warn.mockRestore();
  });
});

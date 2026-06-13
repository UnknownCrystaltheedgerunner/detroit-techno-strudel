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

  it('exposes play and stop methods for the embedded editor', () => {
    const ref = createRef<StrudelConsoleHandle>();
    const play = vi.fn();
    const stop = vi.fn();
    const { container } = render(<StrudelConsole ref={ref} code="s('bd')" isOpen={true} onCodeChange={vi.fn()} />);
    const editorElement = container.querySelector('strudel-editor') as HTMLElement & {
      editor?: { play: () => void; stop: () => void };
    };
    editorElement.editor = { play, stop };

    ref.current?.play();
    ref.current?.stop();

    expect(play).toHaveBeenCalledTimes(1);
    expect(stop).toHaveBeenCalledTimes(1);
  });
});

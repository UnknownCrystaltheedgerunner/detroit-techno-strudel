import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StrudelConsole } from './StrudelConsole';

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
});

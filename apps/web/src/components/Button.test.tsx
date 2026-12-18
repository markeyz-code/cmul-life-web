import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('fires click handlers and shows a disabled loading state', () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Start</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<Button loading onClick={onClick}>Start</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});

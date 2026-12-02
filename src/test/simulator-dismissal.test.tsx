import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LabDrawer } from '@/components/lab/lab-sections';

vi.mock('@/components/lab/simulator-workstation', () => ({ SimulatorWorkstation: () => null }));

afterEach(cleanup);
describe('Simulator stays open until explicitly closed', () => {
  it('does not close when Escape is pressed', () => {
    const onClose = vi.fn();
    render(<LabDrawer id="boot-trainer" onClose={onClose} />);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });
  it('closes when its standard close icon is explicitly clicked', () => {
    const onClose = vi.fn();
    render(<LabDrawer id="boot-trainer" onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /^Close$/ }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
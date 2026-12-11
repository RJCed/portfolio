import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FEATURED_OBJECTS } from '../../astronomy/data/catalogue';
import { FeaturedObjectList } from './FeaturedObjectList';

describe('FeaturedObjectList', () => {
  it('exposes every featured object as a button', () => {
    render(<FeaturedObjectList objects={FEATURED_OBJECTS} selectedId={null} onSelect={() => {}} />);

    expect(screen.getAllByRole('button')).toHaveLength(FEATURED_OBJECTS.length);
    expect(screen.getByRole('button', { name: /orion nebula/i })).toBeInTheDocument();
  });

  it('reports the selection through onSelect and aria-pressed', async () => {
    const onSelect = vi.fn();
    render(
      <FeaturedObjectList objects={FEATURED_OBJECTS} selectedId="sirius" onSelect={onSelect} />,
    );

    expect(screen.getByRole('button', { name: /sirius/i })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(screen.getByRole('button', { name: /vega/i }));
    expect(onSelect).toHaveBeenCalledWith('vega');
  });
});

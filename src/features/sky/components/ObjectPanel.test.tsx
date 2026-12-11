import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FEATURED_OBJECTS } from '../../astronomy/data/catalogue';
import { ObjectPanel } from './ObjectPanel';

const withImage = FEATURED_OBJECTS.find((object) => object.image)!;
const withoutImage = FEATURED_OBJECTS.find((object) => !object.image)!;

describe('ObjectPanel', () => {
  it('renders sourced facts and the image credit for an object with a verified image', () => {
    render(<ObjectPanel object={withImage} position={null} onClose={() => {}} />);

    expect(screen.getByRole('dialog', { name: withImage.name })).toBeInTheDocument();
    expect(screen.getByText(withImage.image!.credit, { exact: false })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /image source/i })).toHaveAttribute(
      'href',
      withImage.image!.sourcePageUrl,
    );
  });

  it('marks unsourced values as not recorded instead of inventing them', () => {
    render(<ObjectPanel object={withoutImage} position={null} onClose={() => {}} />);

    expect(screen.getByText(/no verified image/i)).toBeInTheDocument();
    expect(screen.getAllByText(/not recorded/i).length).toBeGreaterThan(0);
  });

  it('shows the current altitude and flags objects below the horizon', () => {
    render(
      <ObjectPanel
        object={withImage}
        position={{ altitude: -12.4, azimuth: 275 }}
        onClose={() => {}}
      />,
    );

    expect(screen.getByText(/below the horizon/i)).toBeInTheDocument();
  });

  it('focuses the close button and closes on Escape', async () => {
    const onClose = vi.fn();
    render(<ObjectPanel object={withImage} position={null} onClose={onClose} />);

    const close = screen.getByRole('button', {
      name: new RegExp(`close information about ${withImage.name}`, 'i'),
    });
    expect(close).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

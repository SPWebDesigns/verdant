// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddToCart } from './add-to-cart';

const addToCart = vi.fn();
vi.mock('@/app/actions', () => ({ addToCart: (...args: unknown[]) => addToCart(...args) }));

const variants = [
  { sku: 'MON-S', label: 'Small', price: 39, stock: 0 },
  { sku: 'MON-M', label: 'Medium', price: 57, stock: 3 },
  { sku: 'MON-L', label: 'Large', price: 81, stock: 20 },
];

describe('AddToCart', () => {
  beforeEach(() => addToCart.mockReset());

  it('preselects the first in-stock option and disables sold-out ones', () => {
    render(<AddToCart variants={variants} />);
    expect(screen.getByLabelText('Medium')).toBeChecked();
    expect(screen.getByLabelText('Small')).toBeDisabled();
    expect(screen.getByTestId('price')).toHaveTextContent('$57.00');
    expect(screen.getByText('Only 3 left')).toBeInTheDocument();
  });

  it('updates the price when another size is picked', async () => {
    render(<AddToCart variants={variants} />);
    await userEvent.click(screen.getByLabelText('Large'));
    expect(screen.getByTestId('price')).toHaveTextContent('$81.00');
  });

  it('adds the selected variant and confirms', async () => {
    addToCart.mockResolvedValue({ ok: true, message: 'Added to cart' });
    render(<AddToCart variants={variants} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(addToCart).toHaveBeenCalledWith('MON-M');
    expect(await screen.findByRole('status')).toHaveTextContent('Added to cart');
  });

  it('shows the server error message', async () => {
    addToCart.mockResolvedValue({ ok: false, message: 'Only 3 left in stock.' });
    render(<AddToCart variants={variants} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(await screen.findByText('Only 3 left in stock.')).toBeInTheDocument();
  });
});

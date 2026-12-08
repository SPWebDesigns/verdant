// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { OrderSummary } from './order-summary';

describe('OrderSummary', () => {
  it('nudges toward free shipping', () => {
    render(<OrderSummary subtotal={50} shipping={6.9} total={56.9} remainingForFreeShipping={25} />);
    expect(screen.getByText('Add $25.00 more for free standard shipping')).toBeInTheDocument();
    expect(screen.getByTestId('order-total')).toHaveTextContent('$56.90');
  });

  it('celebrates when free shipping is unlocked', () => {
    render(<OrderSummary subtotal={80} shipping={0} total={80} remainingForFreeShipping={0} />);
    expect(screen.getByText(/unlocked free standard shipping/)).toBeInTheDocument();
    expect(screen.getByText('Free')).toBeInTheDocument();
  });
});

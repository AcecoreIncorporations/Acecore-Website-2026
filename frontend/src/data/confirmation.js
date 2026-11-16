import { isCheckoutReady } from '../lib/quoteSession';

export const confirmationCopy = {
  title: 'Order confirmed',
  support:
    'Your Powercell order has been received. We’ll keep you updated as it moves through fulfillment.',
  orderLabel: 'ORDER',
  statusEyebrow: 'Current status',
  salesContactTitle: 'Speak with our sales team to learn more about your order',
  emptyTitle: 'No confirmed order found.',
  emptyDescription: 'Place an order from checkout to see confirmation details.',
  emptyCheckout: 'Return to Checkout',
  emptyPricing: 'Return to Pricing',
};

export const orderStatuses = {
  received: {
    id: 'received',
    label: 'Order received',
    description: 'We’re preparing your order.',
    progress: 0.78,
  },
  preparing: {
    id: 'preparing',
    label: 'Preparing your Powercell',
    description: 'Your unit is being prepared and checked before dispatch.',
    progress: 0.5,
  },
  shipped: {
    id: 'shipped',
    label: 'On the way',
    description: 'Tracking details will be shared as your order ships.',
    progress: 0.82,
  },
  delivered: {
    id: 'delivered',
    label: 'Delivered',
    description: 'Your Powercell has been delivered.',
    progress: 1,
  },
};

export function getOrderStatus(order) {
  return orderStatuses[order?.status] || orderStatuses.received;
}

export function formatOrderDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function confirmationEmptyAction() {
  return isCheckoutReady()
    ? { to: '/checkout', label: confirmationCopy.emptyCheckout }
    : { to: '/pricing', label: confirmationCopy.emptyPricing };
}

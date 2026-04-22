export const ORDER_STATUSES = [
  { value: 'order_placed', label: 'Order Placed' },
  { value: 'order_received', label: 'Order Received' },
  { value: 'order_preparing', label: 'Order Preparing' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' }
];

export function getStatusIndex(status) {
  return ORDER_STATUSES.findIndex((item) => item.value === status);
}

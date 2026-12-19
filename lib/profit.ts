/** Net profit for a sale: revenue minus product cost minus all recorded fees. */
export function calculateNetProfit(opts: {
  sellingPrice: number;
  quantity: number;
  purchaseCost: number;
  deliveryFee: number;
  otherExpenses: number;
  platformFees?: number;
}) {
  const { sellingPrice, quantity, purchaseCost, deliveryFee, otherExpenses, platformFees = 0 } = opts;
  const revenue = sellingPrice * quantity;
  const cost = purchaseCost * quantity;
  const net = revenue - cost - deliveryFee - otherExpenses - platformFees;
  const margin = revenue > 0 ? (net / revenue) * 100 : 0;
  return { revenue, cost, net, margin };
}

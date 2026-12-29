import type { OptionChoice, OrderItemSpecs, Product } from '../types.ts';

function findDelta(choices: OptionChoice[] | undefined, selectedLabel: string | undefined): number {
  if (!choices || !selectedLabel) return 0;
  const found = choices.find((c) => c.label === selectedLabel);
  return found ? found.priceDelta : 0;
}

export function calculateDiscountPercent(product: Product, quantity: number): number {
  const tiers = [...(product.options.qtyTiers || [])].sort((a, b) => b.minQty - a.minQty);
  for (const tier of tiers) {
    if (quantity >= tier.minQty) {
      return tier.discountPercent;
    }
  }
  return 0;
}

export function calculatePriceBreakdown(
  product: Product,
  specs: OrderItemSpecs,
  quantity: number,
): {
  rawUnitPrice: number;
  discountPercent: number;
  unitPrice: number;
  subtotal: number;
} {
  const safeQty = Math.max(product.min_qty || 1, Math.floor(Number(quantity) || 0));
  const opts = product.options;

  const deltaSum =
    findDelta(opts.shapes, specs.shape) +
    findDelta(opts.papers, specs.paper) +
    findDelta(opts.sizes, specs.size) +
    findDelta(opts.finishes, specs.finish) +
    findDelta(opts.colors, specs.color) +
    findDelta(opts.designs, specs.designStyle);

  const rawUnitPrice = Math.max(100, product.base_price + deltaSum);
  const discountPercent = calculateDiscountPercent(product, safeQty);
  const unitPrice = Math.round(rawUnitPrice * (1 - discountPercent / 100));
  const subtotal = unitPrice * safeQty;

  return {
    rawUnitPrice,
    discountPercent,
    unitPrice,
    subtotal,
  };
}

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export type PriceLike = {
  price: number | string;
  stock_status?: string | null;
  pharmacy_id?: string | null;
};

function isOutOfStock(status: string | null | undefined) {
  return (status ?? "").toLowerCase().includes("out");
}

function toNumber(value: number | string) {
  return typeof value === "number" ? value : Number(value);
}

export function sortPricesAscending<T extends PriceLike>(rows: T[]): T[] {
  return [...rows].sort((a, b) => {
    const aOut = isOutOfStock(a.stock_status);
    const bOut = isOutOfStock(b.stock_status);
    if (aOut !== bOut) return aOut ? 1 : -1;
    return toNumber(a.price) - toNumber(b.price);
  });
}

export function cheapestInStock<T extends PriceLike>(rows: T[]): T | null {
  const inStock = rows.filter((r) => !isOutOfStock(r.stock_status));
  if (inStock.length === 0) return null;
  return sortPricesAscending(inStock)[0] ?? null;
}

export function savingsPercent(basePrice: number, altPrice: number): number {
  if (basePrice <= 0 || altPrice <= 0 || altPrice >= basePrice) return 0;
  return Math.round(((basePrice - altPrice) / basePrice) * 100);
}

export type GenericLike = {
  id: string;
  name: string;
  is_generic: boolean;
  salt_composition_id: string | null;
};

export function matchGenericAlternatives(brand: GenericLike, all: GenericLike[]): GenericLike[] {
  if (!brand.salt_composition_id) return [];
  return all
    .filter(
      (item) =>
        item.id !== brand.id &&
        item.is_generic &&
        item.salt_composition_id !== null &&
        item.salt_composition_id === brand.salt_composition_id,
    )
    .sort((a, b) => a.name.localeCompare(b.name));
}

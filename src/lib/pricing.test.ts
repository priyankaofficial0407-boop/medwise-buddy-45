import { describe, expect, it } from "vitest";
import {
  cheapestInStock,
  matchGenericAlternatives,
  savingsPercent,
  sortPricesAscending,
  type GenericLike,
  type PriceLike,
} from "@/lib/pricing";

describe("sortPricesAscending", () => {
  it("sorts ascending by numeric price", () => {
    const rows: PriceLike[] = [{ price: "30" }, { price: 10 }, { price: 20 }];
    expect(sortPricesAscending(rows).map((r) => r.price)).toEqual([10, 20, "30"]);
  });

  it("pushes out-of-stock entries to the end regardless of price", () => {
    const rows: PriceLike[] = [
      { price: 5, stock_status: "Out of Stock" },
      { price: 50 },
      { price: 10 },
    ];
    const sorted = sortPricesAscending(rows);
    expect(sorted.map((r) => r.price)).toEqual([10, 50, 5]);
  });

  it("does not mutate the input array", () => {
    const rows: PriceLike[] = [{ price: 3 }, { price: 1 }];
    const copy = [...rows];
    sortPricesAscending(rows);
    expect(rows).toEqual(copy);
  });
});

describe("cheapestInStock", () => {
  it("returns null when there are no rows", () => {
    expect(cheapestInStock([])).toBeNull();
  });

  it("returns null when everything is out of stock", () => {
    const rows: PriceLike[] = [{ price: 10, stock_status: "out of stock" }];
    expect(cheapestInStock(rows)).toBeNull();
  });

  it("returns the cheapest in-stock row", () => {
    const rows: PriceLike[] = [{ price: 100 }, { price: 5, stock_status: "Out" }, { price: 20 }];
    expect(cheapestInStock(rows)?.price).toBe(20);
  });
});

describe("savingsPercent", () => {
  it("computes rounded integer percent savings", () => {
    expect(savingsPercent(100, 75)).toBe(25);
    expect(savingsPercent(100, 33)).toBe(67);
  });

  it("returns 0 for invalid or non-beneficial inputs", () => {
    expect(savingsPercent(0, 10)).toBe(0);
    expect(savingsPercent(-10, 5)).toBe(0);
    expect(savingsPercent(100, 0)).toBe(0);
    expect(savingsPercent(100, -5)).toBe(0);
    expect(savingsPercent(100, 100)).toBe(0);
    expect(savingsPercent(100, 150)).toBe(0);
  });
});

describe("matchGenericAlternatives", () => {
  const brand: GenericLike = {
    id: "1",
    name: "Brand X",
    is_generic: false,
    salt_composition_id: "salt-1",
  };

  it("matches same salt composition, generic, excluding itself, sorted by name", () => {
    const all: GenericLike[] = [
      brand,
      { id: "2", name: "Zeta Generic", is_generic: true, salt_composition_id: "salt-1" },
      { id: "3", name: "Alpha Generic", is_generic: true, salt_composition_id: "salt-1" },
      { id: "4", name: "Wrong Salt", is_generic: true, salt_composition_id: "salt-2" },
      { id: "5", name: "Not Generic", is_generic: false, salt_composition_id: "salt-1" },
      { id: "1", name: "Brand X Duplicate", is_generic: true, salt_composition_id: "salt-1" },
    ];
    const result = matchGenericAlternatives(brand, all);
    expect(result.map((r) => r.name)).toEqual(["Alpha Generic", "Zeta Generic"]);
  });

  it("returns empty array when brand has no salt composition id", () => {
    const noSalt: GenericLike = {
      id: "9",
      name: "No Salt",
      is_generic: false,
      salt_composition_id: null,
    };
    expect(matchGenericAlternatives(noSalt, [])).toEqual([]);
  });

  it("excludes rows with null salt composition id", () => {
    const all: GenericLike[] = [
      { id: "2", name: "Null Salt", is_generic: true, salt_composition_id: null },
    ];
    expect(matchGenericAlternatives(brand, all)).toEqual([]);
  });
});

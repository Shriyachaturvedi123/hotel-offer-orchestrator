import { SupplierHotel } from "../types";

const supplierA: SupplierHotel[] = [
  { hotelId: "a1", name: "Holtin", price: 6000, city: "delhi", commissionPct: 10, supplier: "Supplier A" },
  { hotelId: "a2", name: "Radison", price: 5900, city: "delhi", commissionPct: 13, supplier: "Supplier A" },
  { hotelId: "a3", name: "The Grand", price: 7200, city: "delhi", commissionPct: 15, supplier: "Supplier A" },
  { hotelId: "a4", name: "Lake View", price: 4100, city: "jaipur", commissionPct: 12, supplier: "Supplier A" }
];

const supplierB: SupplierHotel[] = [
  { hotelId: "b1", name: "Holtin", price: 5340, city: "delhi", commissionPct: 20, supplier: "Supplier B" },
  { hotelId: "b2", name: "Radison", price: 6300, city: "delhi", commissionPct: 11, supplier: "Supplier B" },
  { hotelId: "b3", name: "City Palace", price: 4800, city: "delhi", commissionPct: 18, supplier: "Supplier B" },
  { hotelId: "b4", name: "Pink Orchid", price: 3900, city: "jaipur", commissionPct: 14, supplier: "Supplier B" }
];

export function getSupplierHotels(supplier: "A" | "B", city: string): SupplierHotel[] {
  const source = supplier === "A" ? supplierA : supplierB;
  return source.filter((hotel) => hotel.city.toLowerCase() === city.toLowerCase());
}

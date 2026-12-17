export type Product = {
  id: string;
  name: string;
  price: number;
  type: string;
  tag?: string;
  address: string;
  available: boolean;
  userId: string;
};
export type Line = { product: Product; quantity: number };
export type Order = {
  id: string;
  itemName: string;
  quantity: number;
  totalPrice: number;
  orderTime?: { seconds: number };
  status: string;
  address: string;
};
export function sameListing(a: Product, b?: Product) {
  return (
    b?.available &&
    a.userId === b.userId &&
    a.price === b.price &&
    a.name === b.name &&
    a.address === b.address &&
    a.type === b.type
  );
}
export function validProduct(p: Product) {
  return (
    p.available === true &&
    Number.isFinite(p.price) &&
    p.price > 0 &&
    [p.name, p.type, p.address, p.userId].every(
      (x) => typeof x === "string" && x.trim(),
    )
  );
}
export const money = (n: number) => "₹" + n.toFixed(2).replace(/\.00$/, "");

import {
  collection,
  doc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { sameListing, type Product, type Line } from "./types";
export async function checkout(
  lines: Line[],
  buyerId: string,
  delivery: { name: string; phone: string; address: string },
) {
  const refs = lines.map(() => doc(collection(db, "orders")));
  await runTransaction(db, async (tx) => {
    const snaps = await Promise.all(
      lines.map((l) => tx.get(doc(db, "products", l.product.id))),
    );
    lines.forEach(({ product: p, quantity }, i) => {
      if (!sameListing(p, snaps[i].data() as Product)) throw Error("changed");
      tx.set(refs[i], {
        ...delivery,
        buyerId,
        sellerId: p.userId,
        productId: p.id,
        itemName: p.name,
        quantity,
        totalPrice: p.price * quantity,
        orderTime: serverTimestamp(),
        status: "Pending",
        payment: "COD",
      });
    });
  });
}

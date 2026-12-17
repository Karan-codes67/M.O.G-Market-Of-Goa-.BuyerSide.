const password = process.env.MOG_DEMO_PASSWORD;
if (!password || password.length < 6)
  throw Error("Set MOG_DEMO_PASSWORD with at least six characters");
const { initializeApp } = require("firebase/app");
const {
  getAuth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} = require("firebase/auth");
const {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  getDoc,
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  setDoc,
  serverTimestamp,
} = require("firebase/firestore");
async function client(name) {
  const app = initializeApp(
      { projectId: "demo-mog", apiKey: "demo-key" },
      name,
    ),
    auth = getAuth(app),
    db = getFirestore(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099");
  connectFirestoreEmulator(db, "127.0.0.1", 8085);
  const email = name + "@example.test";
  const { user } = await signInWithEmailAndPassword(
    auth,
    email,
    password,
  ).catch(() => createUserWithEmailAndPassword(auth, email, password));
  return [db, user.uid];
}
async function denied(task) {
  try {
    await task;
    throw Error("unexpected access");
  } catch (e) {
    if (e.code !== "permission-denied") throw e;
  }
}
async function test() {
  let [b, buyerId] = await client("buyer"),
    [s, sellerId] = await client("seller"),
    [x] = await client("other");
  const order = {
    buyerId,
    sellerId,
    itemName: "Bebinca",
    productId: "Bebinca",
    quantity: 1,
    totalPrice: 95,
    status: "Pending",
    payment: "COD",
    name: "Local Example",
    address: "Test Road, Goa",
    phone: "9000000000",
    orderTime: serverTimestamp(),
  };
  const r = doc(collection(b, "orders")),
    other = doc(x, "orders", r.id),
    seller = doc(s, "orders", r.id);
  await denied(setDoc(r, { ...order, totalPrice: 1 }));
  await setDoc(r, order);
  await denied(getDoc(other));
  await denied(updateDoc(other, { status: "Accepted" }));
  await denied(getDocs(collection(s, "orders")));
  await denied(updateDoc(seller, { status: "Delivered" }));
  await denied(updateDoc(r, { status: "Accepted" }));
  await updateDoc(r, { status: "Cancelled" });
  await denied(updateDoc(seller, { status: "Accepted" }));
  console.log("PASS price, isolation, status and cancellation");
}
test()
  .then(() => process.exit())
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });

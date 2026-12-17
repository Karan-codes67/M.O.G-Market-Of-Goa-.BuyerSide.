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
  setDoc,
} = require("firebase/firestore");
async function run() {
  let app = initializeApp({ projectId: "demo-mog", apiKey: "demo-key" }),
    auth = getAuth(app),
    db = getFirestore(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099");
  connectFirestoreEmulator(db, "127.0.0.1", 8085);
  for (const email of ["buyer@example.test", "seller@example.test"]) {
    let { user } = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    ).catch(() => signInWithEmailAndPassword(auth, email, password));
    await setDoc(doc(db, "users", user.uid), { username: "Anita", email });
    if (email.startsWith("seller"))
      for (const [name, type, price, tag] of [
        ["Goan fish thali", "Non-Veg", 240, "bestseller"],
        ["Bebinca", "Dessert", 95, "special"],
        ["Chana ros", "Veg", 80, "mustTry"],
        ["Kokum cooler", "Beverage", 65, ""],
      ])
        await setDoc(doc(db, "products", name), {
          userId: user.uid,
          name,
          type,
          price,
          tag,
          address: "Fontainhas, Panaji",
          available: true,
        });
  }
}
run()
  .then(() => process.exit())
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });

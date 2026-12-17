import { useState, useEffect, useRef } from "react";
import {
  Text,
  View,
  ScrollView,
  Image,
  Pressable,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { signOut, type User } from "firebase/auth";
import {
  collection,
  onSnapshot,
  query,
  where,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db, auth } from "./firebase";
import {
  type Product,
  type Order,
  type Line,
  sameListing,
  validProduct,
  money,
} from "./types";
import { Button, Field, pink, s, muted } from "./ui";
import { checkout } from "./orders";
const tags: Record<string, string> = {
  bestseller: "Best sellers",
  special: "Today’s special",
  mustTry: "Must try",
};
const icons: Record<string, React.ComponentProps<typeof Ionicons>["name"]> = {
  Veg: "leaf",
  "Non-Veg": "fish",
  Dessert: "ice-cream",
  Beverage: "cafe",
};
const tabs = ["Market", "Bag", "Orders", "Account"];
function Filters({
  values,
  current,
  select,
}: {
  values: string[];
  current: string;
  select: (s: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 7 }}
    >
      {values.map((x) => (
        <Pressable
          key={x}
          onPress={() => select(x)}
          style={{
            backgroundColor: x === current ? pink : "#fae7ed",
            paddingHorizontal: 10,
            paddingVertical: 11,
            borderRadius: 24,
          }}
        >
          <Text
            style={[
              s.link,
              { fontSize: 13, color: x === current ? "white" : pink },
            ]}
          >
            {x}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
export default function Market({ user }: { user: User }) {
  const { tab } = useLocalSearchParams<{ tab: string }>(),
    active = tabs.includes(tab) ? tab : "Market";
  const [products, setProducts] = useState<Product[]>(),
    [orders, setOrders] = useState<Order[]>(),
    [bag, setBag] = useState<Line[]>([]);
  const [search, setSearch] = useState(""),
    [type, setType] = useState("All"),
    [tag, setTag] = useState("All dishes");
  const [name, setName] = useState(user.displayName || ""),
    [phone, setPhone] = useState(""),
    [address, setAddress] = useState("");
  const [error, setError] = useState(""),
    [menuError, setMenuError] = useState(false),
    [orderError, setOrderError] = useState(false),
    [retry, setRetry] = useState(0),
    [busy, setBusy] = useState(false);
  const [cancelId, setCancelId] = useState("");
  const lock = useRef(false);
  function go(next: string) {
    setError("");
    setCancelId("");
    router.setParams({ tab: next });
  }
  useEffect(() => {
    const stop = onSnapshot(
      collection(db, "products"),
      (snap) =>
        setProducts(
          snap.docs
            .map((d) => ({ ...d.data(), id: d.id }) as Product)
            .filter((p) => validProduct(p) && p.userId !== user.uid)
            .sort((a, b) => a.name.localeCompare(b.name)),
        ),
      () => setMenuError(true),
    );
    const end = onSnapshot(
      query(collection(db, "orders"), where("buyerId", "==", user.uid)),
      (snap) =>
        setOrders(
          snap.docs
            .map((d) => ({ ...d.data(), id: d.id }) as Order)
            .sort(
              (a, b) =>
                (b.orderTime?.seconds || 0) - (a.orderTime?.seconds || 0),
            ),
        ),
      () => setOrderError(true),
    );
    return () => {
      stop();
      end();
    };
  }, [user.uid, retry]);
  const results = products?.filter(
    (p) =>
      (type === "All" || p.type === type) &&
      (tag === "All dishes" || tags[p.tag || ""] === tag) &&
      (p.name + " " + p.address)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const count = bag.reduce((n, l) => n + l.quantity, 0),
    total =
      bag.reduce(
        (n, l) => n + Math.round(l.product.price * 100) * l.quantity,
        0,
      ) / 100;
  const stale = (p: Product) =>
    !sameListing(
      p,
      products?.find((x) => x.id === p.id),
    );
  function step(p: Product) {
    const q = bag.find((l) => l.product.id === p.id)?.quantity || 0;
    function change(quantity: number) {
      if (lock.current) return;
      setError("");
      if (!q && bag.length >= 10)
        return setError("Check out up to 10 different dishes at a time.");
      setBag(
        quantity === 0
          ? bag.filter((l) => l.product.id !== p.id)
          : q
            ? bag.map((l) => (l.product.id === p.id ? { ...l, quantity } : l))
            : [...bag, { product: p, quantity }],
      );
    }
    return q ? (
      <View style={[s.row, { gap: 6 }]}>
        <Button soft title="−" onPress={() => change(q - 1)} />
        <Text style={s.link}>{q}</Text>
        <Button
          soft
          title="+"
          disabled={q >= 20}
          onPress={() => change(q + 1)}
        />
      </View>
    ) : (
      <Button soft title="Add +" onPress={() => change(1)} />
    );
  }
  async function place() {
    if (lock.current) return;
    if (
      name.trim().length < 2 ||
      !/^[6-9][0-9]{9}$/.test(phone) ||
      address.trim().length < 10
    )
      return setError(
        "Enter a name, a 10-digit Indian mobile number and a full delivery address.",
      );
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await checkout(bag, user.uid, {
        name: name.trim(),
        phone,
        address: address.trim(),
      });
      setBag([]);
      go("Orders");
    } catch (e: any) {
      setError(
        e.message === "changed"
          ? "A dish changed. Remove it and add it again."
          : "Order failed. Check your connection and menu availability. " +
              (e.code || ""),
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const warning = !!error && <Text style={s.error}>{error}</Text>;
  const retryButton = (
    <Button
      soft
      title="Could not load · Retry"
      onPress={() => {
        setMenuError(false);
        setOrderError(false);
        setRetry(retry + 1);
      }}
    />
  );
  return (
    <>
      <View style={[s.row, { padding: 18, justifyContent: "space-between" }]}>
        <View>
          <Text style={s.label}>M O G / BUYER</Text>
          <Text style={s.title}>
            {active === "Market"
              ? "Market of Goa"
              : active === "Bag"
                ? "Your bag"
                : active}
          </Text>
        </View>
        <Pressable
          onPress={() => go("Bag")}
          style={[
            s.row,
            { backgroundColor: "#fbe1e9", padding: 12, borderRadius: 25 },
          ]}
        >
          <Ionicons name="bag-handle-outline" size={21} color={pink} />
          <Text style={s.link}>{count}</Text>
        </Pressable>
      </View>
      {active === "Market" ? (
        <>
          <FlatList
            keyboardShouldPersistTaps="handled"
            data={results}
            contentContainerStyle={[s.body, { paddingTop: 0, gap: 10 }]}
            ListHeaderComponent={
              <View style={{ gap: 13 }}>
                <Image source={require("../assets/goa.png")} style={s.art} />
                <Field
                  placeholder="Search dishes or areas"
                  value={search}
                  onChangeText={setSearch}
                  clearButtonMode="while-editing"
                />
                <Filters
                  values={["All", ...Object.keys(icons)]}
                  current={type}
                  select={setType}
                />
                <Filters
                  values={["All dishes", ...Object.values(tags)]}
                  current={tag}
                  select={setTag}
                />
                <Text style={s.h}>
                  {tag} <Text style={s.small}>{results?.length}</Text>
                </Text>
                {menuError && retryButton}
                {warning}
              </View>
            }
            ListEmptyComponent={
              !products && !menuError ? (
                <ActivityIndicator />
              ) : (
                <Text style={s.small}>
                  {products?.length
                    ? "No matches. Try a different filter."
                    : "No dishes available right now."}
                </Text>
              )
            }
            renderItem={({ item: p }) => (
              <View style={[s.card, s.row, { padding: 12 }]}>
                <View
                  style={{
                    backgroundColor: p.type === "Veg" ? "#e3f3e5" : "#fff0dd",
                    borderRadius: 16,
                    padding: 11,
                  }}
                >
                  <Ionicons
                    name={icons[p.type] || "restaurant"}
                    size={25}
                    color={p.type === "Veg" ? "#227052" : "#ad5120"}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.label, { letterSpacing: 0 }]}>
                    {[p.type, tags[p.tag || ""]].filter(Boolean).join(" · ")}
                  </Text>
                  <Text style={s.h}>{p.name}</Text>
                  <Text style={s.small}>{p.address}</Text>
                  <Text style={s.link}>{money(p.price)}</Text>
                </View>
                {step(p)}
              </View>
            )}
          />
          {!!count && (
            <View style={{ padding: 10 }}>
              <Button
                title={"View bag   ·   " + money(total)}
                onPress={() => go("Bag")}
              />
            </View>
          )}
        </>
      ) : (
        <ScrollView
          key={active}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.body}
        >
          {active === "Bag" &&
            (count ? (
              <>
                {bag.map(({ product: p, quantity }) => (
                  <View style={s.card} key={p.id}>
                    <View style={s.row}>
                      <View style={{ flex: 1 }}>
                        <Text style={s.h}>{p.name}</Text>
                        <Text style={s.small}>{p.address}</Text>
                        <Text style={s.link}>{money(p.price * quantity)}</Text>
                      </View>
                      {step(p)}
                    </View>
                    {stale(p) && (
                      <Button
                        soft
                        title="Listing changed · Remove"
                        onPress={() =>
                          setBag(bag.filter((l) => l.product.id !== p.id))
                        }
                      />
                    )}
                  </View>
                ))}
                <Text style={s.h}>Delivery details</Text>
                <Field
                  value={name}
                  onChangeText={setName}
                  placeholder="Recipient name"
                  maxLength={70}
                />
                <Field
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Mobile number"
                  keyboardType="phone-pad"
                  maxLength={10}
                />
                <Field
                  value={address}
                  onChangeText={setAddress}
                  placeholder="House, street, area and PIN code"
                  maxLength={250}
                  multiline
                />
                <View style={s.card}>
                  <Text style={s.label}>CASH ON DELIVERY</Text>
                  <Text style={s.h}>Total due {money(total)}</Text>
                  <Text style={s.small}>
                    No delivery fee. Each dish is a separate order. Sellers
                    receive your delivery details and confirm availability
                    individually.
                  </Text>
                </View>
                {warning}
                <Button
                  title={
                    busy ? "Placing orders…" : "Place order · " + money(total)
                  }
                  disabled={
                    busy || menuError || bag.some((l) => stale(l.product))
                  }
                  onPress={place}
                />
              </>
            ) : (
              <Button title="Browse dishes" onPress={() => go("Market")} />
            ))}
          {active === "Orders" && (
            <>
              {warning}
              {orderError ? (
                retryButton
              ) : !orders ? (
                <ActivityIndicator />
              ) : !orders.length ? (
                <Text style={s.small}>Your orders will appear here.</Text>
              ) : (
                orders.map((o) => (
                  <View key={o.id} style={s.card}>
                    <Text style={s.label}>
                      {o.status} · #{o.id.slice(-6)}
                    </Text>
                    <Text style={s.h}>
                      {o.quantity} × {o.itemName}
                    </Text>
                    <Text style={s.link}>
                      {money(o.totalPrice)} · Cash on delivery
                    </Text>
                    <Text style={s.small}>{o.address}</Text>
                    <Text style={s.small}>
                      {o.orderTime &&
                        new Date(o.orderTime.seconds * 1000).toLocaleString()}
                    </Text>
                    {o.status === "Pending" && (
                      <Button
                        soft
                        title={
                          cancelId === o.id
                            ? "Confirm cancellation"
                            : "Cancel order"
                        }
                        onPress={() =>
                          cancelId !== o.id
                            ? setCancelId(o.id)
                            : updateDoc(doc(db, "orders", o.id), {
                                status: "Cancelled",
                              }).catch(() =>
                                setError(
                                  "Could not cancel. Check the latest status.",
                                ),
                              )
                        }
                      />
                    )}
                  </View>
                ))
              )}
            </>
          )}
          {active === "Account" && (
            <>
              <Text style={s.h}>{user.email}</Text>
              <Button
                title="Sign out"
                onPress={() => {
                  go("Market");
                  signOut(auth);
                }}
              />
            </>
          )}
        </ScrollView>
      )}
      <View
        style={[
          s.row,
          {
            backgroundColor: "white",
            paddingVertical: 12,
            borderTopWidth: 1,
            borderColor: "#f1dfe6",
          },
        ]}
      >
        {tabs.map((t, i) => (
          <Pressable
            accessibilityRole="tab"
            key={t}
            style={{ alignItems: "center", flex: 1, gap: 4 }}
            onPress={() => go(t)}
          >
            <Ionicons
              name={
                (
                  [
                    "storefront-outline",
                    "bag-outline",
                    "receipt-outline",
                    "person-outline",
                  ] as const
                )[i]
              }
              size={22}
              color={active === t ? pink : muted}
            />
            <Text
              style={{
                color: active === t ? pink : muted,
                fontWeight: "700",
                fontSize: 12,
              }}
            >
              {t}
            </Text>
          </Pressable>
        ))}
      </View>
    </>
  );
}

import { useState } from "react";
import { Image, Text, ScrollView, View } from "react-native";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { Button, Field, s, pink } from "./ui";
export default function Login({ hold }: { hold: (b: boolean) => void }) {
  const [join, setJoin] = useState(false),
    [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [pass, setPassword] = useState(""),
    [msg, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [show, setShow] = useState(false);
  async function submit(reset = false) {
    if (busy) return;
    if (!email.trim() || (!reset && (!pass || (join && !name.trim()))))
      return setMessage("Please fill in all fields.");
    if (!reset && join && pass.length < 6)
      return setMessage("Use at least six characters for your password.");
    setBusy(true);
    hold(true);
    setMessage("");
    try {
      if (reset) {
        await sendPasswordResetEmail(auth, email.trim());
        setMessage("Check your inbox for a reset link.");
      } else if (join) {
        const { user } = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          pass,
        );
        try {
          await updateProfile(user, { displayName: name.trim() });
          await setDoc(doc(db, "users", user.uid), {
            username: name.trim(),
            email: user.email,
            role: "buyer",
          });
        } catch {
          await signOut(auth);
          setJoin(false);
          setMessage(
            "Account created. Profile could not be saved. Sign in to continue.",
          );
        }
      } else await signInWithEmailAndPassword(auth, email.trim(), pass);
    } catch (e: any) {
      setMessage(
        e.code === "auth/email-already-in-use"
          ? "Email already registered. Try signing in."
          : e.code === "auth/invalid-credential"
            ? "Check your email and password."
            : "Could not continue. " + (e.code || "Check your connection."),
      );
    } finally {
      setBusy(false);
      hold(false);
    }
  }
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        s.body,
        { flexGrow: 1, justifyContent: "center" },
      ]}
    >
      <Text style={s.label}>M O G / BUYER</Text>
      <Text style={[s.title, { fontSize: 36, color: pink }]}>
        Market of Goa
      </Text>
      <Image style={s.art} source={require("../assets/goa.png")} />
      <View style={s.card}>
        <Text style={s.h}>{join ? "Create your account" : "Welcome back"}</Text>
        {join && (
          <Field
            placeholder="Full name"
            value={name}
            onChangeText={setName}
            maxLength={70}
          />
        )}
        <Field
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <Field
          placeholder="Password"
          secureTextEntry={!show}
          value={pass}
          onChangeText={setPassword}
          autoCapitalize="none"
        />
        <View style={[s.row, { justifyContent: "space-between" }]}>
          <Text style={s.link} onPress={() => setShow(!show)}>
            {show ? "Hide" : "Show"} password
          </Text>
          {!join && (
            <Text style={s.link} onPress={() => submit(true)}>
              Forgot password?
            </Text>
          )}
        </View>
        {!!msg && <Text style={s.error}>{msg}</Text>}
        <Button
          title={busy ? "Please wait…" : join ? "Create account" : "Sign in"}
          onPress={() => submit()}
          disabled={busy}
        />
        <Button
          soft
          title={join ? "Back to sign in" : "Create a buyer account"}
          disabled={busy}
          onPress={() => {
            setJoin(!join);
            setMessage("");
          }}
        />
      </View>
    </ScrollView>
  );
}

import {
  StyleSheet,
  Pressable,
  Text,
  TextInput,
  type TextInputProps,
} from "react-native";
export const pink = "#AD1457",
  ink = "#331825",
  muted = "#785f68";
export const s = StyleSheet.create({
  page: {
    flex: 1,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    backgroundColor: "#fffaf7",
  },
  body: { padding: 18, gap: 15 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  card: {
    padding: 15,
    borderRadius: 20,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#f0dfe3",
    gap: 10,
  },
  title: { fontSize: 27, fontWeight: "900", color: ink, letterSpacing: -0.9 },
  h: { fontSize: 18, fontWeight: "800", color: ink },
  small: { fontSize: 13, lineHeight: 19, color: muted },
  label: { fontSize: 11, fontWeight: "800", letterSpacing: 1.4, color: pink },
  field: {
    paddingHorizontal: 15,
    paddingVertical: 13,
    minHeight: 49,
    borderWidth: 1,
    borderColor: "#e6d5d9",
    backgroundColor: "white",
    borderRadius: 14,
    fontSize: 16,
    color: ink,
  },
  btn: {
    backgroundColor: pink,
    borderRadius: 14,
    minHeight: 46,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 14,
  },
  link: { color: pink, fontWeight: "700", fontSize: 15 },
  art: { width: "100%", height: 134, borderRadius: 19 },
  error: { color: "#aa1931", fontWeight: "600", lineHeight: 20 },
});
export function Button({
  title,
  onPress,
  soft = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  soft?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        soft && { backgroundColor: "#fce4ed" },
        (pressed || disabled) && { opacity: 0.55 },
      ]}
    >
      <Text style={[s.link, !soft && { color: "white" }]}>{title}</Text>
    </Pressable>
  );
}
export function Field(p: TextInputProps) {
  return (
    <TextInput
      accessibilityLabel={p.placeholder}
      placeholderTextColor="#846f76"
      style={s.field}
      {...p}
    />
  );
}

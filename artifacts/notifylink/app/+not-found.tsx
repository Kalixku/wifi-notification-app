import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

export default function NotFoundScreen() {
  const colors = useColors();

  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.code, { color: colors.textSecondary }]}>404</Text>
        <Text style={[styles.title, { color: colors.text }]}>
          This screen doesn&apos;t exist.
        </Text>
        <Link href="/" style={styles.link}>
          <Text style={[styles.linkText, { color: colors.primary }]}>
            Go to home screen
          </Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  code: { fontSize: 64, fontWeight: "700", marginBottom: 8 },
  title: { fontSize: 20, fontWeight: "500", marginBottom: 16 },
  link: { paddingVertical: 15 },
  linkText: { fontSize: 16, fontWeight: "500" },
});

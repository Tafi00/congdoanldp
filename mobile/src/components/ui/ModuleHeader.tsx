import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ArrowLeft } from "./icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePortal } from "../../context/PortalContext";
import { FONTS } from "../../theme/tokens";

export function ModuleHeader({
  title,
  subtitle,
  tone = "red",
  right,
}: {
  title: string;
  subtitle?: string;
  tone?: "red" | "blue" | "orange";
  right?: React.ReactNode;
}) {
  const { colors } = usePortal();
  const insets = useSafeAreaInsets();

  const gradient: [string, string] =
    tone === "blue"
      ? [colors.blueDark, colors.blue]
      : tone === "orange"
        ? ["#9a3412", colors.orange]
        : [colors.redDark, colors.red];

  return (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.bar, { paddingTop: Math.max(insets.top + 8, 16) }]}
    >
      <View style={styles.row}>
        <Pressable
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/(tabs)");
          }}
          hitSlop={10}
          style={styles.backBtn}
          accessibilityLabel="Quay lại"
        >
          <ArrowLeft size={21} color="#ffffff" />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {right}
      </View>
      <View style={[styles.goldLine, { backgroundColor: colors.gold }]} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 17,
    lineHeight: 22,
  },
  subtitle: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    marginTop: 1,
  },
  goldLine: {
    height: 3,
    marginHorizontal: -14,
  },
});

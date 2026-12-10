import { Image } from "expo-image";
import { Check, ChevronRight } from "./icons";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { resolveAssetUrl } from "../../api/client";
import { getInitials } from "../../data/constants";
import { triggerHaptic, usePortal } from "../../context/PortalContext";
import { FONTS, RADIUS, SHADOW } from "../../theme/tokens";

export type ButtonVariant =
  | "primary"
  | "blue"
  | "orange"
  | "outline"
  | "soft"
  | "ghost"
  | "danger";

export function AppButton({
  title,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon,
  fullWidth = false,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = usePortal();
  const isDisabled = disabled || loading;

  const bgMap: Record<ButtonVariant, string> = {
    primary: colors.red,
    blue: colors.blue,
    orange: colors.orange,
    outline: colors.card,
    soft: colors.soft,
    ghost: "transparent",
    danger: colors.redSoft,
  };

  const textMap: Record<ButtonVariant, string> = {
    primary: colors.white,
    blue: colors.white,
    orange: colors.white,
    outline: colors.ink,
    soft: colors.ink,
    ghost: colors.blueText,
    danger: colors.redText,
  };

  const borderColor =
    variant === "outline"
      ? colors.line
      : variant === "danger"
        ? colors.redSoft
        : "transparent";

  const height = size === "sm" ? 36 : size === "lg" ? 50 : 44;
  const paddingHorizontal = size === "sm" ? 12 : size === "lg" ? 20 : 16;
  const fontSize = size === "sm" ? 13 : size === "lg" ? 16 : 14;

  return (
    <Pressable
      onPress={() => {
        if (isDisabled) return;
        triggerHaptic("light");
        onPress();
      }}
      disabled={isDisabled}
      style={({ pressed }) => [
        {
          minHeight: height,
          paddingHorizontal,
          borderRadius: RADIUS.sm,
          backgroundColor: bgMap[variant],
          borderWidth: variant === "outline" ? 1 : 0,
          borderColor,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 7,
          opacity: isDisabled ? 0.55 : pressed ? 0.86 : 1,
          alignSelf: fullWidth ? "stretch" : "auto",
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textMap[variant]} />
      ) : (
        <>
          {icon}
          <Text
            style={{
              color: textMap[variant],
              fontFamily: FONTS.semibold,
              fontSize,
            }}
            numberOfLines={1}
          >
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function Card({
  children,
  style,
  padded = true,
  elevated = false,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  elevated?: boolean;
}) {
  const { colors } = usePortal();
  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderRadius: RADIUS.md,
          borderWidth: 1,
          borderColor: colors.line,
          overflow: "hidden",
          padding: padded ? 14 : 0,
        },
        elevated ? SHADOW.card : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export type TagTone = "red" | "blue" | "orange" | "ok" | "gold" | "neutral";

export function Tag({
  label,
  tone = "red",
  style,
}: {
  label: string;
  tone?: TagTone;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = usePortal();
  const bg: Record<TagTone, string> = {
    red: colors.redSoft,
    blue: colors.blueSoft,
    orange: colors.orangeSoft,
    ok: colors.okSoft,
    gold: colors.goldSoft,
    neutral: colors.soft,
  };
  const fg: Record<TagTone, string> = {
    red: colors.redText,
    blue: colors.blueText,
    orange: colors.orangeText,
    ok: colors.ok,
    gold: colors.goldText,
    neutral: colors.mut,
  };
  return (
    <View
      style={[
        {
          backgroundColor: bg[tone],
          paddingHorizontal: 10,
          paddingVertical: 3,
          borderRadius: RADIUS.pill,
          alignSelf: "flex-start",
        },
        style,
      ]}
    >
      <Text
        style={{
          color: fg[tone],
          fontFamily: FONTS.semibold,
          fontSize: 12,
          lineHeight: 16,
        }}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

export function Avatar({
  name,
  src,
  size = 40,
  bg,
  verified = false,
}: {
  name: string;
  src?: string | null;
  size?: number;
  bg?: string;
  verified?: boolean;
}) {
  const { colors } = usePortal();
  const uri = resolveAssetUrl(src);
  const bgColor = bg || colors.blue;
  return (
    <View style={{ width: size, height: size, position: "relative" }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bgColor,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {uri ? (
          <Image
            source={{ uri }}
            style={{ width: size, height: size }}
            contentFit="cover"
            transition={150}
          />
        ) : (
          <Text
            style={{
              color: "#ffffff",
              fontFamily: FONTS.bold,
              fontSize: Math.max(12, Math.round(size * 0.36)),
            }}
          >
            {getInitials(name)}
          </Text>
        )}
      </View>
      {verified && (
        <View
          style={{
            position: "absolute",
            right: -2,
            bottom: -2,
            width: Math.max(16, Math.round(size * 0.34)),
            height: Math.max(16, Math.round(size * 0.34)),
            borderRadius: 99,
            backgroundColor: colors.ok,
            borderWidth: 2,
            borderColor: colors.card,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Check size={Math.max(9, Math.round(size * 0.2))} color="#fff" strokeWidth={3} />
        </View>
      )}
    </View>
  );
}

export function ChipBar({
  items,
  selected,
  onSelect,
  accent = "ink",
  style,
}: {
  items: string[];
  selected: string;
  onSelect: (val: string) => void;
  accent?: "ink" | "red" | "blue" | "orange";
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = usePortal();
  const activeBg =
    accent === "red"
      ? colors.red
      : accent === "blue"
        ? colors.blue
        : accent === "orange"
          ? colors.orange
          : colors.ink;
  const activeText = accent === "ink" ? colors.bg : "#ffffff";

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipRow}
      style={style}
    >
      {items.map((item) => {
        const active = item === selected;
        return (
          <Pressable
            key={item}
            onPress={() => {
              triggerHaptic("light");
              onSelect(item);
            }}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: RADIUS.pill,
              backgroundColor: active ? activeBg : colors.card,
              borderWidth: 1,
              borderColor: active ? activeBg : colors.line,
            }}
          >
            <Text
              style={{
                fontFamily: FONTS.semibold,
                fontSize: 13,
                color: active ? activeText : colors.ink,
              }}
            >
              {item}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors } = usePortal();
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: FONTS.extrabold,
            fontSize: 18,
            color: colors.ink,
            letterSpacing: -0.2,
          }}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={{
              fontFamily: FONTS.regular,
              fontSize: 13,
              color: colors.mut,
              marginTop: 2,
            }}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={{ flexDirection: "row", alignItems: "center", gap: 2, paddingVertical: 4 }}
        >
          <Text
            style={{
              fontFamily: FONTS.semibold,
              fontSize: 13,
              color: colors.redText,
            }}
          >
            {actionLabel}
          </Text>
          <ChevronRight size={15} color={colors.redText} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function FormField({
  label,
  error,
  multiline,
  style,
  ...rest
}: TextInputProps & {
  label: string;
  error?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = usePortal();
  return (
    <View style={[{ marginBottom: 12 }, style]}>
      <Text
        style={{
          fontFamily: FONTS.semibold,
          fontSize: 13,
          color: colors.ink,
          marginBottom: 6,
        }}
      >
        {label}
      </Text>
      <TextInput
        placeholderTextColor={colors.mut}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        style={{
          backgroundColor: colors.soft,
          borderWidth: 1,
          borderColor: error ? colors.red : colors.line,
          borderRadius: RADIUS.sm,
          paddingHorizontal: 12,
          paddingVertical: multiline ? 11 : 10,
          minHeight: multiline ? 96 : 44,
          fontFamily: FONTS.regular,
          fontSize: 15,
          color: colors.ink,
        }}
        {...rest}
      />
      {error ? (
        <Text
          style={{
            fontFamily: FONTS.medium,
            fontSize: 12,
            color: colors.redText,
            marginTop: 4,
          }}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

export function DateBadge({
  month,
  day,
  accent,
}: {
  month: string;
  day: number | string;
  accent?: string;
}) {
  const { colors } = usePortal();
  return (
    <View
      style={{
        width: 58,
        borderRadius: RADIUS.sm,
        borderWidth: 1,
        borderColor: colors.line,
        overflow: "hidden",
        backgroundColor: colors.card,
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: "100%",
          backgroundColor: accent || colors.red,
          paddingVertical: 3,
          alignItems: "center",
        }}
      >
        <Text
          style={{
            color: "#ffffff",
            fontFamily: FONTS.semibold,
            fontSize: 11,
          }}
          numberOfLines={1}
        >
          {month}
        </Text>
      </View>
      <Text
        style={{
          color: colors.ink,
          fontFamily: FONTS.extrabold,
          fontSize: 21,
          paddingVertical: 4,
        }}
      >
        {day}
      </Text>
    </View>
  );
}

export function ProgressBar({
  value,
  max,
  color,
}: {
  value: number;
  max: number;
  color?: string;
}) {
  const { colors } = usePortal();
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <View
      style={{
        height: 7,
        borderRadius: 99,
        backgroundColor: colors.soft,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          width: `${pct}%`,
          height: "100%",
          borderRadius: 99,
          backgroundColor: color || colors.red,
        }}
      />
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  subtitle,
  actionTitle,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  actionTitle?: string;
  onAction?: () => void;
}) {
  const { colors } = usePortal();
  return (
    <Card style={{ alignItems: "center", paddingVertical: 28, paddingHorizontal: 20 }}>
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          backgroundColor: colors.soft,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 12,
        }}
      >
        {icon}
      </View>
      <Text
        style={{
          fontFamily: FONTS.bold,
          fontSize: 16,
          color: colors.ink,
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={{
            fontFamily: FONTS.regular,
            fontSize: 13,
            color: colors.mut,
            textAlign: "center",
            marginTop: 4,
            lineHeight: 19,
          }}
        >
          {subtitle}
        </Text>
      ) : null}
      {actionTitle && onAction ? (
        <AppButton
          title={actionTitle}
          onPress={onAction}
          size="sm"
          style={{ marginTop: 14 }}
        />
      ) : null}
    </Card>
  );
}

export function LoadingList({ count = 3 }: { count?: number }) {
  const { colors } = usePortal();
  return (
    <View style={{ gap: 12 }}>
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx}>
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: colors.soft,
              }}
            />
            <View style={{ flex: 1, gap: 6 }}>
              <View
                style={{
                  height: 14,
                  width: "65%",
                  borderRadius: 6,
                  backgroundColor: colors.soft,
                }}
              />
              <View
                style={{
                  height: 11,
                  width: "40%",
                  borderRadius: 6,
                  backgroundColor: colors.soft,
                }}
              />
            </View>
          </View>
          <View
            style={{
              height: 12,
              width: "92%",
              borderRadius: 6,
              backgroundColor: colors.soft,
              marginTop: 12,
            }}
          />
          <View
            style={{
              height: 12,
              width: "70%",
              borderRadius: 6,
              backgroundColor: colors.soft,
              marginTop: 8,
            }}
          />
        </Card>
      ))}
    </View>
  );
}

export function ToastBanner() {
  const { toast, colors } = usePortal();
  if (!toast.visible || !toast.text) return null;

  const bg =
    toast.tone === "ok"
      ? colors.ok
      : toast.tone === "error"
        ? colors.red
        : "#1a1c22";

  return (
    <View pointerEvents="none" style={styles.toastWrap}>
      <View style={[styles.toastBox, SHADOW.elevated, { backgroundColor: bg }]}>
        <Text style={styles.toastText}>{toast.text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 10,
  },
  toastWrap: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 96,
    alignItems: "center",
    zIndex: 999,
  },
  toastBox: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
    maxWidth: 420,
  },
  toastText: {
    color: "#ffffff",
    fontFamily: FONTS.semibold,
    fontSize: 13.5,
    textAlign: "center",
  },
});

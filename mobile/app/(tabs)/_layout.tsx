import { Image } from "expo-image";
import { router, Tabs } from "expo-router";
import { Home, ShoppingBag, User, Users } from "../../src/components/ui/icons";
import React, { type ComponentProps } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "../../src/components/ui/Primitives";
import { triggerHaptic, usePortal } from "../../src/context/PortalContext";
import { FONTS, SHADOW } from "../../src/theme/tokens";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const AI_MASCOT = require("../../assets/ai-bust.webp");

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

function CustomTabBar({ state, emitter, navigateToTab }: TabBarProps) {
  const { colors, unreadCount, user } = usePortal();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        SHADOW.elevated,
        {
          backgroundColor: colors.tabBg,
          borderTopColor: colors.line,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}
    >
      {state.routes.map((route, idx) => {
        const isFocused = state.index === idx;

        if (route.name === "ai-placeholder") {
          return (
            <Pressable
              key={route.key}
              onPress={() => {
                triggerHaptic("medium");
                router.push("/ai-chat");
              }}
              style={styles.aiWrap}
              accessibilityLabel="Mở Trợ lý AI Công đoàn"
            >
              <View
                style={[
                  styles.aiCircle,
                  {
                    borderColor: colors.card,
                    backgroundColor: colors.blueSoft,
                  },
                ]}
              >
                <Image
                  source={AI_MASCOT}
                  style={styles.aiImg}
                  contentFit="cover"
                />
              </View>
              <Text
                style={[
                  styles.label,
                  { color: colors.blueText, fontFamily: FONTS.bold },
                ]}
              >
                Hỏi AI
              </Text>
            </Pressable>
          );
        }

        const onPress = () => {
          triggerHaptic("light");
          const event = emitter.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        let label = "Trang chủ";
        let activeColor = colors.red;
        if (route.name === "community") {
          label = "Cộng đồng";
          activeColor = colors.blue;
        } else if (route.name === "market") {
          label = "Chợ & Ưu đãi";
          activeColor = colors.orange;
        } else if (route.name === "profile") {
          label = "Cá nhân";
          activeColor = colors.red;
        }

        const tint = isFocused ? activeColor : colors.mut;

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            style={styles.tabItem}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
          >
            <View style={styles.iconBox}>
              {route.name === "index" && (
                <Home size={22} color={tint} strokeWidth={isFocused ? 2.4 : 2} />
              )}
              {route.name === "community" && (
                <>
                  <Users size={22} color={tint} strokeWidth={isFocused ? 2.4 : 2} />
                  {unreadCount > 0 && (
                    <View
                      style={[
                        styles.badge,
                        { backgroundColor: colors.red, borderColor: colors.tabBg },
                      ]}
                    >
                      <Text style={styles.badgeTxt}>
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </Text>
                    </View>
                  )}
                </>
              )}
              {route.name === "market" && (
                <ShoppingBag
                  size={22}
                  color={tint}
                  strokeWidth={isFocused ? 2.4 : 2}
                />
              )}
              {route.name === "profile" &&
                (user ? (
                  <View
                    style={{
                      padding: 1.5,
                      borderRadius: 99,
                      borderWidth: 1.5,
                      borderColor: isFocused ? colors.red : "transparent",
                    }}
                  >
                    <Avatar
                      name={user.fullName}
                      src={user.avatarUrl}
                      size={23}
                      bg={user.role === "admin" ? colors.red : colors.blue}
                    />
                  </View>
                ) : (
                  <User size={22} color={tint} strokeWidth={isFocused ? 2.4 : 2} />
                ))}
            </View>
            <Text
              style={[
                styles.label,
                {
                  color: tint,
                  fontFamily: isFocused ? FONTS.bold : FONTS.medium,
                },
              ]}
              numberOfLines={1}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: "Trang chủ" }} />
      <Tabs.Screen name="community" options={{ title: "Cộng đồng" }} />
      <Tabs.Screen name="ai-placeholder" options={{ title: "Hỏi AI" }} />
      <Tabs.Screen name="market" options={{ title: "Chợ & Ưu đãi" }} />
      <Tabs.Screen name="profile" options={{ title: "Cá nhân" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderTopWidth: 1,
    paddingTop: 6,
    paddingHorizontal: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingVertical: 4,
  },
  iconBox: {
    position: "relative",
    width: 28,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -8,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  badgeTxt: {
    color: "#ffffff",
    fontFamily: FONTS.bold,
    fontSize: 9.5,
  },
  aiWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 4,
  },
  aiCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    marginTop: -28,
    marginBottom: 2,
    borderWidth: 3,
    overflow: "hidden",
    shadowColor: "#0b3d91",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 12,
    elevation: 8,
  },
  aiImg: {
    width: "100%",
    height: "100%",
  },
});

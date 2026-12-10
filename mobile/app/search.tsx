import { router } from "expo-router";
import { ArrowLeft, ChevronRight, Search, X } from "../src/components/ui/icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "../src/api/client";
import { PortalIcon } from "../src/components/ui/PortalIcon";
import { Card, Tag } from "../src/components/ui/Primitives";
import { usePortal } from "../src/context/PortalContext";
import {
  pageIdToRoute,
  QUICK_MODULES,
  type PageId,
} from "../src/data/constants";
import { FONTS, RADIUS } from "../src/theme/tokens";

export default function SearchScreen() {
  const { colors } = usePortal();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [hits, setHits] = useState<
    Array<{ label: string; tag: string; page: PageId }>
  >([]);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setHits([]);
      return;
    }
    const timer = setTimeout(() => {
      setLoading(true);
      void api
        .search(q)
        .then((res) => setHits(res.items))
        .catch(() => setHits([]))
        .finally(() => setLoading(false));
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.line,
            paddingTop: Math.max(insets.top + 8, 14),
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.soft }]}
        >
          <ArrowLeft size={20} color={colors.ink} />
        </Pressable>
        <View
          style={[
            styles.inputWrap,
            { backgroundColor: colors.soft, borderColor: colors.line },
          ]}
        >
          <Search size={17} color={colors.mut} />
          <TextInput
            autoFocus
            value={query}
            onChangeText={setQuery}
            placeholder="Tìm tin tức, văn bản, phúc lợi, việc làm..."
            placeholderTextColor={colors.mut}
            style={[styles.input, { color: colors.ink }]}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")} hitSlop={8}>
              <X size={16} color={colors.mut} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
      >
        {query.trim().length > 0 ? (
          loading ? (
            <View style={styles.centerRow}>
              <ActivityIndicator color={colors.red} />
              <Text
                style={{
                  fontFamily: FONTS.medium,
                  color: colors.mut,
                  fontSize: 14,
                }}
              >
                Đang tìm kiếm trên toàn hệ thống...
              </Text>
            </View>
          ) : hits.length > 0 ? (
            <Card padded={false}>
              {hits.map((hit, idx) => (
                <Pressable
                  key={`${hit.page}-${idx}`}
                  onPress={() => {
                    router.replace(pageIdToRoute(hit.page) as never);
                  }}
                  style={[
                    styles.hitRow,
                    idx < hits.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.line,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontFamily: FONTS.semibold,
                        fontSize: 14.5,
                        color: colors.ink,
                      }}
                    >
                      {hit.label}
                    </Text>
                  </View>
                  <Tag label={hit.tag} tone="blue" />
                  <ChevronRight size={16} color={colors.mut} />
                </Pressable>
              ))}
            </Card>
          ) : (
            <Card>
              <Text
                style={{
                  fontFamily: FONTS.semibold,
                  fontSize: 14.5,
                  color: colors.ink,
                  textAlign: "center",
                }}
              >
                Không tìm thấy kết quả cho &ldquo;{query.trim()}&rdquo;
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.regular,
                  fontSize: 13,
                  color: colors.mut,
                  textAlign: "center",
                  marginTop: 4,
                }}
              >
                Thử từ khóa khác như: Mái ấm, BHXH, tăng ca, chứng chỉ, sự kiện
              </Text>
            </Card>
          )
        ) : (
          <View style={{ gap: 10 }}>
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 13,
                color: colors.mut,
              }}
            >
              TRUY CẬP NHANH PHÂN KHU
            </Text>
            <Card padded={false}>
              {QUICK_MODULES.map((m, idx) => (
                <Pressable
                  key={m.id}
                  onPress={() => router.replace(m.route as never)}
                  style={[
                    styles.hitRow,
                    idx < QUICK_MODULES.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.line,
                    },
                  ]}
                >
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      backgroundColor: colors.soft,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <PortalIcon name={m.icon} size={17} color={colors.red} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontFamily: FONTS.bold,
                        fontSize: 14,
                        color: colors.ink,
                      }}
                    >
                      {m.label}
                    </Text>
                    <Text
                      style={{
                        fontFamily: FONTS.regular,
                        fontSize: 12,
                        color: colors.mut,
                      }}
                    >
                      {m.shortDesc}
                    </Text>
                  </View>
                  <ChevronRight size={16} color={colors.mut} />
                </Pressable>
              ))}
            </Card>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  inputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 42,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 15,
  },
  body: {
    padding: 14,
  },
  centerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 28,
  },
  hitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});

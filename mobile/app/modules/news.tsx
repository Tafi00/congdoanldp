import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { api, resolveAssetUrl, type NewsDto } from "../../src/api/client";
import { BottomSheetModal } from "../../src/components/ui/BottomSheetModal";
import { ModuleHeader } from "../../src/components/ui/ModuleHeader";
import {
  Card,
  ChipBar,
  LoadingList,
  Tag,
} from "../../src/components/ui/Primitives";
import { usePortal } from "../../src/context/PortalContext";
import { hueToBg, NEWS_CATS } from "../../src/data/constants";
import { FONTS, RADIUS } from "../../src/theme/tokens";

export default function NewsScreen() {
  const { colors, showToast } = usePortal();
  const [items, setItems] = useState<NewsDto[]>([]);
  const [cat, setCat] = useState("Tất cả");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [readerItem, setReaderItem] = useState<NewsDto | null>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await api.getNews(cat);
      setItems(res.items);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải tin tức", "error");
    } finally {
      setLoading(false);
    }
  }, [cat, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ModuleHeader
        title="Tin tức & Thông báo"
        subtitle="Cập nhật hoạt động chính thức Công đoàn phường Sài Gòn"
      />
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await loadData();
              setRefreshing(false);
            }}
            tintColor={colors.red}
          />
        }
        contentContainerStyle={styles.body}
      >
        <ChipBar
          items={NEWS_CATS}
          selected={cat}
          onSelect={setCat}
          accent="red"
          style={{ marginBottom: 14 }}
        />

        {loading ? (
          <LoadingList count={3} />
        ) : (
          <View style={{ gap: 12 }}>
            {items.map((n, idx) => {
              const imgUri = resolveAssetUrl(n.imageUrl);
              const isLead = idx === 0;
              return (
                <Pressable key={n.id} onPress={() => setReaderItem(n)}>
                  <Card padded={false} elevated>
                    {isLead ? (
                      <>
                        <View style={styles.leadImg}>
                          {imgUri ? (
                            <Image
                              source={{ uri: imgUri }}
                              style={StyleSheet.absoluteFill}
                              contentFit="cover"
                            />
                          ) : (
                            <LinearGradient
                              colors={hueToBg(n.h)}
                              style={StyleSheet.absoluteFill}
                            />
                          )}
                        </View>
                        <View style={{ padding: 14, gap: 6 }}>
                          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                            <Tag label={n.c} tone="red" />
                            <Text style={{ fontFamily: FONTS.medium, fontSize: 12, color: colors.mut }}>
                              {n.d}
                            </Text>
                          </View>
                          <Text style={{ fontFamily: FONTS.extrabold, fontSize: 17, color: colors.ink, lineHeight: 23 }}>
                            {n.t}
                          </Text>
                          <Text style={{ fontFamily: FONTS.regular, fontSize: 13.5, color: colors.mut, lineHeight: 20 }}>
                            {n.x}
                          </Text>
                        </View>
                      </>
                    ) : (
                      <View style={{ flexDirection: "row", gap: 12, padding: 12 }}>
                        <View style={styles.thumbImg}>
                          {imgUri ? (
                            <Image
                              source={{ uri: imgUri }}
                              style={StyleSheet.absoluteFill}
                              contentFit="cover"
                            />
                          ) : (
                            <LinearGradient
                              colors={hueToBg(n.h)}
                              style={StyleSheet.absoluteFill}
                            />
                          )}
                        </View>
                        <View style={{ flex: 1, gap: 4 }}>
                          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                            <Tag label={n.c} tone="blue" />
                            <Text style={{ fontFamily: FONTS.medium, fontSize: 11.5, color: colors.mut }}>
                              {n.d}
                            </Text>
                          </View>
                          <Text
                            style={{ fontFamily: FONTS.bold, fontSize: 14.5, color: colors.ink, lineHeight: 20 }}
                            numberOfLines={2}
                          >
                            {n.t}
                          </Text>
                          <Text
                            style={{ fontFamily: FONTS.regular, fontSize: 12.5, color: colors.mut }}
                            numberOfLines={2}
                          >
                            {n.x}
                          </Text>
                        </View>
                      </View>
                    )}
                  </Card>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <BottomSheetModal
        visible={Boolean(readerItem)}
        onClose={() => setReaderItem(null)}
        title={readerItem?.t || ""}
        subtitle={readerItem ? `${readerItem.c} • ${readerItem.d}` : undefined}
      >
        {readerItem && (
          <View style={{ gap: 12 }}>
            {readerItem.imageUrl ? (
              <Image
                source={{ uri: resolveAssetUrl(readerItem.imageUrl) }}
                style={{ width: "100%", height: 210, borderRadius: RADIUS.md }}
                contentFit="cover"
              />
            ) : null}
            <Text style={{ fontFamily: FONTS.semibold, fontSize: 15, color: colors.ink, lineHeight: 22 }}>
              {readerItem.x}
            </Text>
            <Text style={{ fontFamily: FONTS.regular, fontSize: 14.5, color: colors.ink, lineHeight: 23 }}>
              {readerItem.content || readerItem.x}
            </Text>
          </View>
        )}
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { padding: 14, paddingBottom: 32 },
  leadImg: {
    width: "100%",
    height: 190,
    backgroundColor: "#1a1c22",
  },
  thumbImg: {
    width: 96,
    height: 86,
    borderRadius: RADIUS.sm,
    overflow: "hidden",
    backgroundColor: "#1a1c22",
  },
});

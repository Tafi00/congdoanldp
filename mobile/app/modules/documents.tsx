import * as WebBrowser from "expo-web-browser";
import { Download, FileText } from "../../src/components/ui/icons";
import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { api, type DocDto } from "../../src/api/client";
import { ModuleHeader } from "../../src/components/ui/ModuleHeader";
import {
  AppButton,
  Card,
  ChipBar,
  EmptyState,
  LoadingList,
  Tag,
} from "../../src/components/ui/Primitives";
import { usePortal } from "../../src/context/PortalContext";
import { DOC_KINDS } from "../../src/data/constants";
import { FONTS } from "../../src/theme/tokens";

export default function DocumentsScreen() {
  const { colors, showToast } = usePortal();
  const [docs, setDocs] = useState<DocDto[]>([]);
  const [kind, setKind] = useState("Tất cả");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await api.getDocuments(kind);
      setDocs(res.items);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải văn bản", "error");
    } finally {
      setLoading(false);
    }
  }, [kind, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ModuleHeader
        title="Văn bản & Biểu mẫu"
        subtitle="Kế hoạch, hướng dẫn, quyết định & mẫu đơn hành chính"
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
          items={DOC_KINDS}
          selected={kind}
          onSelect={setKind}
          accent="red"
          style={{ marginBottom: 14 }}
        />

        {loading ? (
          <LoadingList count={3} />
        ) : docs.length === 0 ? (
          <EmptyState
            icon={<FileText size={24} color={colors.red} />}
            title="Chưa có văn bản trong mục này"
          />
        ) : (
          <View style={{ gap: 10 }}>
            {docs.map((doc) => (
              <Card key={doc.id} elevated>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <Tag label={doc.k} tone="red" />
                  <Text style={{ fontFamily: FONTS.semibold, fontSize: 12, color: colors.mut }}>
                    {doc.s} • {doc.d}
                  </Text>
                </View>
                <Text style={{ fontFamily: FONTS.extrabold, fontSize: 15, color: colors.ink, lineHeight: 21 }}>
                  {doc.t}
                </Text>
                {doc.summary ? (
                  <Text style={{ fontFamily: FONTS.regular, fontSize: 13, color: colors.mut, marginTop: 4, lineHeight: 19 }}>
                    {doc.summary}
                  </Text>
                ) : null}
                <AppButton
                  title="Xem / Tải văn bản"
                  variant="outline"
                  size="sm"
                  icon={<Download size={14} color={colors.red} />}
                  onPress={() =>
                    void WebBrowser.openBrowserAsync(api.documentDownloadUrl(doc.id))
                  }
                  style={{ marginTop: 10, alignSelf: "flex-start" }}
                />
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { padding: 14, paddingBottom: 32 },
});

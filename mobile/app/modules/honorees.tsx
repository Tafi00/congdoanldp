import { Award, Plus } from "../../src/components/ui/icons";
import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { api, type HonoreeDto } from "../../src/api/client";
import { BottomSheetModal } from "../../src/components/ui/BottomSheetModal";
import { ModuleHeader } from "../../src/components/ui/ModuleHeader";
import {
  AppButton,
  Avatar,
  Card,
  ChipBar,
  FormField,
  LoadingList,
  Tag,
} from "../../src/components/ui/Primitives";
import { usePortal } from "../../src/context/PortalContext";
import { HONOREE_CATS } from "../../src/data/constants";
import { FONTS } from "../../src/theme/tokens";

export default function HonoreesScreen() {
  const { colors, showToast } = usePortal();
  const [items, setItems] = useState<HonoreeDto[]>([]);
  const [cat, setCat] = useState("Tất cả");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [nomOpen, setNomOpen] = useState(false);
  const [nomName, setNomName] = useState("");
  const [nomUnit, setNomUnit] = useState("");
  const [nomAch, setNomAch] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await api.getHonorees();
      setItems(res.items);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải danh sách", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleNominate = async () => {
    if (!nomName.trim() || !nomUnit.trim() || !nomAch.trim()) {
      showToast("Vui lòng nhập đầy đủ thông tin người được đề cử", "error");
      return;
    }
    setSaving(true);
    try {
      await api.submitNomination({
        nomineeName: nomName.trim(),
        unionUnit: nomUnit.trim(),
        achievement: nomAch.trim(),
      });
      setNomOpen(false);
      setNomName("");
      setNomUnit("");
      setNomAch("");
      showToast("Đã gửi đề cử gương sáng tới Hội đồng thi đua!", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể gửi đề cử", "error");
    } finally {
      setSaving(false);
    }
  };

  const filtered = cat === "Tất cả" ? items : items.filter((i) => i.c === cat);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ModuleHeader
        title="Đoàn viên nêu gương"
        subtitle="Tôn vinh cá nhân tiêu biểu & đề cử gương sáng"
        right={
          <AppButton
            title="Đề cử"
            size="sm"
            variant="soft"
            icon={<Plus size={14} color={colors.ink} />}
            onPress={() => setNomOpen(true)}
          />
        }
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
          items={HONOREE_CATS}
          selected={cat}
          onSelect={setCat}
          accent="red"
          style={{ marginBottom: 14 }}
        />

        {loading ? (
          <LoadingList count={3} />
        ) : (
          <View style={{ gap: 12 }}>
            {filtered.map((h) => (
              <Card key={h.id} elevated>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Avatar name={h.n} size={50} bg={colors.red} />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", marginBottom: 3 }}>
                      <Tag label={h.c} tone="gold" />
                      <Tag label={h.y} tone="neutral" />
                    </View>
                    <Text style={{ fontFamily: FONTS.extrabold, fontSize: 16, color: colors.ink }}>
                      {h.n}
                    </Text>
                    <Text style={{ fontFamily: FONTS.medium, fontSize: 12.5, color: colors.mut }}>
                      {h.r} • {h.u}
                    </Text>
                  </View>
                </View>

                <Text
                  style={{
                    fontFamily: FONTS.regular,
                    fontSize: 14,
                    color: colors.ink,
                    lineHeight: 20,
                    marginTop: 10,
                  }}
                >
                  {h.a}
                </Text>

                <View style={styles.awardRow}>
                  <Award size={16} color={colors.goldText} />
                  <Text
                    style={{
                      fontFamily: FONTS.bold,
                      fontSize: 13,
                      color: colors.goldText,
                      flex: 1,
                    }}
                  >
                    {h.aw}
                  </Text>
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      <BottomSheetModal
        visible={nomOpen}
        onClose={() => setNomOpen(false)}
        title="Đề cử Đoàn viên tiêu biểu"
        subtitle="Giới thiệu đồng nghiệp có thành tích nổi bật hoặc việc làm đẹp"
        footer={
          <AppButton
            title="Gửi đề cử gương sáng"
            loading={saving}
            onPress={() => void handleNominate()}
            fullWidth
          />
        }
      >
        <FormField label="Họ và tên người được đề cử *" value={nomName} onChangeText={setNomName} placeholder="VD: Lê Hoàng Nam" />
        <FormField label="Đơn vị công tác / CĐCS *" value={nomUnit} onChangeText={setNomUnit} placeholder="VD: CĐCS Bệnh viện Q.1" />
        <FormField label="Thành tích / Sáng kiến / Việc tốt nổi bật *" value={nomAch} onChangeText={setNomAch} multiline placeholder="Mô tả cụ thể đóng góp nổi bật..." />
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { padding: 14, paddingBottom: 32 },
  awardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
});

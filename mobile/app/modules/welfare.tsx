import * as ImagePicker from "expo-image-picker";
import { CheckCircle2, Upload } from "../../src/components/ui/icons";
import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  api,
  uploadMediaAsset,
  type WelfareProgramDto,
  type WelfareRequestDto,
} from "../../src/api/client";
import { BottomSheetModal } from "../../src/components/ui/BottomSheetModal";
import { ModuleHeader } from "../../src/components/ui/ModuleHeader";
import { PortalIcon } from "../../src/components/ui/PortalIcon";
import {
  AppButton,
  Card,
  FormField,
  LoadingList,
  SectionHeader,
  Tag,
} from "../../src/components/ui/Primitives";
import { usePortal } from "../../src/context/PortalContext";
import { FONTS } from "../../src/theme/tokens";

export default function WelfareScreen() {
  const { colors, requireLogin, showToast } = usePortal();
  const [programs, setPrograms] = useState<WelfareProgramDto[]>([]);
  const [myRequests, setMyRequests] = useState<WelfareRequestDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedProgram, setSelectedProgram] = useState<WelfareProgramDto | null>(null);
  const [content, setContent] = useState("");
  const [attachUrl, setAttachUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await api.getWelfare();
      setPrograms(res.programs);
      setMyRequests(res.myRequests);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải phúc lợi", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const pickProof = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.85,
      });
      if (res.canceled || res.assets.length === 0) return;
      setUploading(true);
      const uploaded = await uploadMediaAsset(res.assets[0]);
      setAttachUrl(uploaded.url);
      showToast("Đã tải ảnh minh chứng", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải ảnh", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedProgram) return;
    if (content.trim().length < 10) {
      showToast("Vui lòng mô tả hoàn cảnh/lý do đề nghị hỗ trợ", "error");
      return;
    }
    setSaving(true);
    try {
      const created = await api.createWelfareRequest({
        programTitle: selectedProgram.t,
        content: content.trim(),
        attachmentUrl: attachUrl,
      });
      setMyRequests((prev) => [created, ...prev]);
      setSelectedProgram(null);
      setContent("");
      setAttachUrl("");
      showToast("Đã gửi đề nghị hỗ trợ phúc lợi!", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể gửi đề nghị", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ModuleHeader
        title="Chăm lo & Phúc lợi"
        subtitle="Mái ấm Công đoàn, học bổng, trợ cấp khó khăn"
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
        {loading ? (
          <LoadingList count={3} />
        ) : (
          <>
            <SectionHeader title="Các chương trình đang mở" />
            <View style={{ gap: 10, marginBottom: 18 }}>
              {programs.map((p) => (
                <Card key={p.id} elevated>
                  <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
                    <View
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        backgroundColor: colors.redSoft,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <PortalIcon name={p.n} size={20} color={colors.red} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Tag label={p.v} tone="ok" style={{ marginBottom: 5 }} />
                      <Text style={{ fontFamily: FONTS.extrabold, fontSize: 15.5, color: colors.ink }}>
                        {p.t}
                      </Text>
                      <Text style={{ fontFamily: FONTS.regular, fontSize: 13.5, color: colors.mut, marginTop: 4, lineHeight: 19 }}>
                        {p.x}
                      </Text>
                      <AppButton
                        title="Gửi đề nghị hỗ trợ"
                        size="sm"
                        style={{ marginTop: 10, alignSelf: "flex-start" }}
                        onPress={() => {
                          if (requireLogin("Đăng nhập để gửi đề nghị phúc lợi")) return;
                          setSelectedProgram(p);
                        }}
                      />
                    </View>
                  </View>
                </Card>
              ))}
            </View>

            {myRequests.length > 0 && (
              <View style={{ gap: 8 }}>
                <SectionHeader title="Đề nghị đã gửi của tôi" />
                {myRequests.map((r) => (
                  <Card key={r.id}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                      <Text style={{ fontFamily: FONTS.bold, fontSize: 14.5, color: colors.ink, flex: 1 }}>
                        {r.t}
                      </Text>
                      <Tag label={r.s} tone={r.k === "ok" ? "ok" : "gold"} />
                    </View>
                    <Text style={{ fontFamily: FONTS.regular, fontSize: 13, color: colors.mut, marginTop: 4 }}>
                      {r.content}
                    </Text>
                    <Text style={{ fontFamily: FONTS.medium, fontSize: 11.5, color: colors.mut, marginTop: 6 }}>
                      Ngày gửi: {r.d}
                    </Text>
                  </Card>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <BottomSheetModal
        visible={Boolean(selectedProgram)}
        onClose={() => setSelectedProgram(null)}
        title={selectedProgram?.t || "Đề nghị phúc lợi"}
        subtitle={selectedProgram?.v}
        footer={
          <AppButton
            title="Nộp hồ sơ đề nghị hỗ trợ"
            loading={saving}
            onPress={() => void handleSubmit()}
            fullWidth
          />
        }
      >
        <FormField
          label="Trình bày hoàn cảnh & nội dung đề nghị *"
          value={content}
          onChangeText={setContent}
          multiline
          placeholder="Nêu rõ hoàn cảnh, lý do cần hỗ trợ và thông tin liên hệ..."
        />
        <AppButton
          title={
            attachUrl
              ? "Đã đính kèm ảnh minh chứng (Đổi)"
              : "Đính kèm ảnh giấy xác nhận / minh chứng"
          }
          variant="outline"
          icon={
            attachUrl ? (
              <CheckCircle2 size={16} color={colors.ok} />
            ) : (
              <Upload size={16} color={colors.blue} />
            )
          }
          loading={uploading}
          onPress={() => void pickProof()}
          fullWidth
        />
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { padding: 14, paddingBottom: 32 },
});

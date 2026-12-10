import { router } from "expo-router";
import {
  Check,
  Megaphone,
  Plus,
  Search,
  ShieldAlert,
  UserCheck,
  X,
} from "../../src/components/ui/icons";
import React, { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  api,
  type AdminMemberDto,
  type AdminOverviewDto,
} from "../../src/api/client";
import { BottomSheetModal } from "../../src/components/ui/BottomSheetModal";
import { ModuleHeader } from "../../src/components/ui/ModuleHeader";
import {
  AppButton,
  Card,
  EmptyState,
  FormField,
  LoadingList,
  ProgressBar,
  SectionHeader,
  Tag,
} from "../../src/components/ui/Primitives";
import { usePortal } from "../../src/context/PortalContext";
import { FONTS, RADIUS } from "../../src/theme/tokens";

export default function AdminScreen() {
  const { colors, user, showToast, refreshBootstrap } = usePortal();
  const isOfficer = user?.role === "admin" || user?.role === "officer";

  const [tab, setTab] = useState<"queue" | "members" | "publish">("queue");
  const [overview, setOverview] = useState<AdminOverviewDto | null>(null);
  const [members, setMembers] = useState<AdminMemberDto[]>([]);
  const [memberQ, setMemberQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Publish modals
  const [annOpen, setAnnOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [evOpen, setEvOpen] = useState(false);
  const [evTitle, setEvTitle] = useState("");
  const [evLoc, setEvLoc] = useState("");
  const [evDay, setEvDay] = useState("20");
  const [evMonth, setEvMonth] = useState("Th.12");
  const [savingPub, setSavingPub] = useState(false);

  const loadAdmin = useCallback(async () => {
    if (!isOfficer) {
      setLoading(false);
      return;
    }
    try {
      const [ov, mem] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminMembers(memberQ.trim() || undefined),
      ]);
      setOverview(ov);
      setMembers(mem.items);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải dữ liệu quản trị", "error");
    } finally {
      setLoading(false);
    }
  }, [isOfficer, memberQ, showToast]);

  useEffect(() => {
    void loadAdmin();
  }, [loadAdmin]);

  const handleDecide = async (
    entity: string,
    id: string,
    decision: "approve" | "reject",
  ) => {
    try {
      await api.decideQueueItem(entity, id, decision);
      setOverview((prev) =>
        prev
          ? {
              ...prev,
              queue: prev.queue.filter((q) => !(q.entity === entity && q.id === id)),
              kpis: {
                ...prev.kpis,
                pendingQueue: Math.max(0, prev.kpis.pendingQueue - 1),
              },
            }
          : null,
      );
      showToast(
        decision === "approve" ? "Đã phê duyệt mục này!" : "Đã từ chối mục này",
        decision === "approve" ? "ok" : "default",
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể xử lý", "error");
    }
  };

  const handleToggleVerify = async (m: AdminMemberDto) => {
    try {
      const updated = await api.updateAdminMember(m.id, {
        verified: !m.verified,
        status: "active",
      });
      setMembers((prev) => prev.map((x) => (x.id === m.id ? updated : x)));
      showToast(
        updated.verified ? `Đã xác thực ${m.fullName}` : `Đã gỡ xác thực ${m.fullName}`,
        "ok",
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể cập nhật", "error");
    }
  };

  const handleSendAnn = async () => {
    if (!annTitle.trim()) {
      showToast("Vui lòng nhập tiêu đề thông báo", "error");
      return;
    }
    setSavingPub(true);
    try {
      await api.sendAdminAnnouncement({
        title: annTitle.trim(),
        content: annContent.trim(),
        audience: "Toàn thể đoàn viên",
        pinned: true,
      });
      setAnnOpen(false);
      setAnnTitle("");
      setAnnContent("");
      await refreshBootstrap();
      showToast("Đã phát hành & ghim thông báo chính thức!", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể đăng thông báo", "error");
    } finally {
      setSavingPub(false);
    }
  };

  const handleCreateEvent = async () => {
    if (!evTitle.trim() || !evLoc.trim()) {
      showToast("Vui lòng nhập tên và địa điểm sự kiện", "error");
      return;
    }
    setSavingPub(true);
    try {
      await api.createAdminEvent({
        title: evTitle.trim(),
        weekday: "Chủ nhật",
        dayNum: Number(evDay) || 20,
        monthLabel: evMonth.trim() || "Th.12",
        location: evLoc.trim(),
        capacity: 150,
      });
      setEvOpen(false);
      setEvTitle("");
      setEvLoc("");
      await refreshBootstrap();
      showToast("Đã tạo sự kiện Công đoàn mới!", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tạo sự kiện", "error");
    } finally {
      setSavingPub(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ModuleHeader
        title="Quản trị Cán bộ Công đoàn"
        subtitle="Duyệt hồ sơ, quản lý đoàn viên & phát hành thông báo"
        tone="blue"
      />

      {!isOfficer ? (
        <View style={styles.body}>
          <EmptyState
            icon={<ShieldAlert size={28} color={colors.red} />}
            title="Khu vực dành riêng cho Cán bộ Công đoàn"
            subtitle="Vui lòng đăng nhập bằng tài khoản Cán bộ / Ban Chấp hành để truy cập bảng điều khiển quản trị."
            actionTitle="Đăng nhập tài khoản Cán bộ"
            onAction={() => router.push("/auth?mode=login")}
          />
        </View>
      ) : (
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={async () => {
                setRefreshing(true);
                await loadAdmin();
                setRefreshing(false);
              }}
              tintColor={colors.blue}
            />
          }
          contentContainerStyle={styles.body}
        >
          {loading && !overview ? (
            <LoadingList count={3} />
          ) : (
            <>
              {/* 4 KPI Cards */}
              {overview && (
                <View style={styles.kpiGrid}>
                  {[
                    { label: "Đoàn viên", val: overview.kpis.totalMembers, tone: colors.blue },
                    { label: "Chờ duyệt", val: overview.kpis.pendingQueue, tone: colors.red },
                    { label: "Phản ánh mở", val: overview.kpis.unresolvedFeedback, tone: colors.orange },
                    { label: "Lịch dịch vụ", val: overview.kpis.totalBookings, tone: colors.ok },
                  ].map((k) => (
                    <Card key={k.label} style={{ width: "48.2%" }}>
                      <Text style={{ fontFamily: FONTS.extrabold, fontSize: 24, color: k.tone }}>
                        {k.val}
                      </Text>
                      <Text style={{ fontFamily: FONTS.semibold, fontSize: 12.5, color: colors.mut }}>
                        {k.label}
                      </Text>
                    </Card>
                  ))}
                </View>
              )}

              {/* Sub-tabs */}
              <View style={styles.tabs}>
                {[
                  { id: "queue" as const, label: `Hàng chờ (${overview?.queue.length ?? 0})` },
                  { id: "members" as const, label: `Đoàn viên (${members.length})` },
                  { id: "publish" as const, label: "Phát hành" },
                ].map((t) => {
                  const active = tab === t.id;
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => setTab(t.id)}
                      style={[
                        styles.tabPill,
                        {
                          backgroundColor: active ? colors.blue : colors.card,
                          borderColor: active ? colors.blue : colors.line,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: FONTS.bold,
                          fontSize: 12.5,
                          color: active ? "#fff" : colors.ink,
                        }}
                      >
                        {t.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Queue Tab */}
              {tab === "queue" && (
                <View style={{ gap: 10 }}>
                  {overview && overview.monthlyStats.length > 0 && (
                    <Card style={{ marginBottom: 4 }}>
                      <SectionHeader title="Hoạt động gần đây theo tháng" />
                      <View style={{ gap: 8 }}>
                        {overview.monthlyStats.slice(0, 4).map(([m, v1, v2]) => (
                          <View key={m} style={{ gap: 3 }}>
                            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                              <Text style={{ fontFamily: FONTS.semibold, fontSize: 12.5, color: colors.ink }}>
                                {m}
                              </Text>
                              <Text style={{ fontFamily: FONTS.medium, fontSize: 12, color: colors.mut }}>
                                {v1 + v2} lượt
                              </Text>
                            </View>
                            <ProgressBar value={v1 + v2} max={120} color={colors.blue} />
                          </View>
                        ))}
                      </View>
                    </Card>
                  )}

                  {overview?.queue.length ? (
                    overview.queue.map((item) => (
                      <Card key={`${item.entity}-${item.id}`} elevated>
                        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}>
                          <Tag label={item.kindLabel} tone="gold" />
                          <Text style={{ fontFamily: FONTS.regular, fontSize: 11.5, color: colors.mut }}>
                            {item.unit}
                          </Text>
                        </View>
                        <Text style={{ fontFamily: FONTS.bold, fontSize: 14.5, color: colors.ink }}>
                          {item.author}
                        </Text>
                        <Text style={{ fontFamily: FONTS.regular, fontSize: 13.5, color: colors.mut, marginTop: 3 }}>
                          {item.summary}
                        </Text>
                        <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
                          <AppButton
                            title="Phê duyệt"
                            variant="blue"
                            size="sm"
                            icon={<Check size={14} color="#fff" />}
                            onPress={() => void handleDecide(item.entity, item.id, "approve")}
                            style={{ flex: 1 }}
                          />
                          <AppButton
                            title="Từ chối"
                            variant="danger"
                            size="sm"
                            icon={<X size={14} color={colors.redText} />}
                            onPress={() => void handleDecide(item.entity, item.id, "reject")}
                            style={{ flex: 1 }}
                          />
                        </View>
                      </Card>
                    ))
                  ) : (
                    <EmptyState
                      icon={<Check size={24} color={colors.ok} />}
                      title="Không còn mục nào chờ duyệt"
                      subtitle="Tất cả bài viết, hồ sơ và đề nghị đã được xử lý."
                    />
                  )}
                </View>
              )}

              {/* Members Tab */}
              {tab === "members" && (
                <View style={{ gap: 10 }}>
                  <View
                    style={[
                      styles.searchBar,
                      { backgroundColor: colors.card, borderColor: colors.line },
                    ]}
                  >
                    <Search size={17} color={colors.mut} />
                    <TextInput
                      value={memberQ}
                      onChangeText={setMemberQ}
                      placeholder="Tìm theo tên, SĐT, đơn vị CĐCS..."
                      placeholderTextColor={colors.mut}
                      style={{ flex: 1, fontFamily: FONTS.regular, fontSize: 14, color: colors.ink }}
                    />
                  </View>

                  {members.map((m) => (
                    <Card key={m.id}>
                      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontFamily: FONTS.bold, fontSize: 14.5, color: colors.ink }}>
                            {m.fullName}
                          </Text>
                          <Text style={{ fontFamily: FONTS.regular, fontSize: 12.5, color: colors.mut }}>
                            {m.unionUnit} • {m.phone || m.email || "—"}
                          </Text>
                        </View>
                        <Tag
                          label={m.verified ? "Đã xác thực" : "Chưa xác thực"}
                          tone={m.verified ? "ok" : "gold"}
                        />
                      </View>
                      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                        <Tag label={`Vai trò: ${m.role}`} tone="neutral" />
                        <AppButton
                          title={m.verified ? "Gỡ xác thực" : "Xác thực ĐV"}
                          variant={m.verified ? "outline" : "blue"}
                          size="sm"
                          icon={<UserCheck size={14} color={m.verified ? colors.ink : "#fff"} />}
                          onPress={() => void handleToggleVerify(m)}
                        />
                      </View>
                    </Card>
                  ))}
                </View>
              )}

              {/* Publish Tab */}
              {tab === "publish" && (
                <View style={{ gap: 12 }}>
                  <Card elevated>
                    <SectionHeader
                      title="Phát hành thông báo ghim"
                      subtitle="Hiển thị nổi bật tại Trang chủ & Bảng tin Cộng đồng"
                    />
                    <AppButton
                      title="Soạn thông báo chính thức"
                      icon={<Megaphone size={16} color="#fff" />}
                      onPress={() => setAnnOpen(true)}
                      fullWidth
                    />
                  </Card>
                  <Card elevated>
                    <SectionHeader
                      title="Tạo sự kiện Công đoàn mới"
                      subtitle="Mở đăng ký tham gia trực tuyến cho đoàn viên"
                    />
                    <AppButton
                      title="Tạo sự kiện mới"
                      variant="blue"
                      icon={<Plus size={16} color="#fff" />}
                      onPress={() => setEvOpen(true)}
                      fullWidth
                    />
                  </Card>
                </View>
              )}
            </>
          )}
        </ScrollView>
      )}

      <BottomSheetModal
        visible={annOpen}
        onClose={() => setAnnOpen(false)}
        title="Phát hành Thông báo ghim"
        footer={
          <AppButton
            title="Đăng & Ghim thông báo"
            loading={savingPub}
            onPress={() => void handleSendAnn()}
            fullWidth
          />
        }
      >
        <FormField label="Tiêu đề thông báo *" value={annTitle} onChangeText={setAnnTitle} placeholder="VD: Lịch tặng quà Tết đoàn viên 2027" />
        <FormField label="Nội dung chi tiết" value={annContent} onChangeText={setAnnContent} multiline placeholder="Thời gian, địa điểm, đối tượng nhận hỗ trợ..." />
      </BottomSheetModal>

      <BottomSheetModal
        visible={evOpen}
        onClose={() => setEvOpen(false)}
        title="Tạo Sự kiện Công đoàn mới"
        footer={
          <AppButton
            title="Tạo sự kiện"
            variant="blue"
            loading={savingPub}
            onPress={() => void handleCreateEvent()}
            fullWidth
          />
        }
      >
        <FormField label="Tên sự kiện *" value={evTitle} onChangeText={setEvTitle} placeholder="VD: Ngày hội Tư vấn Pháp luật & Sức khỏe" />
        <FormField label="Địa điểm *" value={evLoc} onChangeText={setEvLoc} placeholder="Nhà văn hóa phường Sài Gòn" />
        <View style={{ flexDirection: "row", gap: 10 }}>
          <FormField label="Ngày" value={evDay} onChangeText={setEvDay} keyboardType="number-pad" style={{ flex: 1 }} />
          <FormField label="Tháng" value={evMonth} onChangeText={setEvMonth} style={{ flex: 1 }} />
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { padding: 14, paddingBottom: 36 },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 14,
  },
  tabs: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 14,
  },
  tabPill: {
    flex: 1,
    height: 38,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 44,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
  },
});

import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import {
  Bell,
  ChevronRight,
  ExternalLink,
  Megaphone,
  Search,
  Send,
  Sparkles,
} from "../../src/components/ui/icons";
import React, { useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api, resolveAssetUrl } from "../../src/api/client";
import { BottomSheetModal } from "../../src/components/ui/BottomSheetModal";
import { PortalIcon } from "../../src/components/ui/PortalIcon";
import {
  AppButton,
  Avatar,
  Card,
  DateBadge,
  FormField,
  LoadingList,
  ProgressBar,
  SectionHeader,
  Tag,
} from "../../src/components/ui/Primitives";
import { triggerHaptic, usePortal } from "../../src/context/PortalContext";
import {
  AI_SUGGESTIONS,
  FB_URL,
  QUICK_MODULES,
} from "../../src/data/constants";
import { FONTS, RADIUS, SHADOW } from "../../src/theme/tokens";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const AI_HEAD = require("../../assets/ai-head.webp");

export default function HomeScreen() {
  const {
    colors,
    user,
    pins,
    activities,
    events,
    setEvents,
    govLinks,
    sponsors,
    unreadCount,
    loadingBootstrap,
    refreshBootstrap,
    requireLogin,
    showToast,
    sendAiQuestion,
  } = usePortal();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [quickAsk, setQuickAsk] = useState("");
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [sponsorOpen, setSponsorOpen] = useState(false);
  const [orgName, setOrgName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [supportType, setSupportType] = useState("Tài trợ quà tặng / phúc lợi đoàn viên");
  const [sendingSponsor, setSendingSponsor] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshBootstrap();
    setRefreshing(false);
  };

  const handleQuickAi = (text?: string) => {
    const q = (text ?? quickAsk).trim();
    if (!q) {
      router.push("/ai-chat");
      return;
    }
    setQuickAsk("");
    void sendAiQuestion(q);
    router.push("/ai-chat");
  };

  const handleToggleEvent = async (id: string) => {
    if (requireLogin("Đăng nhập để đăng ký tham gia sự kiện")) return;
    setBusyEventId(id);
    try {
      const res = await api.toggleEventRegister(id);
      setEvents((prev) =>
        prev.map((e) =>
          e.id === id ? { ...e, registered: res.registered, reg: res.reg } : e,
        ),
      );
      showToast(
        res.registered
          ? "Đã đăng ký tham gia sự kiện!"
          : "Đã hủy đăng ký sự kiện",
        res.registered ? "ok" : "default",
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể cập nhật đăng ký",
        "error",
      );
    } finally {
      setBusyEventId(null);
    }
  };

  const handleSponsorSubmit = async () => {
    if (!orgName.trim() || !contactInfo.trim()) {
      showToast("Vui lòng nhập tên đơn vị và thông tin liên hệ", "error");
      return;
    }
    setSendingSponsor(true);
    try {
      await api.submitSponsor({
        orgName: orgName.trim(),
        contactInfo: contactInfo.trim(),
        supportType: supportType.trim(),
      });
      setSponsorOpen(false);
      setOrgName("");
      setContactInfo("");
      showToast("Cảm ơn đơn vị! Ban Chấp hành sẽ sớm liên hệ lại.", "ok");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể gửi đăng ký",
        "error",
      );
    } finally {
      setSendingSponsor(false);
    }
  };

  const toneBg = (tone: "red" | "blue" | "orange" | "gold" | "ok") => {
    switch (tone) {
      case "blue":
        return { bg: colors.blueSoft, fg: colors.blueText };
      case "orange":
        return { bg: colors.orangeSoft, fg: colors.orangeText };
      case "gold":
        return { bg: colors.goldSoft, fg: colors.goldText };
      case "ok":
        return { bg: colors.okSoft, fg: colors.ok };
      default:
        return { bg: colors.redSoft, fg: colors.redText };
    }
  };

  const goldSponsors = sponsors.filter((s) => s.t === "Nhà tài trợ vàng");
  const partners = sponsors.filter((s) => s.t !== "Nhà tài trợ vàng");

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Brand Top Header */}
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.line,
            paddingTop: Math.max(insets.top + 6, 12),
          },
        ]}
      >
        <View style={styles.brandRow}>
          <View style={[styles.logoBox, { backgroundColor: colors.red }]}>
            <Text style={styles.logoTxt}>CĐ</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: FONTS.extrabold,
                fontSize: 14.5,
                color: colors.ink,
                lineHeight: 19,
              }}
              numberOfLines={1}
            >
              Công đoàn Sài Gòn
            </Text>
            <Text
              style={{
                fontFamily: FONTS.medium,
                fontSize: 11,
                color: colors.mut,
              }}
              numberOfLines={1}
            >
              Phường Sài Gòn • TP.HCM
            </Text>
          </View>

          <Pressable
            onPress={() => router.push("/search")}
            style={[styles.iconCircle, { backgroundColor: colors.soft }]}
            accessibilityLabel="Tìm kiếm"
          >
            <Search size={17} color={colors.ink} />
          </Pressable>

          <Pressable
            onPress={() => router.push("/(tabs)/community?mode=noti")}
            style={[styles.iconCircle, { backgroundColor: colors.soft }]}
            accessibilityLabel="Thông báo"
          >
            <Bell size={17} color={colors.ink} />
            {unreadCount > 0 && (
              <View style={[styles.notiDot, { backgroundColor: colors.red }]}>
                <Text style={styles.notiDotTxt}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            )}
          </Pressable>

          <Pressable
            onPress={() =>
              user ? router.push("/(tabs)/profile") : router.push("/auth")
            }
            accessibilityLabel={user ? "Hồ sơ cá nhân" : "Đăng nhập"}
          >
            {user ? (
              <Avatar
                name={user.fullName}
                src={user.avatarUrl}
                size={34}
                bg={user.role === "admin" ? colors.red : colors.blue}
                verified={user.verified}
              />
            ) : (
              <View
                style={[styles.loginPill, { backgroundColor: colors.red }]}
              >
                <Text style={styles.loginPillTxt}>Đăng nhập</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.red}
          />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* Civic Red Hero + Embedded AI Assistant */}
        <LinearGradient
          colors={[colors.redDark, colors.red, "#df1f3d"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroHeaderRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.heroBadge}>
                <Sparkles size={12} color="#1a1c22" />
                <Text style={styles.heroBadgeTxt}>CỔNG ĐIỆN TỬ CHÍNH THỨC</Text>
              </View>
              <Text style={styles.heroTitle}>
                {user
                  ? `Xin chào, ${user.fullName.split(" ").slice(-2).join(" ")}!`
                  : "Chăm lo, bảo vệ quyền lợi người lao động"}
              </Text>
              <Text style={styles.heroSub}>
                {user
                  ? `${user.unionUnit}${user.verified ? " • Đoàn viên đã xác thực" : ""}`
                  : "Tra cứu pháp luật, phúc lợi, kết nạp đoàn viên & kết nối cộng đồng ngay trên di động."}
              </Text>
            </View>
          </View>

          {/* Embedded AI Quick-Ask Card */}
          <View
            style={[
              styles.aiBox,
              { backgroundColor: colors.card, borderColor: "rgba(255,255,255,0.25)" },
            ]}
          >
            <View style={styles.aiBoxHead}>
              <Image source={AI_HEAD} style={styles.aiMiniAvatar} contentFit="cover" />
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: FONTS.extrabold,
                    fontSize: 14,
                    color: colors.ink,
                  }}
                >
                  Trợ lý AI Công đoàn 24/7
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.regular,
                    fontSize: 12,
                    color: colors.mut,
                  }}
                >
                  Hỏi nhanh về lương, BHXH, phúc lợi, sự kiện
                </Text>
              </View>
              <Pressable onPress={() => router.push("/ai-chat")}>
                <Tag label="Mở chat" tone="blue" />
              </Pressable>
            </View>

            <View
              style={[
                styles.aiInputRow,
                { backgroundColor: colors.soft, borderColor: colors.line },
              ]}
            >
              <TextInput
                value={quickAsk}
                onChangeText={setQuickAsk}
                placeholder="Nhập câu hỏi cho Trợ lý AI..."
                placeholderTextColor={colors.mut}
                returnKeyType="send"
                onSubmitEditing={() => handleQuickAi()}
                style={[styles.aiInput, { color: colors.ink }]}
              />
              <Pressable
                onPress={() => handleQuickAi()}
                style={[styles.aiSendBtn, { backgroundColor: colors.blue }]}
              >
                <Send size={15} color="#fff" />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 6, paddingTop: 8 }}
            >
              {AI_SUGGESTIONS.slice(0, 3).map((s) => (
                <Pressable
                  key={s}
                  onPress={() => handleQuickAi(s)}
                  style={[
                    styles.aiChip,
                    { backgroundColor: colors.blueSoft },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: FONTS.semibold,
                      fontSize: 11.5,
                      color: colors.blueText,
                    }}
                    numberOfLines={1}
                  >
                    {s}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </LinearGradient>

        {/* Pinned Official Announcements */}
        {pins.length > 0 && (
          <View style={styles.section}>
            <View style={styles.pinHeader}>
              <Megaphone size={16} color={colors.red} />
              <Text
                style={{
                  fontFamily: FONTS.extrabold,
                  fontSize: 14,
                  color: colors.redText,
                }}
              >
                THÔNG BÁO GHIM CHÍNH THỨC
              </Text>
            </View>
            <View style={{ gap: 8 }}>
              {pins.slice(0, 2).map((p) => (
                <Pressable
                  key={p.id}
                  onPress={() => router.push("/modules/news")}
                >
                  <Card
                    style={{
                      borderLeftWidth: 4,
                      borderLeftColor: colors.red,
                      paddingVertical: 12,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: FONTS.bold,
                        fontSize: 14.5,
                        color: colors.ink,
                        lineHeight: 20,
                      }}
                    >
                      {p.t}
                    </Text>
                    <Text
                      style={{
                        fontFamily: FONTS.regular,
                        fontSize: 12.5,
                        color: colors.mut,
                        marginTop: 4,
                      }}
                    >
                      {p.by} • {p.d}
                    </Text>
                  </Card>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Quick Union Services Grid (All Modules) */}
        <View style={styles.section}>
          <SectionHeader
            title="Tiện ích Công đoàn"
            subtitle="Truy cập nhanh toàn bộ phân khu nghiệp vụ"
          />
          <View style={styles.moduleGrid}>
            {QUICK_MODULES.map((m) => {
              const palette = toneBg(m.tone);
              return (
                <Pressable
                  key={m.id}
                  onPress={() => {
                    triggerHaptic("light");
                    router.push(m.route as never);
                  }}
                  style={({ pressed }) => [
                    styles.moduleTile,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.line,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.moduleIcon,
                      { backgroundColor: palette.bg },
                    ]}
                  >
                    <PortalIcon name={m.icon} size={20} color={palette.fg} />
                  </View>
                  <Text
                    style={{
                      fontFamily: FONTS.bold,
                      fontSize: 12.5,
                      color: colors.ink,
                      textAlign: "center",
                      lineHeight: 16,
                    }}
                    numberOfLines={2}
                  >
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Featured Activities Horizontal Carousel */}
        {loadingBootstrap && activities.length === 0 ? (
          <View style={styles.section}>
            <LoadingList count={2} />
          </View>
        ) : activities.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader
              title="Hoạt động nổi bật"
              actionLabel="Xem tin tức"
              onAction={() => router.push("/modules/news")}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12 }}
            >
              {activities.map((a) => (
                <Pressable
                  key={a.id}
                  onPress={() => router.push("/modules/news")}
                  style={[styles.activityCard, SHADOW.card]}
                >
                  <Image
                    source={{ uri: resolveAssetUrl(a.imageUrl) }}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    transition={200}
                  />
                  <LinearGradient
                    colors={["transparent", "rgba(0,0,0,0.82)"]}
                    style={styles.activityScrim}
                  >
                    <View
                      style={[
                        styles.actTag,
                        { backgroundColor: "rgba(255,255,255,0.92)" },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: FONTS.bold,
                          fontSize: 11,
                          color: colors.redDark,
                        }}
                      >
                        {a.c}
                      </Text>
                    </View>
                    <Text style={styles.actTitle} numberOfLines={2}>
                      {a.t}
                    </Text>
                    <Text style={styles.actDate}>{a.d}</Text>
                  </LinearGradient>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* Upcoming Events with Live 1-tap Registration */}
        {events.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Sự kiện sắp tới"
              subtitle="Đăng ký nhanh & theo dõi số lượng thực tế"
              actionLabel="Tất cả"
              onAction={() => router.push("/modules/events")}
            />
            <View style={{ gap: 10 }}>
              {events.slice(0, 3).map((ev) => (
                <Card key={ev.id} elevated>
                  <View style={{ flexDirection: "row", gap: 12 }}>
                    <DateBadge month={ev.m} day={ev.d} />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontFamily: FONTS.bold,
                          fontSize: 15,
                          color: colors.ink,
                          lineHeight: 20,
                        }}
                      >
                        {ev.t}
                      </Text>
                      <Text
                        style={{
                          fontFamily: FONTS.regular,
                          fontSize: 12.5,
                          color: colors.mut,
                          marginTop: 3,
                        }}
                      >
                        {ev.w} • {ev.at}
                      </Text>
                      <View style={{ marginTop: 8 }}>
                        <ProgressBar value={ev.reg} max={ev.cap} />
                        <View
                          style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginTop: 8,
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: FONTS.semibold,
                              fontSize: 12,
                              color: colors.mut,
                            }}
                          >
                            {ev.reg}/{ev.cap} người tham gia
                          </Text>
                          <AppButton
                            title={ev.registered ? "Đã đăng ký" : "Đăng ký"}
                            variant={ev.registered ? "outline" : "primary"}
                            size="sm"
                            loading={busyEventId === ev.id}
                            onPress={() => void handleToggleEvent(ev.id)}
                          />
                        </View>
                      </View>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          </View>
        )}

        {/* Official Facebook Band */}
        <View style={styles.section}>
          <Pressable
            onPress={() => void WebBrowser.openBrowserAsync(FB_URL)}
            style={styles.fbBanner}
          >
            <View style={styles.fbBadge}>
              <Text style={styles.fbLetter}>f</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: "#fff",
                  fontFamily: FONTS.extrabold,
                  fontSize: 15,
                }}
              >
                Fanpage Công đoàn phường Sài Gòn
              </Text>
              <Text
                style={{
                  color: "rgba(255,255,255,0.88)",
                  fontFamily: FONTS.regular,
                  fontSize: 12.5,
                  marginTop: 2,
                }}
              >
                Theo dõi trực tiếp hoạt động & livestream phong trào
              </Text>
            </View>
            <ChevronRight size={20} color="#fff" />
          </Pressable>
        </View>

        {/* Government Links Band */}
        {govLinks.length > 0 && (
          <View style={styles.section}>
            <LinearGradient
              colors={[colors.redDark, colors.red]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.govWrap}
            >
              <Text style={styles.govHeading}>Cổng thông tin chính thống</Text>
              <View style={{ gap: 8, marginTop: 10 }}>
                {govLinks.map((g) => (
                  <Pressable
                    key={g.n}
                    onPress={() => void WebBrowser.openBrowserAsync(g.u)}
                    style={[
                      styles.govCard,
                      { borderBottomColor: colors.gold },
                    ]}
                  >
                    <View
                      style={[
                        styles.govEmblem,
                        { backgroundColor: colors.red, borderColor: colors.gold },
                      ]}
                    >
                      <Text
                        style={{
                          color: colors.gold,
                          fontFamily: FONTS.extrabold,
                          fontSize: 11,
                        }}
                      >
                        {g.m}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontFamily: FONTS.bold,
                          fontSize: 13.5,
                          color: "#1a1c22",
                        }}
                      >
                        {g.n}
                      </Text>
                      <Text
                        style={{
                          fontFamily: FONTS.regular,
                          fontSize: 12,
                          color: "#5d6270",
                        }}
                        numberOfLines={1}
                      >
                        {g.u.replace(/^https?:\/\//, "")}
                      </Text>
                    </View>
                    <ExternalLink size={16} color="#5d6270" />
                  </Pressable>
                ))}
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Sponsors & Partners */}
        {sponsors.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Đơn vị đồng hành & Tài trợ"
              actionLabel="Đồng hành"
              onAction={() => setSponsorOpen(true)}
            />
            {goldSponsors.length > 0 && (
              <View style={{ gap: 8, marginBottom: 10 }}>
                {goldSponsors.map((sp) => (
                  <Card
                    key={sp.id}
                    style={{
                      borderColor: colors.gold,
                      backgroundColor: colors.goldSoft,
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                      <View
                        style={[
                          styles.spIcon,
                          { backgroundColor: sp.c || colors.red },
                        ]}
                      >
                        <Text style={styles.spIconTxt}>
                          {sp.n.slice(0, 2).toUpperCase()}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Tag label={sp.t} tone="gold" style={{ marginBottom: 4 }} />
                        <Text
                          style={{
                            fontFamily: FONTS.bold,
                            fontSize: 14.5,
                            color: colors.ink,
                          }}
                        >
                          {sp.n}
                        </Text>
                        <Text
                          style={{
                            fontFamily: FONTS.regular,
                            fontSize: 12.5,
                            color: colors.mut,
                          }}
                        >
                          {sp.s}
                        </Text>
                      </View>
                    </View>
                  </Card>
                ))}
              </View>
            )}
            <View style={{ gap: 8 }}>
              {partners.map((sp) => (
                <Card key={sp.id}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <View
                      style={[
                        styles.spIcon,
                        { backgroundColor: sp.c || colors.blue },
                      ]}
                    >
                      <Text style={styles.spIconTxt}>
                        {sp.n.slice(0, 2).toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontFamily: FONTS.bold,
                          fontSize: 14,
                          color: colors.ink,
                        }}
                      >
                        {sp.n}
                      </Text>
                      <Text
                        style={{
                          fontFamily: FONTS.regular,
                          fontSize: 12.5,
                          color: colors.mut,
                        }}
                      >
                        {sp.s}
                      </Text>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          </View>
        )}

        <View style={{ height: 28 }} />
      </ScrollView>

      <BottomSheetModal
        visible={sponsorOpen}
        onClose={() => setSponsorOpen(false)}
        title="Đăng ký đồng hành cùng Công đoàn"
        subtitle="Gửi thông tin doanh nghiệp / tổ chức hỗ trợ phúc lợi đoàn viên"
        footer={
          <AppButton
            title="Gửi đăng ký đồng hành"
            onPress={() => void handleSponsorSubmit()}
            loading={sendingSponsor}
            fullWidth
          />
        }
      >
        <FormField
          label="Tên doanh nghiệp / Đơn vị"
          value={orgName}
          onChangeText={setOrgName}
          placeholder="VD: Công ty TNHH Thực phẩm Sài Gòn"
        />
        <FormField
          label="Người liên hệ & Số điện thoại"
          value={contactInfo}
          onChangeText={setContactInfo}
          placeholder="VD: Anh Minh - 0909xxxxxx"
        />
        <FormField
          label="Hình thức hỗ trợ / Ưu đãi"
          value={supportType}
          onChangeText={setSupportType}
          multiline
          placeholder="Tài trợ học bổng, voucher giảm giá, khám sức khỏe..."
        />
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    paddingHorizontal: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  logoTxt: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 14.5,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  notiDot: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  notiDotTxt: {
    color: "#fff",
    fontFamily: FONTS.bold,
    fontSize: 9.5,
  },
  loginPill: {
    paddingHorizontal: 10,
    height: 34,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  loginPillTxt: {
    color: "#fff",
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  scrollContent: {
    padding: 14,
    gap: 18,
  },
  heroCard: {
    borderRadius: RADIUS.lg,
    padding: 16,
    gap: 14,
  },
  heroHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#f2b705",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    marginBottom: 8,
  },
  heroBadgeTxt: {
    color: "#1a1c22",
    fontFamily: FONTS.extrabold,
    fontSize: 10.5,
    letterSpacing: 0.4,
  },
  heroTitle: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 21,
    lineHeight: 27,
  },
  heroSub: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  aiBox: {
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
  },
  aiBoxHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  aiMiniAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  aiInputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 4,
    height: 42,
  },
  aiInput: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 14,
  },
  aiSendBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  aiChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    maxWidth: 230,
  },
  section: {
    gap: 6,
  },
  pinHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  moduleGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  moduleTile: {
    width: "22.8%",
    flexGrow: 1,
    minWidth: 78,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: "center",
    gap: 7,
  },
  moduleIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  activityCard: {
    width: 248,
    height: 176,
    borderRadius: RADIUS.md,
    overflow: "hidden",
    backgroundColor: "#1a1c22",
  },
  activityScrim: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: "flex-end",
    padding: 12,
    gap: 4,
  },
  actTag: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  actTitle: {
    color: "#ffffff",
    fontFamily: FONTS.bold,
    fontSize: 14.5,
    lineHeight: 19,
  },
  actDate: {
    color: "rgba(255,255,255,0.8)",
    fontFamily: FONTS.medium,
    fontSize: 11.5,
  },
  fbBanner: {
    backgroundColor: "#1877f2",
    borderRadius: RADIUS.md,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  fbBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
  fbLetter: {
    color: "#1877f2",
    fontFamily: FONTS.extrabold,
    fontSize: 22,
  },
  govWrap: {
    borderRadius: RADIUS.md,
    padding: 14,
  },
  govHeading: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 16,
  },
  govCard: {
    backgroundColor: "#ffffff",
    borderRadius: RADIUS.sm,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 3,
  },
  govEmblem: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  spIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  spIconTxt: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 15,
  },
});

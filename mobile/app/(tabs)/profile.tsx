import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import {
  BarChart3,
  KeyRound,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  UserCheck,
} from "../../src/components/ui/icons";
import React, { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  api,
  uploadMediaAsset,
  type ProfileActivityDto,
} from "../../src/api/client";
import { UnionECard } from "../../src/components/profile/UnionECard";
import {
  AppButton,
  Card,
  EmptyState,
  FormField,
  Tag,
} from "../../src/components/ui/Primitives";
import { triggerHaptic, usePortal } from "../../src/context/PortalContext";
import { FONTS, RADIUS } from "../../src/theme/tokens";

type ProfileTab = "posts" | "union" | "market" | "settings";

export default function ProfileScreen() {
  const {
    colors,
    user,
    setUser,
    logout,
    themeMode,
    setThemeMode,
    showToast,
    feedRevision,
  } = usePortal();
  const insets = useSafeAreaInsets();

  const [tab, setTab] = useState<ProfileTab>("posts");
  const [activity, setActivity] = useState<ProfileActivityDto | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Edit profile form
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [unionUnit, setUnionUnit] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [memberCardNo, setMemberCardNo] = useState("");
  const [bio, setBio] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Verify form
  const [verifyDocUrl, setVerifyDocUrl] = useState("");
  const [verifying, setVerifying] = useState(false);

  // Password form
  const [currPass, setCurrPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [savingPass, setSavingPass] = useState(false);

  const loadActivity = useCallback(async () => {
    if (!user) {
      setActivity(null);
      return;
    }
    try {
      const data = await api.getProfileActivity();
      setActivity(data);
    } catch {
      // ignore transient errors
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone || "");
      setEmail(user.email || "");
      setUnionUnit(user.unionUnit);
      setJobTitle(user.jobTitle);
      setMemberCardNo(user.memberCardNo);
      setBio(user.bio);
      setVerifyDocUrl(user.verificationDocUrl || "");
      void loadActivity();
    } else {
      setActivity(null);
    }
  }, [user, loadActivity, feedRevision]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadActivity();
    setRefreshing(false);
  };

  const handleSaveProfile = async () => {
    if (!fullName.trim()) {
      showToast("Họ tên không được để trống", "error");
      return;
    }
    setSavingProfile(true);
    try {
      const res = await api.updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim() || null,
        email: email.trim() || null,
        unionUnit: unionUnit.trim(),
        jobTitle: jobTitle.trim(),
        memberCardNo: memberCardNo.trim(),
        bio: bio.trim(),
      });
      setUser(res.user);
      showToast("Đã lưu thông tin hồ sơ cá nhân!", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể cập nhật", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePickVerifyDoc = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.85,
      });
      if (res.canceled || res.assets.length === 0) return;
      const uploaded = await uploadMediaAsset(res.assets[0]);
      setVerifyDocUrl(uploaded.url);
      showToast("Đã tải ảnh minh chứng thẻ/CCCD", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải ảnh", "error");
    }
  };

  const handleSubmitVerify = async () => {
    setVerifying(true);
    try {
      const res = await api.verifyMember({
        fullName: fullName.trim() || user?.fullName || "",
        unionUnit: unionUnit.trim() || user?.unionUnit || "",
        memberCardNo: memberCardNo.trim(),
        verificationDocUrl: verifyDocUrl,
      });
      setUser(res.user);
      showToast("Đã gửi hồ sơ xác thực đoàn viên!", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể gửi xác thực", "error");
    } finally {
      setVerifying(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currPass || newPass.length < 6) {
      showToast("Nhập mật khẩu hiện tại và mật khẩu mới tối thiểu 6 ký tự", "error");
      return;
    }
    setSavingPass(true);
    try {
      await api.changePassword({
        currentPassword: currPass,
        newPassword: newPass,
      });
      setCurrPass("");
      setNewPass("");
      showToast("Đổi mật khẩu thành công!", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể đổi mật khẩu", "error");
    } finally {
      setSavingPass(false);
    }
  };

  const handleDeletePost = async (id: string) => {
    try {
      await api.deletePost(id);
      setActivity((prev) =>
        prev ? { ...prev, posts: prev.posts.filter((p) => p.id !== id) } : prev,
      );
      showToast("Đã xóa bài viết");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể xóa", "error");
    }
  };

  const handleDeleteReel = async (id: string) => {
    try {
      await api.deleteReel(id);
      setActivity((prev) =>
        prev ? { ...prev, reels: prev.reels.filter((r) => r.id !== id) } : prev,
      );
      showToast("Đã xóa Video/Ảnh ngắn");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể xóa", "error");
    }
  };

  const isOfficer = user?.role === "admin" || user?.role === "officer";

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.line,
            paddingTop: Math.max(insets.top + 8, 14),
          },
        ]}
      >
        <Text
          style={{
            fontFamily: FONTS.extrabold,
            fontSize: 18,
            color: colors.ink,
          }}
        >
          Hồ sơ đoàn viên
        </Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Pressable
            onPress={() => {
              triggerHaptic("light");
              setThemeMode(themeMode === "dark" ? "light" : "dark");
            }}
            style={[styles.iconBtn, { backgroundColor: colors.soft }]}
            accessibilityLabel="Chuyển giao diện Sáng/Tối"
          >
            {themeMode === "dark" ? (
              <Sun size={18} color={colors.gold} />
            ) : (
              <Moon size={18} color={colors.ink} />
            )}
          </Pressable>
          {user && (
            <Pressable
              onPress={() => void logout()}
              style={[styles.iconBtn, { backgroundColor: colors.redSoft }]}
              accessibilityLabel="Đăng xuất"
            >
              <LogOut size={17} color={colors.redText} />
            </Pressable>
          )}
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
        contentContainerStyle={styles.body}
      >
        {!user ? (
          <View style={{ gap: 14 }}>
            <Card elevated style={{ alignItems: "center", paddingVertical: 28 }}>
              <View
                style={[
                  styles.guestLogo,
                  { backgroundColor: colors.red, borderColor: colors.gold },
                ]}
              >
                <Text style={styles.guestLogoTxt}>CĐ</Text>
              </View>
              <Text
                style={{
                  fontFamily: FONTS.extrabold,
                  fontSize: 19,
                  color: colors.ink,
                  marginTop: 14,
                  textAlign: "center",
                }}
              >
                Chào mừng đến Công đoàn phường Sài Gòn
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.regular,
                  fontSize: 13.5,
                  color: colors.mut,
                  textAlign: "center",
                  lineHeight: 20,
                  marginTop: 6,
                  marginBottom: 18,
                }}
              >
                Đăng nhập để quản lý Thẻ đoàn viên điện tử, đăng bài Cộng đồng,
                nhận phúc lợi, đặt lịch dịch vụ và theo dõi hồ sơ cá nhân.
              </Text>
              <View style={{ width: "100%", gap: 10 }}>
                <AppButton
                  title="Đăng nhập tài khoản"
                  size="lg"
                  onPress={() => router.push("/auth?mode=login")}
                  fullWidth
                />
                <AppButton
                  title="Đăng ký đoàn viên mới"
                  variant="outline"
                  size="lg"
                  onPress={() => router.push("/auth?mode=register")}
                  fullWidth
                />
              </View>
            </Card>

            <Card>
              <Text
                style={{
                  fontFamily: FONTS.bold,
                  fontSize: 14.5,
                  color: colors.ink,
                  marginBottom: 8,
                }}
              >
                Khu vực Cán bộ Công đoàn
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.regular,
                  fontSize: 13,
                  color: colors.mut,
                  marginBottom: 12,
                }}
              >
                Cán bộ Ban Chấp hành có thể đăng nhập để duyệt bài, quản lý danh
                sách đoàn viên và ban hành thông báo.
              </Text>
              <AppButton
                title="Mở Cổng Quản trị Cán bộ"
                variant="blue"
                icon={<BarChart3 size={16} color="#fff" />}
                onPress={() => router.push("/modules/admin")}
                fullWidth
              />
            </Card>
          </View>
        ) : (
          <View style={{ gap: 14 }}>
            <UnionECard user={user} />

            {/* 4 Mini Stats */}
            <View style={styles.statsRow}>
              {[
                {
                  val:
                    (activity?.posts.length ?? 0) +
                    (activity?.reels.length ?? 0),
                  label: "Bài & Reel",
                },
                { val: activity?.events.length ?? 0, label: "Sự kiện" },
                { val: activity?.welfare.length ?? 0, label: "Phúc lợi" },
                { val: activity?.bookings.length ?? 0, label: "Lịch hẹn" },
              ].map((st) => (
                <View
                  key={st.label}
                  style={[
                    styles.statBox,
                    { backgroundColor: colors.card, borderColor: colors.line },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: FONTS.extrabold,
                      fontSize: 20,
                      color: colors.redText,
                    }}
                  >
                    {st.val}
                  </Text>
                  <Text
                    style={{
                      fontFamily: FONTS.medium,
                      fontSize: 11.5,
                      color: colors.mut,
                    }}
                  >
                    {st.label}
                  </Text>
                </View>
              ))}
            </View>

            {isOfficer && (
              <AppButton
                title="Vào Bảng điều khiển Quản trị Cán bộ"
                variant="blue"
                icon={<BarChart3 size={17} color="#fff" />}
                onPress={() => router.push("/modules/admin")}
                fullWidth
              />
            )}

            {/* Profile Sub-tabs */}
            <View style={styles.tabRow}>
              {[
                { id: "posts" as const, label: "Bài đăng" },
                { id: "union" as const, label: "Công đoàn" },
                { id: "market" as const, label: "Chợ & DV" },
                { id: "settings" as const, label: "Cài đặt" },
              ].map((t) => {
                const active = tab === t.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => {
                      triggerHaptic("light");
                      setTab(t.id);
                    }}
                    style={[
                      styles.tabPill,
                      {
                        backgroundColor: active ? colors.red : colors.card,
                        borderColor: active ? colors.red : colors.line,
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

            {/* Tab 1: Posts & Reels */}
            {tab === "posts" && (
              <View style={{ gap: 10 }}>
                {(activity?.posts.length ?? 0) === 0 &&
                (activity?.reels.length ?? 0) === 0 ? (
                  <EmptyState
                    icon={<UserCheck size={22} color={colors.blue} />}
                    title="Bạn chưa đăng bài viết hay video nào"
                    actionTitle="Đăng bài ngay"
                    onAction={() => router.push("/compose-post")}
                  />
                ) : (
                  <>
                    {activity?.posts.map((p) => (
                      <Card key={p.id}>
                        <View
                          style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: 6,
                          }}
                        >
                          <Tag label={p.groupName} tone="blue" />
                          <Pressable onPress={() => void handleDeletePost(p.id)}>
                            <Trash2 size={16} color={colors.redText} />
                          </Pressable>
                        </View>
                        <Text
                          style={{
                            fontFamily: FONTS.regular,
                            fontSize: 14,
                            color: colors.ink,
                          }}
                        >
                          {p.content || "(Bài viết hình ảnh)"}
                        </Text>
                        <Text
                          style={{
                            fontFamily: FONTS.regular,
                            fontSize: 12,
                            color: colors.mut,
                            marginTop: 6,
                          }}
                        >
                          {p.timeLabel} • {p.mediaUrls.length} ảnh • Trạng thái:{" "}
                          {p.status}
                        </Text>
                      </Card>
                    ))}
                    {activity?.reels.map((r) => (
                      <Card key={r.id}>
                        <View
                          style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: 6,
                          }}
                        >
                          <Tag
                            label={r.isVideo ? "Video ngắn" : "Ảnh ngắn"}
                            tone="gold"
                          />
                          <Pressable onPress={() => void handleDeleteReel(r.id)}>
                            <Trash2 size={16} color={colors.redText} />
                          </Pressable>
                        </View>
                        <Text
                          style={{
                            fontFamily: FONTS.semibold,
                            fontSize: 14,
                            color: colors.ink,
                          }}
                        >
                          {r.caption}
                        </Text>
                      </Card>
                    ))}
                  </>
                )}
              </View>
            )}

            {/* Tab 2: Union Activity */}
            {tab === "union" && (
              <View style={{ gap: 10 }}>
                <Card>
                  <Text style={[styles.secTitle, { color: colors.ink }]}>
                    Sự kiện đã đăng ký ({activity?.events.length ?? 0})
                  </Text>
                  {activity?.events.length ? (
                    activity.events.map((ev) => (
                      <View
                        key={ev.id}
                        style={[styles.listRow, { borderTopColor: colors.line }]}
                      >
                        <Text
                          style={{
                            fontFamily: FONTS.bold,
                            fontSize: 13.5,
                            color: colors.ink,
                          }}
                        >
                          {ev.title}
                        </Text>
                        <Text
                          style={{
                            fontFamily: FONTS.regular,
                            fontSize: 12,
                            color: colors.mut,
                          }}
                        >
                          {ev.weekday} {ev.day_num} {ev.month_label} • {ev.location}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <Text style={{ color: colors.mut, fontFamily: FONTS.regular, fontSize: 13 }}>
                      Chưa đăng ký sự kiện nào.
                    </Text>
                  )}
                </Card>

                <Card>
                  <Text style={[styles.secTitle, { color: colors.ink }]}>
                    Đề nghị phúc lợi ({activity?.welfare.length ?? 0})
                  </Text>
                  {activity?.welfare.length ? (
                    activity.welfare.map((w) => (
                      <View
                        key={w.id}
                        style={[styles.listRow, { borderTopColor: colors.line }]}
                      >
                        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                          <Text style={{ fontFamily: FONTS.bold, fontSize: 13.5, color: colors.ink, flex: 1 }}>
                            {w.program_title}
                          </Text>
                          <Tag label={w.status} tone="ok" />
                        </View>
                        <Text style={{ fontFamily: FONTS.regular, fontSize: 12.5, color: colors.mut, marginTop: 3 }}>
                          {w.content}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <Text style={{ color: colors.mut, fontFamily: FONTS.regular, fontSize: 13 }}>
                      Chưa có đề nghị phúc lợi.
                    </Text>
                  )}
                </Card>

                <Card>
                  <Text style={[styles.secTitle, { color: colors.ink }]}>
                    Khóa học & Hỏi đáp pháp luật ({(activity?.courses.length ?? 0) + (activity?.lawQuestions.length ?? 0)})
                  </Text>
                  {activity?.courses.map((c) => (
                    <View
                      key={c.id}
                      style={[styles.listRow, { borderTopColor: colors.line }]}
                    >
                      <Text style={{ fontFamily: FONTS.bold, fontSize: 13.5, color: colors.ink }}>
                        {c.course_name} ({c.code})
                      </Text>
                      <Text style={{ fontFamily: FONTS.regular, fontSize: 12, color: colors.mut }}>
                        Lịch: {c.schedule} • Khai giảng: {c.start_date}
                      </Text>
                    </View>
                  ))}
                  {activity?.lawQuestions.map((lq) => (
                    <View
                      key={lq.id}
                      style={[styles.listRow, { borderTopColor: colors.line }]}
                    >
                      <Text style={{ fontFamily: FONTS.bold, fontSize: 13.5, color: colors.ink }}>
                        {lq.question}
                      </Text>
                      <Text style={{ fontFamily: FONTS.regular, fontSize: 12, color: colors.mut }}>
                        {lq.category} • {lq.status}
                      </Text>
                    </View>
                  ))}
                  {(activity?.courses.length ?? 0) === 0 &&
                    (activity?.lawQuestions.length ?? 0) === 0 && (
                      <Text style={{ color: colors.mut, fontFamily: FONTS.regular, fontSize: 13 }}>
                        Chưa có đăng ký khóa học hoặc câu hỏi pháp luật.
                      </Text>
                    )}
                </Card>
              </View>
            )}

            {/* Tab 3: Market & Services */}
            {tab === "market" && (
              <View style={{ gap: 10 }}>
                <Card>
                  <Text style={[styles.secTitle, { color: colors.ink }]}>
                    Lịch hẹn dịch vụ ({activity?.bookings.length ?? 0})
                  </Text>
                  {activity?.bookings.length ? (
                    activity.bookings.map((b) => (
                      <View
                        key={b.id}
                        style={[styles.listRow, { borderTopColor: colors.line }]}
                      >
                        <Text style={{ fontFamily: FONTS.bold, fontSize: 13.5, color: colors.ink }}>
                          {b.service_name}
                        </Text>
                        <Text style={{ fontFamily: FONTS.semibold, fontSize: 12.5, color: colors.blueText }}>
                          Mã {b.code} • {b.time_slot} ngày {b.booking_date}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <Text style={{ color: colors.mut, fontFamily: FONTS.regular, fontSize: 13 }}>
                      Chưa có lịch hẹn dịch vụ nào.
                    </Text>
                  )}
                </Card>

                <Card>
                  <Text style={[styles.secTitle, { color: colors.ink }]}>
                    Tin đăng Chợ & Ứng tuyển việc làm ({(activity?.market.length ?? 0) + (activity?.jobs.length ?? 0)})
                  </Text>
                  {activity?.market.map((m) => (
                    <View
                      key={m.id}
                      style={[styles.listRow, { borderTopColor: colors.line }]}
                    >
                      <Text style={{ fontFamily: FONTS.bold, fontSize: 13.5, color: colors.ink }}>
                        {m.title} — {m.price_label}
                      </Text>
                      <Text style={{ fontFamily: FONTS.regular, fontSize: 12, color: colors.mut }}>
                        {m.category} • {m.status}
                      </Text>
                    </View>
                  ))}
                  {activity?.jobs.map((j) => (
                    <View
                      key={j.id}
                      style={[styles.listRow, { borderTopColor: colors.line }]}
                    >
                      <Text style={{ fontFamily: FONTS.bold, fontSize: 13.5, color: colors.ink }}>
                        Ứng tuyển: {j.title}
                      </Text>
                      <Text style={{ fontFamily: FONTS.regular, fontSize: 12, color: colors.mut }}>
                        {j.company} • {j.salary}
                      </Text>
                    </View>
                  ))}
                  {(activity?.market.length ?? 0) === 0 &&
                    (activity?.jobs.length ?? 0) === 0 && (
                      <Text style={{ color: colors.mut, fontFamily: FONTS.regular, fontSize: 13 }}>
                        Chưa có tin đăng chợ hoặc đơn ứng tuyển.
                      </Text>
                    )}
                </Card>
              </View>
            )}

            {/* Tab 4: Profile Settings, Verification & Password */}
            {tab === "settings" && (
              <View style={{ gap: 14 }}>
                <Card>
                  <Text style={[styles.secTitle, { color: colors.ink }]}>
                    Thông tin cá nhân
                  </Text>
                  <FormField
                    label="Họ và tên"
                    value={fullName}
                    onChangeText={setFullName}
                  />
                  <FormField
                    label="Số điện thoại"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                  />
                  <FormField
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                  />
                  <FormField
                    label="Công đoàn cơ sở (CĐCS)"
                    value={unionUnit}
                    onChangeText={setUnionUnit}
                  />
                  <FormField
                    label="Chức danh / Công việc"
                    value={jobTitle}
                    onChangeText={setJobTitle}
                  />
                  <FormField
                    label="Số thẻ đoàn viên"
                    value={memberCardNo}
                    onChangeText={setMemberCardNo}
                  />
                  <FormField
                    label="Giới thiệu ngắn"
                    value={bio}
                    onChangeText={setBio}
                    multiline
                  />
                  <AppButton
                    title="Lưu thay đổi hồ sơ"
                    loading={savingProfile}
                    onPress={() => void handleSaveProfile()}
                    fullWidth
                  />
                </Card>

                {!user.verified && (
                  <Card style={{ borderColor: colors.gold }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <ShieldCheck size={18} color={colors.goldText} />
                      <Text style={[styles.secTitle, { color: colors.ink, marginBottom: 0 }]}>
                        Xác thực đoàn viên chính thức
                      </Text>
                    </View>
                    <Text style={{ fontFamily: FONTS.regular, fontSize: 13, color: colors.mut, marginBottom: 12 }}>
                      Tải ảnh thẻ đoàn viên hoặc giấy xác nhận CĐCS để mở đầy đủ
                      quyền lợi và dấu tích xanh xác thực.
                    </Text>
                    <AppButton
                      title={
                        verifyDocUrl
                          ? "Đã đính kèm ảnh minh chứng (Đổi)"
                          : "Tải ảnh thẻ đoàn viên / CCCD"
                      }
                      variant="outline"
                      icon={<Upload size={16} color={colors.blue} />}
                      onPress={() => void handlePickVerifyDoc()}
                      fullWidth
                      style={{ marginBottom: 10 }}
                    />
                    <AppButton
                      title="Gửi yêu cầu xác thực"
                      variant="blue"
                      loading={verifying}
                      onPress={() => void handleSubmitVerify()}
                      fullWidth
                    />
                  </Card>
                )}

                <Card>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <KeyRound size={17} color={colors.red} />
                    <Text style={[styles.secTitle, { color: colors.ink, marginBottom: 0 }]}>
                      Đổi mật khẩu
                    </Text>
                  </View>
                  <FormField
                    label="Mật khẩu hiện tại"
                    value={currPass}
                    onChangeText={setCurrPass}
                    secureTextEntry
                  />
                  <FormField
                    label="Mật khẩu mới (tối thiểu 6 ký tự)"
                    value={newPass}
                    onChangeText={setNewPass}
                    secureTextEntry
                  />
                  <AppButton
                    title="Cập nhật mật khẩu"
                    variant="outline"
                    loading={savingPass}
                    onPress={() => void handleChangePassword()}
                    fullWidth
                  />
                </Card>

                <AppButton
                  title="Đăng xuất khỏi thiết bị này"
                  variant="danger"
                  icon={<LogOut size={16} color={colors.redText} />}
                  onPress={() => void logout()}
                  fullWidth
                />
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    padding: 14,
    paddingBottom: 36,
  },
  guestLogo: {
    width: 68,
    height: 68,
    borderRadius: 20,
    borderWidth: 2.5,
    alignItems: "center",
    justifyContent: "center",
  },
  guestLogoTxt: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 26,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
  },
  statBox: {
    flex: 1,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    alignItems: "center",
  },
  tabRow: {
    flexDirection: "row",
    gap: 6,
  },
  tabPill: {
    flex: 1,
    height: 38,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  secTitle: {
    fontFamily: FONTS.extrabold,
    fontSize: 15,
    marginBottom: 10,
  },
  listRow: {
    paddingTop: 10,
    marginTop: 10,
    borderTopWidth: 1,
  },
});

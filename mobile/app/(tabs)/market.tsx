import * as Clipboard from "expo-clipboard";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import {
  Briefcase,
  Check,
  Copy,
  Gift,
  ImagePlus,
  MapPin,
  Phone,
  Plus,
  ShoppingBag,
  Star,
  Wrench,
} from "../../src/components/ui/icons";
import React, { useCallback, useEffect, useState } from "react";
import {
  Linking,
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
  resolveAssetUrl,
  uploadMediaAsset,
  type JobDto,
  type MarketItemDto,
  type ServiceDto,
  type VoucherDto,
} from "../../src/api/client";
import { ServiceBookingSheet } from "../../src/components/market/ServiceBookingSheet";
import { BottomSheetModal } from "../../src/components/ui/BottomSheetModal";
import {
  AppButton,
  Card,
  ChipBar,
  EmptyState,
  FormField,
  LoadingList,
  Tag,
} from "../../src/components/ui/Primitives";
import { triggerHaptic, usePortal } from "../../src/context/PortalContext";
import {
  hueToBg,
  JOB_CATS,
  MARKET_CATS,
  SERVICE_CATS,
} from "../../src/data/constants";
import { FONTS, RADIUS } from "../../src/theme/tokens";

type MarketTab = "cho" | "viec-lam" | "dich-vu" | "uu-dai";

export default function MarketScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const { colors, user, requireLogin, showToast } = usePortal();
  const insets = useSafeAreaInsets();

  const [tab, setTab] = useState<MarketTab>(
    params.tab === "viec-lam" ||
      params.tab === "dich-vu" ||
      params.tab === "uu-dai"
      ? params.tab
      : "cho",
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Market data
  const [items, setItems] = useState<MarketItemDto[]>([]);
  const [marketCat, setMarketCat] = useState("Tất cả");
  const [selectedItem, setSelectedItem] = useState<MarketItemDto | null>(null);
  const [sellOpen, setSellOpen] = useState(false);
  const [sellTitle, setSellTitle] = useState("");
  const [sellPrice, setSellPrice] = useState("");
  const [sellCat, setSellCat] = useState(MARKET_CATS[1]);
  const [sellDesc, setSellDesc] = useState("");
  const [sellPhone, setSellPhone] = useState("");
  const [sellImg, setSellImg] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingSell, setSavingSell] = useState(false);

  // Jobs data
  const [jobs, setJobs] = useState<JobDto[]>([]);
  const [jobCat, setJobCat] = useState("Tất cả");
  const [applyJob, setApplyJob] = useState<JobDto | null>(null);
  const [applyName, setApplyName] = useState("");
  const [applyPhone, setApplyPhone] = useState("");
  const [applyIntro, setApplyIntro] = useState("");
  const [applyCvUrl, setApplyCvUrl] = useState("");
  const [sendingApply, setSendingApply] = useState(false);
  const [postJobOpen, setPostJobOpen] = useState(false);
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newJobCompany, setNewJobCompany] = useState("");
  const [newJobSalary, setNewJobSalary] = useState("");
  const [newJobAddr, setNewJobAddr] = useState("Phường Sài Gòn, Q.1");
  const [savingJob, setSavingJob] = useState(false);

  // Services data
  const [services, setServices] = useState<ServiceDto[]>([]);
  const [serviceScope, setServiceScope] = useState<"all" | "union" | "partner">(
    "all",
  );
  const [serviceCat, setServiceCat] = useState("Tất cả");
  const [bookingService, setBookingService] = useState<ServiceDto | null>(null);
  const [providerOpen, setProviderOpen] = useState(false);
  const [provName, setProvName] = useState("");
  const [provPhone, setProvPhone] = useState("");
  const [savingProv, setSavingProv] = useState(false);

  // Vouchers
  const [vouchers, setVouchers] = useState<VoucherDto[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (
      params.tab === "cho" ||
      params.tab === "viec-lam" ||
      params.tab === "dich-vu" ||
      params.tab === "uu-dai"
    ) {
      setTab(params.tab);
    }
  }, [params.tab]);

  useEffect(() => {
    if (user) {
      setApplyName((p) => p || user.fullName);
      setApplyPhone((p) => p || user.phone || "");
      setSellPhone((p) => p || user.phone || "");
    }
  }, [user]);

  const loadAll = useCallback(async () => {
    try {
      const [mRes, jRes, sRes, vRes] = await Promise.all([
        api.getMarketItems(),
        api.getJobs(),
        api.getServices(),
        api.getVouchers(),
      ]);
      setItems(mRes.items);
      setJobs(jRes.items);
      setServices(sRes.items);
      setVouchers(vRes.items);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể tải dữ liệu Chợ & Ưu đãi",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  };

  const pickProductImage = async () => {
    if (requireLogin("Đăng nhập để tải ảnh sản phẩm")) return;
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.85,
      });
      if (res.canceled || res.assets.length === 0) return;
      setUploadingImg(true);
      const uploaded = await uploadMediaAsset(res.assets[0]);
      setSellImg(uploaded.url);
      showToast("Đã tải ảnh sản phẩm", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải ảnh", "error");
    } finally {
      setUploadingImg(false);
    }
  };

  const handleCreateProduct = async () => {
    if (!sellTitle.trim() || !sellPrice.trim()) {
      showToast("Vui lòng nhập tên sản phẩm và giá bán", "error");
      return;
    }
    setSavingSell(true);
    try {
      const created = await api.createMarketItem({
        title: sellTitle.trim(),
        priceLabel: sellPrice.trim(),
        category: sellCat,
        description: sellDesc.trim(),
        sellerPhone: sellPhone.trim(),
        imageUrl: sellImg,
      });
      setItems((prev) => [created, ...prev]);
      setSellOpen(false);
      setSellTitle("");
      setSellPrice("");
      setSellDesc("");
      setSellImg("");
      showToast("Đã đăng sản phẩm lên Chợ Công đoàn!", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể đăng sản phẩm", "error");
    } finally {
      setSavingSell(false);
    }
  };

  const handleApplyJob = async () => {
    if (!applyJob) return;
    if (!applyName.trim() || !applyPhone.trim()) {
      showToast("Vui lòng nhập họ tên và số điện thoại", "error");
      return;
    }
    setSendingApply(true);
    try {
      await api.applyJob(applyJob.id, {
        fullName: applyName.trim(),
        phone: applyPhone.trim(),
        cvUrl: applyCvUrl,
        intro: applyIntro.trim(),
      });
      setJobs((prev) =>
        prev.map((j) => (j.id === applyJob.id ? { ...j, applied: true } : j)),
      );
      setApplyJob(null);
      setApplyIntro("");
      setApplyCvUrl("");
      showToast("Đã gửi hồ sơ ứng tuyển thành công!", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể nộp hồ sơ", "error");
    } finally {
      setSendingApply(false);
    }
  };

  const handleCreateJob = async () => {
    if (!newJobTitle.trim() || !newJobCompany.trim() || !newJobSalary.trim()) {
      showToast("Vui lòng nhập vị trí, đơn vị tuyển và mức lương", "error");
      return;
    }
    setSavingJob(true);
    try {
      await api.createJob({
        title: newJobTitle.trim(),
        company: newJobCompany.trim(),
        salary: newJobSalary.trim(),
        address: newJobAddr.trim(),
        category: "Dịch vụ",
      });
      setPostJobOpen(false);
      setNewJobTitle("");
      setNewJobCompany("");
      setNewJobSalary("");
      showToast("Đã gửi tin tuyển dụng (chờ duyệt hiển thị)", "ok");
      void loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể đăng tin", "error");
    } finally {
      setSavingJob(false);
    }
  };

  const handleSubmitProvider = async () => {
    if (!provName.trim() || !provPhone.trim()) {
      showToast("Vui lòng nhập tên dịch vụ và SĐT liên hệ", "error");
      return;
    }
    setSavingProv(true);
    try {
      await api.submitServiceProvider({
        serviceName: provName.trim(),
        phone: provPhone.trim(),
      });
      setProviderOpen(false);
      setProvName("");
      setProvPhone("");
      showToast("Đã gửi đăng ký cung cấp dịch vụ ưu đãi!", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể gửi yêu cầu", "error");
    } finally {
      setSavingProv(false);
    }
  };

  const handleCopyVoucher = async (v: VoucherDto) => {
    await Clipboard.setStringAsync(v.c);
    setCopiedId(v.id);
    showToast(`Đã sao chép mã ${v.c}`, "ok");
    setTimeout(() => setCopiedId((id) => (id === v.id ? null : id)), 2000);
  };

  const filteredItems =
    marketCat === "Tất cả" ? items : items.filter((i) => i.c === marketCat);
  const filteredJobs =
    jobCat === "Tất cả" ? jobs : jobs.filter((j) => j.c === jobCat);
  const filteredServices = services.filter((s) => {
    if (serviceScope !== "all" && s.scope !== serviceScope) return false;
    if (serviceCat !== "Tất cả" && s.k !== serviceCat) return false;
    return true;
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Market Orange Header */}
      <LinearGradient
        colors={["#9a3412", colors.orange]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: Math.max(insets.top + 8, 14) }]}
      >
        <View style={styles.headRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headTitle}>Chợ Công đoàn & Ưu đãi</Text>
            <Text style={styles.headSub}>
              Mua bán tin cậy, việc làm, đặt dịch vụ & quà tặng đoàn viên
            </Text>
          </View>
          {(tab === "cho" || tab === "viec-lam" || tab === "dich-vu") && (
            <Pressable
              onPress={() => {
                if (tab === "cho") {
                  if (requireLogin("Đăng nhập để đăng bán trên Chợ Công đoàn"))
                    return;
                  setSellOpen(true);
                } else if (tab === "viec-lam") {
                  if (requireLogin("Đăng nhập để đăng tin tuyển dụng")) return;
                  setPostJobOpen(true);
                } else {
                  setProviderOpen(true);
                }
              }}
              style={styles.ctaPill}
            >
              <Plus size={15} color="#9a3412" />
              <Text style={styles.ctaPillTxt}>
                {tab === "cho"
                  ? "Đăng bán"
                  : tab === "viec-lam"
                    ? "Đăng tuyển"
                    : "Đối tác"}
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.subTabs}>
          {[
            { id: "cho" as const, label: "Chợ CĐ", icon: ShoppingBag },
            { id: "viec-lam" as const, label: "Việc làm", icon: Briefcase },
            { id: "dich-vu" as const, label: "Dịch vụ", icon: Wrench },
            { id: "uu-dai" as const, label: "Ưu đãi", icon: Gift },
          ].map((t) => {
            const active = tab === t.id;
            const IconComp = t.icon;
            return (
              <Pressable
                key={t.id}
                onPress={() => {
                  triggerHaptic("light");
                  setTab(t.id);
                }}
                style={[
                  styles.subTab,
                  active && { backgroundColor: "#ffffff" },
                ]}
              >
                <IconComp
                  size={14}
                  color={active ? colors.orange : "rgba(255,255,255,0.9)"}
                />
                <Text
                  style={{
                    fontFamily: FONTS.bold,
                    fontSize: 12,
                    color: active ? colors.orange : "#ffffff",
                  }}
                  numberOfLines={1}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.orange}
          />
        }
        contentContainerStyle={styles.body}
      >
        {loading ? (
          <LoadingList count={3} />
        ) : (
          <>
            {/* TAB 1: CHỢ CÔNG ĐOÀN */}
            {tab === "cho" && (
              <>
                <ChipBar
                  items={MARKET_CATS}
                  selected={marketCat}
                  onSelect={setMarketCat}
                  accent="orange"
                  style={{ marginBottom: 12 }}
                />
                {filteredItems.length === 0 ? (
                  <EmptyState
                    icon={<ShoppingBag size={24} color={colors.orange} />}
                    title="Chưa có sản phẩm trong mục này"
                    actionTitle="Đăng bán sản phẩm"
                    onAction={() => {
                      if (requireLogin("Đăng nhập để đăng bán")) return;
                      setSellOpen(true);
                    }}
                  />
                ) : (
                  <View style={styles.productGrid}>
                    {filteredItems.map((item) => {
                      const imgUri = resolveAssetUrl(item.imageUrl);
                      const [c1, c2] = hueToBg(item.h);
                      return (
                        <Pressable
                          key={item.id}
                          onPress={() => setSelectedItem(item)}
                          style={[
                            styles.productCard,
                            {
                              backgroundColor: colors.card,
                              borderColor: colors.line,
                            },
                          ]}
                        >
                          <View style={styles.productImgBox}>
                            {imgUri ? (
                              <Image
                                source={{ uri: imgUri }}
                                style={StyleSheet.absoluteFill}
                                contentFit="cover"
                                transition={150}
                              />
                            ) : (
                              <LinearGradient
                                colors={[c1, c2]}
                                style={StyleSheet.absoluteFill}
                              />
                            )}
                            <View style={styles.catFloat}>
                              <Tag label={item.c} tone="neutral" />
                            </View>
                          </View>
                          <View style={{ padding: 10, gap: 4 }}>
                            <Text
                              style={{
                                fontFamily: FONTS.bold,
                                fontSize: 13.5,
                                color: colors.ink,
                                lineHeight: 18,
                              }}
                              numberOfLines={2}
                            >
                              {item.t}
                            </Text>
                            <Text
                              style={{
                                fontFamily: FONTS.extrabold,
                                fontSize: 15,
                                color: colors.redText,
                              }}
                            >
                              {item.p}
                            </Text>
                            <Text
                              style={{
                                fontFamily: FONTS.regular,
                                fontSize: 11.5,
                                color: colors.mut,
                              }}
                              numberOfLines={1}
                            >
                              {item.s} • {item.u}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </>
            )}

            {/* TAB 2: VIỆC LÀM */}
            {tab === "viec-lam" && (
              <>
                <ChipBar
                  items={JOB_CATS}
                  selected={jobCat}
                  onSelect={setJobCat}
                  accent="orange"
                  style={{ marginBottom: 12 }}
                />
                <View style={{ gap: 10 }}>
                  {filteredJobs.map((j) => (
                    <Card key={j.id} elevated>
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: 8,
                        }}
                      >
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: "row", gap: 6, marginBottom: 5 }}>
                            <Tag label={j.c} tone="orange" />
                            {j.tag ? <Tag label={j.tag} tone="blue" /> : null}
                          </View>
                          <Text
                            style={{
                              fontFamily: FONTS.extrabold,
                              fontSize: 15.5,
                              color: colors.ink,
                            }}
                          >
                            {j.t}
                          </Text>
                          <Text
                            style={{
                              fontFamily: FONTS.semibold,
                              fontSize: 13,
                              color: colors.mut,
                              marginTop: 2,
                            }}
                          >
                            {j.co}
                          </Text>
                        </View>
                        <Text
                          style={{
                            fontFamily: FONTS.extrabold,
                            fontSize: 14.5,
                            color: colors.redText,
                          }}
                        >
                          {j.sal}
                        </Text>
                      </View>

                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 5,
                          marginTop: 8,
                        }}
                      >
                        <MapPin size={14} color={colors.mut} />
                        <Text
                          style={{
                            fontFamily: FONTS.regular,
                            fontSize: 12.5,
                            color: colors.mut,
                            flex: 1,
                          }}
                        >
                          {j.a} • {j.ty}
                        </Text>
                      </View>

                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginTop: 12,
                          paddingTop: 10,
                          borderTopWidth: 1,
                          borderTopColor: colors.line,
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: FONTS.medium,
                            fontSize: 12,
                            color: colors.mut,
                          }}
                        >
                          Hạn nộp: {j.d}
                        </Text>
                        <AppButton
                          title={j.applied ? "Đã ứng tuyển" : "Ứng tuyển ngay"}
                          variant={j.applied ? "outline" : "orange"}
                          size="sm"
                          disabled={j.applied}
                          onPress={() => {
                            if (requireLogin("Đăng nhập để nộp hồ sơ ứng tuyển"))
                              return;
                            setApplyJob(j);
                          }}
                        />
                      </View>
                    </Card>
                  ))}
                </View>
              </>
            )}

            {/* TAB 3: ĐẶT DỊCH VỤ */}
            {tab === "dich-vu" && (
              <>
                <View style={styles.scopeRow}>
                  {[
                    { id: "all" as const, label: "Tất cả" },
                    { id: "union" as const, label: "Công đoàn" },
                    { id: "partner" as const, label: "Đối tác" },
                  ].map((sc) => {
                    const active = serviceScope === sc.id;
                    return (
                      <Pressable
                        key={sc.id}
                        onPress={() => setServiceScope(sc.id)}
                        style={[
                          styles.scopePill,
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
                          numberOfLines={1}
                        >
                          {sc.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <ChipBar
                  items={SERVICE_CATS}
                  selected={serviceCat}
                  onSelect={setServiceCat}
                  accent="blue"
                  style={{ marginBottom: 12 }}
                />

                <View style={{ gap: 10 }}>
                  {filteredServices.map((s) => {
                    const imgUri = resolveAssetUrl(s.imageUrl);
                    const scopeLabel =
                      s.scope === "union" ? "Công đoàn" : "Đối tác";
                    return (
                      <Card key={s.id} elevated>
                        <View style={{ flexDirection: "row", gap: 12 }}>
                          <View style={styles.svcImg}>
                            {imgUri ? (
                              <Image
                                source={{ uri: imgUri }}
                                style={StyleSheet.absoluteFill}
                                contentFit="cover"
                              />
                            ) : (
                              <LinearGradient
                                colors={hueToBg(s.h)}
                                style={StyleSheet.absoluteFill}
                              />
                            )}
                          </View>
                          <View style={{ flex: 1, gap: 4 }}>
                            <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
                              <Tag
                                label={scopeLabel}
                                tone={s.scope === "union" ? "red" : "blue"}
                              />
                              {s.k && s.k !== scopeLabel && (
                                <Tag label={s.k} tone="neutral" />
                              )}
                            </View>
                            <Text
                              style={{
                                fontFamily: FONTS.extrabold,
                                fontSize: 15,
                                color: colors.ink,
                              }}
                            >
                              {s.n}
                            </Text>
                            <Text
                              style={{
                                fontFamily: FONTS.regular,
                                fontSize: 12.5,
                                color: colors.mut,
                              }}
                              numberOfLines={2}
                            >
                              {s.x}
                            </Text>
                          </View>
                        </View>

                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginTop: 12,
                            paddingTop: 10,
                            borderTopWidth: 1,
                            borderTopColor: colors.line,
                          }}
                        >
                          <View>
                            <Text
                              style={{
                                fontFamily: FONTS.extrabold,
                                fontSize: 14,
                                color: colors.redText,
                              }}
                            >
                              {s.g}
                            </Text>
                            <View
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 4,
                              }}
                            >
                              <Star size={13} color={colors.gold} fill={colors.gold} />
                              <Text
                                style={{
                                  fontFamily: FONTS.semibold,
                                  fontSize: 12,
                                  color: colors.mut,
                                }}
                              >
                                {s.r.toFixed(1)} • {s.f}
                              </Text>
                            </View>
                          </View>
                          <AppButton
                            title="Đặt lịch hẹn"
                            variant="blue"
                            size="sm"
                            onPress={() => setBookingService(s)}
                          />
                        </View>
                      </Card>
                    );
                  })}
                </View>
              </>
            )}

            {/* TAB 4: QUÀ TẶNG & ƯU ĐÃI */}
            {tab === "uu-dai" && (
              <View style={{ gap: 10 }}>
                {vouchers.map((v) => {
                  const copied = copiedId === v.id;
                  return (
                    <View
                      key={v.id}
                      style={[
                        styles.voucherCard,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.line,
                        },
                      ]}
                    >
                      <LinearGradient
                        colors={[colors.blueDark, colors.blue]}
                        style={styles.voucherStub}
                      >
                        <Text style={styles.voucherVal}>{v.g}</Text>
                        <Text style={styles.voucherSub}>ƯU ĐÃI</Text>
                      </LinearGradient>
                      <View style={styles.voucherBody}>
                        <Text
                          style={{
                            fontFamily: FONTS.extrabold,
                            fontSize: 14.5,
                            color: colors.ink,
                          }}
                        >
                          {v.t}
                        </Text>
                        <Text
                          style={{
                            fontFamily: FONTS.regular,
                            fontSize: 12.5,
                            color: colors.mut,
                            marginTop: 2,
                          }}
                        >
                          {v.x}
                        </Text>
                        <View style={styles.voucherFoot}>
                          <View
                            style={[
                              styles.codePill,
                              { backgroundColor: colors.soft },
                            ]}
                          >
                            <Text
                              style={{
                                fontFamily: FONTS.bold,
                                fontSize: 12.5,
                                color: colors.ink,
                              }}
                            >
                              {v.c}
                            </Text>
                          </View>
                          <Pressable
                            onPress={() => void handleCopyVoucher(v)}
                            style={[
                              styles.copyBtn,
                              {
                                backgroundColor: copied
                                  ? colors.okSoft
                                  : colors.blueSoft,
                              },
                            ]}
                          >
                            {copied ? (
                              <Check size={14} color={colors.ok} />
                            ) : (
                              <Copy size={14} color={colors.blueText} />
                            )}
                            <Text
                              style={{
                                fontFamily: FONTS.bold,
                                fontSize: 12,
                                color: copied ? colors.ok : colors.blueText,
                              }}
                            >
                              {copied ? "Đã chép" : "Sao chép"}
                            </Text>
                          </Pressable>
                        </View>
                        <Text
                          style={{
                            fontFamily: FONTS.regular,
                            fontSize: 11.5,
                            color: colors.mut,
                            marginTop: 5,
                          }}
                        >
                          HSD: {v.e}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Product Detail Bottom Sheet */}
      <BottomSheetModal
        visible={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.t || ""}
        subtitle={selectedItem ? `${selectedItem.c} • ${selectedItem.p}` : undefined}
        footer={
          selectedItem?.phone ? (
            <AppButton
              title={`Gọi người bán (${selectedItem.phone})`}
              variant="orange"
              icon={<Phone size={16} color="#fff" />}
              onPress={() => void Linking.openURL(`tel:${selectedItem.phone}`)}
              fullWidth
            />
          ) : (
            <AppButton title="Đóng" onPress={() => setSelectedItem(null)} fullWidth />
          )
        }
      >
        {selectedItem && (
          <View style={{ gap: 12 }}>
            {selectedItem.imageUrl ? (
              <Image
                source={{ uri: resolveAssetUrl(selectedItem.imageUrl) }}
                style={{ width: "100%", height: 220, borderRadius: RADIUS.md }}
                contentFit="cover"
              />
            ) : null}
            <Text
              style={{
                fontFamily: FONTS.extrabold,
                fontSize: 20,
                color: colors.redText,
              }}
            >
              {selectedItem.p}
            </Text>
            <Text
              style={{
                fontFamily: FONTS.regular,
                fontSize: 14.5,
                color: colors.ink,
                lineHeight: 22,
              }}
            >
              {selectedItem.description ||
                "Sản phẩm do đoàn viên trong phường chia sẻ trực tiếp."}
            </Text>
            <Card>
              <Text
                style={{
                  fontFamily: FONTS.bold,
                  fontSize: 14,
                  color: colors.ink,
                }}
              >
                Người bán: {selectedItem.s}
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.regular,
                  fontSize: 13,
                  color: colors.mut,
                  marginTop: 2,
                }}
              >
                Đơn vị: {selectedItem.u}
              </Text>
            </Card>
          </View>
        )}
      </BottomSheetModal>

      {/* Sell Product Modal */}
      <BottomSheetModal
        visible={sellOpen}
        onClose={() => setSellOpen(false)}
        title="Đăng bán lên Chợ Công đoàn"
        footer={
          <AppButton
            title="Đăng bán ngay"
            variant="orange"
            loading={savingSell}
            onPress={() => void handleCreateProduct()}
            fullWidth
          />
        }
      >
        <FormField
          label="Tên sản phẩm *"
          value={sellTitle}
          onChangeText={setSellTitle}
          placeholder="VD: Mật ong rừng nguyên chất 500ml"
        />
        <FormField
          label="Giá bán *"
          value={sellPrice}
          onChangeText={setSellPrice}
          placeholder="VD: 150.000đ"
        />
        <Text
          style={{
            fontFamily: FONTS.semibold,
            fontSize: 13,
            color: colors.ink,
            marginBottom: 6,
          }}
        >
          Danh mục
        </Text>
        <ChipBar
          items={MARKET_CATS.slice(1)}
          selected={sellCat}
          onSelect={setSellCat}
          accent="orange"
          style={{ marginBottom: 12 }}
        />
        <FormField
          label="Số điện thoại liên hệ"
          value={sellPhone}
          onChangeText={setSellPhone}
          keyboardType="phone-pad"
          placeholder="090xxxxxxx"
        />
        <FormField
          label="Mô tả sản phẩm"
          value={sellDesc}
          onChangeText={setSellDesc}
          multiline
          placeholder="Nguồn gốc, tình trạng, giao hàng khu vực..."
        />
        <AppButton
          title={sellImg ? "Đổi ảnh sản phẩm" : "Chọn ảnh sản phẩm"}
          variant="outline"
          icon={<ImagePlus size={16} color={colors.orange} />}
          loading={uploadingImg}
          onPress={() => void pickProductImage()}
          fullWidth
        />
        {sellImg ? (
          <Image
            source={{ uri: resolveAssetUrl(sellImg) }}
            style={{
              width: "100%",
              height: 150,
              borderRadius: RADIUS.sm,
              marginTop: 10,
            }}
            contentFit="cover"
          />
        ) : null}
      </BottomSheetModal>

      {/* Apply Job Modal */}
      <BottomSheetModal
        visible={Boolean(applyJob)}
        onClose={() => setApplyJob(null)}
        title={applyJob ? `Ứng tuyển: ${applyJob.t}` : "Ứng tuyển"}
        subtitle={applyJob?.co}
        footer={
          <AppButton
            title="Gửi hồ sơ ứng tuyển"
            variant="orange"
            loading={sendingApply}
            onPress={() => void handleApplyJob()}
            fullWidth
          />
        }
      >
        <FormField
          label="Họ và tên *"
          value={applyName}
          onChangeText={setApplyName}
          placeholder="Nguyễn Văn A"
        />
        <FormField
          label="Số điện thoại *"
          value={applyPhone}
          onChangeText={setApplyPhone}
          keyboardType="phone-pad"
          placeholder="090xxxxxxx"
        />
        <FormField
          label="Giới thiệu ngắn kinh nghiệm"
          value={applyIntro}
          onChangeText={setApplyIntro}
          multiline
          placeholder="Kinh nghiệm làm việc, thời gian có thể nhận việc..."
        />
      </BottomSheetModal>

      {/* Post Job Modal */}
      <BottomSheetModal
        visible={postJobOpen}
        onClose={() => setPostJobOpen(false)}
        title="Đăng tin tuyển dụng"
        footer={
          <AppButton
            title="Gửi tin tuyển dụng"
            variant="orange"
            loading={savingJob}
            onPress={() => void handleCreateJob()}
            fullWidth
          />
        }
      >
        <FormField
          label="Vị trí cần tuyển *"
          value={newJobTitle}
          onChangeText={setNewJobTitle}
          placeholder="VD: Nhân viên kế toán tổng hợp"
        />
        <FormField
          label="Đơn vị / Công ty *"
          value={newJobCompany}
          onChangeText={setNewJobCompany}
          placeholder="VD: Công ty TNHH Thương mại Sài Gòn"
        />
        <FormField
          label="Mức lương *"
          value={newJobSalary}
          onChangeText={setNewJobSalary}
          placeholder="VD: 10 – 13 triệu"
        />
        <FormField
          label="Địa điểm làm việc"
          value={newJobAddr}
          onChangeText={setNewJobAddr}
        />
      </BottomSheetModal>

      {/* Service Booking Sheet */}
      <ServiceBookingSheet
        service={bookingService}
        onClose={() => setBookingService(null)}
      />

      {/* Provider Registration Modal */}
      <BottomSheetModal
        visible={providerOpen}
        onClose={() => setProviderOpen(false)}
        title="Đăng ký đối tác cung cấp dịch vụ"
        subtitle="Tham gia mạng lưới ưu đãi dành riêng cho đoàn viên phường Sài Gòn"
        footer={
          <AppButton
            title="Gửi đăng ký đối tác"
            variant="blue"
            loading={savingProv}
            onPress={() => void handleSubmitProvider()}
            fullWidth
          />
        }
      >
        <FormField
          label="Tên dịch vụ / Cửa hàng *"
          value={provName}
          onChangeText={setProvName}
          placeholder="VD: Tiệm sửa xe Minh Phát - Giảm 15% đoàn viên"
        />
        <FormField
          label="Số điện thoại liên hệ *"
          value={provPhone}
          onChangeText={setProvPhone}
          keyboardType="phone-pad"
          placeholder="090xxxxxxx"
        />
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    gap: 12,
  },
  headRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headTitle: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 18,
  },
  headSub: {
    color: "rgba(255,255,255,0.88)",
    fontFamily: FONTS.regular,
    fontSize: 12,
  },
  ctaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    height: 35,
    borderRadius: RADIUS.pill,
  },
  ctaPillTxt: {
    color: "#9a3412",
    fontFamily: FONTS.extrabold,
    fontSize: 12.5,
  },
  subTabs: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.2)",
    borderRadius: RADIUS.sm,
    padding: 3,
    gap: 3,
  },
  subTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    height: 36,
    borderRadius: 8,
    paddingHorizontal: 4,
  },
  body: {
    padding: 14,
    paddingBottom: 32,
  },
  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  productCard: {
    width: "48.3%",
    borderRadius: RADIUS.md,
    borderWidth: 1,
    overflow: "hidden",
  },
  productImgBox: {
    aspectRatio: 4 / 3,
    position: "relative",
    backgroundColor: "#1a1c22",
  },
  catFloat: {
    position: "absolute",
    left: 8,
    top: 8,
  },
  scopeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  scopePill: {
    flex: 1,
    height: 36,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  svcImg: {
    width: 84,
    height: 84,
    borderRadius: RADIUS.sm,
    overflow: "hidden",
  },
  voucherCard: {
    flexDirection: "row",
    borderRadius: RADIUS.md,
    borderWidth: 1,
    overflow: "hidden",
  },
  voucherStub: {
    width: 96,
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    borderRightWidth: 2,
    borderStyle: "dashed",
    borderRightColor: "rgba(255,255,255,0.65)",
  },
  voucherVal: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 20,
    textAlign: "center",
  },
  voucherSub: {
    color: "#ffd45c",
    fontFamily: FONTS.bold,
    fontSize: 10.5,
    marginTop: 2,
  },
  voucherBody: {
    flex: 1,
    padding: 12,
  },
  voucherFoot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  codePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
});

import * as ImagePicker from "expo-image-picker";
import { CheckCircle2, Search, Upload } from "../../src/components/ui/icons";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import {
  api,
  uploadMediaAsset,
  type MembershipAppDto,
} from "../../src/api/client";
import { ModuleHeader } from "../../src/components/ui/ModuleHeader";
import {
  AppButton,
  Card,
  FormField,
  SectionHeader,
  Tag,
} from "../../src/components/ui/Primitives";
import { usePortal } from "../../src/context/PortalContext";
import { REG_STEPS } from "../../src/data/constants";
import { FONTS, RADIUS } from "../../src/theme/tokens";

export default function MembershipScreen() {
  const { colors, user, unionUnits, showToast } = usePortal();
  const [myApp, setMyApp] = useState<MembershipAppDto | null>(null);
  const [lookupQ, setLookupQ] = useState("");
  const [lookupRes, setLookupRes] = useState<MembershipAppDto | null>(null);
  const [lookingUp, setLookingUp] = useState(false);

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("Nữ");
  const [cccd, setCccd] = useState("");
  const [phone, setPhone] = useState(user?.phone || "");
  const [email, setEmail] = useState(user?.email || "");
  const [workerType, setWorkerType] = useState("Người lao động tại doanh nghiệp");
  const [workplace, setWorkplace] = useState("");
  const [occupation, setOccupation] = useState(user?.jobTitle || "");
  const [unionUnit, setUnionUnit] = useState(
    user?.unionUnit || unionUnits[0]?.name || "CĐCS Bệnh viện Q.1",
  );
  const [cccdUrls, setCccdUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void api
      .getMyMembership()
      .then((res) => setMyApp(res.application))
      .catch(() => {});
  }, [user]);

  const handleUploadCccd = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: 2,
        quality: 0.85,
      });
      if (res.canceled || res.assets.length === 0) return;
      setUploading(true);
      const uploaded = await Promise.all(
        res.assets.map((a) => uploadMediaAsset(a)),
      );
      setCccdUrls(uploaded.map((u) => u.url));
      showToast(`Đã tải ${uploaded.length} ảnh CCCD`, "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải ảnh CCCD", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleLookup = async () => {
    if (!lookupQ.trim()) {
      showToast("Nhập mã hồ sơ (VD: KN-2026-...) hoặc số điện thoại", "error");
      return;
    }
    setLookingUp(true);
    try {
      const found = await api.lookupMembership(lookupQ.trim());
      setLookupRes(found);
    } catch (err) {
      setLookupRes(null);
      showToast(err instanceof Error ? err.message : "Không tìm thấy hồ sơ", "error");
    } finally {
      setLookingUp(false);
    }
  };

  const handleSubmit = async () => {
    if (!fullName.trim() || !phone.trim() || !cccd.trim()) {
      showToast("Vui lòng nhập đầy đủ Họ tên, SĐT và số CCCD", "error");
      return;
    }
    setSubmitting(true);
    try {
      const created = await api.submitMembership({
        fullName: fullName.trim(),
        birthDate: birthDate.trim(),
        gender,
        cccd: cccd.trim(),
        phone: phone.trim(),
        email: email.trim(),
        workerType,
        workplace: workplace.trim(),
        occupation: occupation.trim(),
        unionUnit: unionUnit.trim(),
        cccdUrls,
      });
      setMyApp(created);
      showToast(`Đã nộp hồ sơ kết nạp! Mã: ${created.code}`, "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể nộp hồ sơ", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const renderTracker = (app: MembershipAppDto) => (
    <Card style={{ borderColor: colors.ok, backgroundColor: colors.card }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text style={{ fontFamily: FONTS.extrabold, fontSize: 15, color: colors.ink }}>
          Mã hồ sơ: {app.code}
        </Text>
        <Tag label={app.status} tone="ok" />
      </View>
      <Text style={{ fontFamily: FONTS.regular, fontSize: 13, color: colors.mut, marginTop: 4 }}>
        {app.fullName} • {app.unionUnit}
      </Text>
      <View style={styles.trackRow}>
        {REG_STEPS.map((label, idx) => {
          const active = idx < (app.s || 1);
          return (
            <View key={label} style={{ flex: 1, gap: 5 }}>
              <View
                style={{
                  height: 6,
                  borderRadius: 99,
                  backgroundColor: active ? colors.ok : colors.soft,
                }}
              />
              <Text
                style={{
                  fontFamily: active ? FONTS.bold : FONTS.regular,
                  fontSize: 10.5,
                  color: active ? colors.ok : colors.mut,
                }}
              >
                {label}
              </Text>
            </View>
          );
        })}
      </View>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ModuleHeader
        title="Đăng ký tham gia Công đoàn"
        subtitle="Nộp hồ sơ kết nạp trực tuyến & tra cứu tiến độ"
      />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {myApp && (
          <View style={{ marginBottom: 16 }}>
            <SectionHeader title="Hồ sơ kết nạp của bạn" />
            {renderTracker(myApp)}
          </View>
        )}

        {/* Lookup Box */}
        <Card style={{ marginBottom: 16 }}>
          <Text style={{ fontFamily: FONTS.extrabold, fontSize: 15, color: colors.ink, marginBottom: 8 }}>
            Tra cứu tiến độ hồ sơ
          </Text>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-end" }}>
            <FormField
              label="Mã hồ sơ hoặc Số điện thoại"
              value={lookupQ}
              onChangeText={setLookupQ}
              placeholder="VD: KN-2026-001 hoặc 0901234567"
              style={{ flex: 1, marginBottom: 0 }}
            />
            <AppButton
              title="Tra cứu"
              variant="blue"
              icon={<Search size={15} color="#fff" />}
              loading={lookingUp}
              onPress={() => void handleLookup()}
            />
          </View>
          {lookupRes && <View style={{ marginTop: 12 }}>{renderTracker(lookupRes)}</View>}
        </Card>

        {/* Registration Form */}
        <Card elevated>
          <SectionHeader
            title="Đơn xin gia nhập Công đoàn Việt Nam"
            subtitle="Điền thông tin để Công đoàn phường & CĐCS tiếp nhận"
          />
          <FormField label="Họ và tên *" value={fullName} onChangeText={setFullName} placeholder="Nguyễn Văn A" />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <FormField label="Ngày sinh" value={birthDate} onChangeText={setBirthDate} placeholder="DD/MM/YYYY" style={{ flex: 1 }} />
            <FormField label="Giới tính" value={gender} onChangeText={setGender} placeholder="Nam / Nữ" style={{ flex: 1 }} />
          </View>
          <FormField label="Số CCCD *" value={cccd} onChangeText={setCccd} keyboardType="number-pad" placeholder="079xxxxxxxxx" />
          <FormField label="Số điện thoại *" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="090xxxxxxx" />
          <FormField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" placeholder="email@domain.com" />
          <FormField label="Đối tượng lao động" value={workerType} onChangeText={setWorkerType} />
          <FormField label="Nơi làm việc hiện tại" value={workplace} onChangeText={setWorkplace} placeholder="Tên công ty / cơ quan / khu vực" />
          <FormField label="Nghề nghiệp / Chức danh" value={occupation} onChangeText={setOccupation} placeholder="Nhân viên, tài xế công nghệ, giáo viên..." />
          <FormField label="Đề xuất sinh hoạt tại CĐCS" value={unionUnit} onChangeText={setUnionUnit} />

          <AppButton
            title={
              cccdUrls.length > 0
                ? `Đã tải ${cccdUrls.length} ảnh CCCD (Chọn lại)`
                : "Đính kèm ảnh CCCD (2 mặt)"
            }
            variant="outline"
            icon={
              cccdUrls.length > 0 ? (
                <CheckCircle2 size={16} color={colors.ok} />
              ) : (
                <Upload size={16} color={colors.blue} />
              )
            }
            loading={uploading}
            onPress={() => void handleUploadCccd()}
            fullWidth
            style={{ marginBottom: 12 }}
          />

          <AppButton
            title="Nộp đơn đăng ký kết nạp"
            size="lg"
            loading={submitting}
            onPress={() => void handleSubmit()}
            fullWidth
          />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { padding: 14, paddingBottom: 36 },
  trackRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 14,
  },
});

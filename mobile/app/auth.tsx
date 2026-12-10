import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Check, Eye, EyeOff, ShieldCheck, X } from "../src/components/ui/icons";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "../src/api/client";
import { AppButton, Card, FormField } from "../src/components/ui/Primitives";
import { triggerHaptic, usePortal } from "../src/context/PortalContext";
import { FONTS, RADIUS } from "../src/theme/tokens";

export default function AuthScreen() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const { colors, unionUnits, signInWithSession, showToast } = usePortal();
  const insets = useSafeAreaInsets();

  const [mode, setMode] = useState<"login" | "register">(
    params.mode === "register" ? "register" : "login",
  );
  const [step, setStep] = useState<1 | 2>(1);

  // Login fields
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  // Register fields
  const [fullName, setFullName] = useState("");
  const [regIdentifier, setRegIdentifier] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [unionUnit, setUnionUnit] = useState(
    unionUnits[0]?.name || "CĐCS Bệnh viện Q.1",
  );
  const [jobTitle, setJobTitle] = useState("");
  const [memberCardNo, setMemberCardNo] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");
    if (!identifier.trim() || !password) {
      setError("Vui lòng nhập SĐT / Email / Tên đăng nhập và mật khẩu");
      return;
    }
    setLoading(true);
    try {
      const res = await api.login({
        identifier: identifier.trim(),
        password,
      });
      await signInWithSession(res.token, res.user);
      showToast(`Chào mừng ${res.user.fullName}!`, "ok");
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng nhập không thành công");
    } finally {
      setLoading(false);
    }
  };

  const handleNextStep = () => {
    setError("");
    if (!fullName.trim()) {
      setError("Vui lòng nhập họ và tên đầy đủ");
      return;
    }
    if (!regIdentifier.trim()) {
      setError("Vui lòng nhập số điện thoại hoặc email");
      return;
    }
    if (regPassword.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }
    triggerHaptic("light");
    setStep(2);
  };

  const handleRegister = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.register({
        fullName: fullName.trim(),
        identifier: regIdentifier.trim(),
        password: regPassword,
        unionUnit: unionUnit.trim() || "Đoàn viên phường Sài Gòn",
        jobTitle: jobTitle.trim(),
        memberCardNo: memberCardNo.trim(),
      });
      await signInWithSession(res.token, res.user);
      showToast("Đăng ký tài khoản thành công!", "ok");
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng ký không thành công");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <LinearGradient
        colors={[colors.redDark, colors.red]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.topBand, { paddingTop: Math.max(insets.top + 10, 18) }]}
      >
        <View style={styles.topRow}>
          <View style={styles.emblem}>
            <Text style={styles.emblemTxt}>CĐ</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.brandTitle}>Công đoàn phường Sài Gòn</Text>
            <Text style={styles.brandSub}>
              Tài khoản điện tử đoàn viên & người lao động
            </Text>
          </View>
          <Pressable onPress={() => router.back()} style={styles.closeBtn}>
            <X size={20} color="#fff" />
          </Pressable>
        </View>

        <View style={styles.modeSwitch}>
          <Pressable
            onPress={() => {
              setMode("login");
              setError("");
            }}
            style={[
              styles.modeBtn,
              mode === "login" && { backgroundColor: "#ffffff" },
            ]}
          >
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 14,
                color: mode === "login" ? colors.red : "#ffffff",
              }}
            >
              Đăng nhập
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setMode("register");
              setStep(1);
              setError("");
            }}
            style={[
              styles.modeBtn,
              mode === "register" && { backgroundColor: "#ffffff" },
            ]}
          >
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 14,
                color: mode === "register" ? colors.red : "#ffffff",
              }}
            >
              Đăng ký mới
            </Text>
          </Pressable>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {mode === "login" ? (
          <Card elevated>
            <Text
              style={{
                fontFamily: FONTS.extrabold,
                fontSize: 18,
                color: colors.ink,
                marginBottom: 4,
              }}
            >
              Đăng nhập tài khoản
            </Text>
            <Text
              style={{
                fontFamily: FONTS.regular,
                fontSize: 13.5,
                color: colors.mut,
                marginBottom: 16,
              }}
            >
              Sử dụng số điện thoại, email hoặc tài khoản cán bộ đã cấp.
            </Text>

            <FormField
              label="Số điện thoại / Email / Tên đăng nhập"
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
              keyboardType="default"
              placeholder="VD: 0901234567"
            />

            <View style={{ marginBottom: 14 }}>
              <Text
                style={{
                  fontFamily: FONTS.semibold,
                  fontSize: 13,
                  color: colors.ink,
                  marginBottom: 6,
                }}
              >
                Mật khẩu
              </Text>
              <View
                style={[
                  styles.passRow,
                  { backgroundColor: colors.soft, borderColor: colors.line },
                ]}
              >
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPass}
                  placeholder="Nhập mật khẩu"
                  placeholderTextColor={colors.mut}
                  style={[styles.passInput, { color: colors.ink }]}
                />
                <Pressable
                  onPress={() => setShowPass((v) => !v)}
                  hitSlop={8}
                >
                  {showPass ? (
                    <EyeOff size={18} color={colors.mut} />
                  ) : (
                    <Eye size={18} color={colors.mut} />
                  )}
                </Pressable>
              </View>
            </View>

            {error ? (
              <View
                style={[styles.errBox, { backgroundColor: colors.redSoft }]}
              >
                <Text
                  style={{
                    color: colors.redText,
                    fontFamily: FONTS.semibold,
                    fontSize: 13,
                  }}
                >
                  {error}
                </Text>
              </View>
            ) : null}

            <AppButton
              title="Đăng nhập"
              onPress={() => void handleLogin()}
              loading={loading}
              size="lg"
              fullWidth
            />

            <View
              style={[
                styles.demoBox,
                { backgroundColor: colors.soft, borderColor: colors.line },
              ]}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <ShieldCheck size={15} color={colors.blueText} />
                <Text
                  style={{
                    fontFamily: FONTS.bold,
                    fontSize: 12.5,
                    color: colors.ink,
                  }}
                >
                  Tài khoản đoàn viên trải nghiệm nhanh
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: FONTS.regular,
                  fontSize: 12.5,
                  color: colors.mut,
                  marginTop: 4,
                }}
              >
                SĐT: 0901234567 • Mật khẩu: CongDoan@2026 (Nguyễn Thị Lan)
              </Text>
              <AppButton
                title="Điền nhanh tài khoản mẫu"
                variant="outline"
                size="sm"
                onPress={() => {
                  setIdentifier("0901234567");
                  setPassword("CongDoan@2026");
                  setError("");
                }}
                style={{ marginTop: 10 }}
              />
            </View>
          </Card>
        ) : (
          <Card elevated>
            <View style={styles.steps}>
              <View
                style={[
                  styles.stepPill,
                  {
                    backgroundColor:
                      step === 1 ? colors.redSoft : colors.okSoft,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: FONTS.bold,
                    fontSize: 12.5,
                    color: step === 1 ? colors.redText : colors.ok,
                  }}
                >
                  1. Thông tin tài khoản
                </Text>
              </View>
              <View
                style={[
                  styles.stepPill,
                  {
                    backgroundColor:
                      step === 2 ? colors.redSoft : colors.soft,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: FONTS.bold,
                    fontSize: 12.5,
                    color: step === 2 ? colors.redText : colors.mut,
                  }}
                >
                  2. Đơn vị CĐCS
                </Text>
              </View>
            </View>

            {step === 1 ? (
              <>
                <FormField
                  label="Họ và tên đầy đủ *"
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="VD: Trần Minh Hoàng"
                />
                <FormField
                  label="Số điện thoại hoặc Email *"
                  value={regIdentifier}
                  onChangeText={setRegIdentifier}
                  autoCapitalize="none"
                  placeholder="VD: 0912345678"
                />
                <FormField
                  label="Mật khẩu (tối thiểu 6 ký tự) *"
                  value={regPassword}
                  onChangeText={setRegPassword}
                  secureTextEntry
                  placeholder="Tạo mật khẩu bảo mật"
                />

                {error ? (
                  <View
                    style={[styles.errBox, { backgroundColor: colors.redSoft }]}
                  >
                    <Text
                      style={{
                        color: colors.redText,
                        fontFamily: FONTS.semibold,
                        fontSize: 13,
                      }}
                    >
                      {error}
                    </Text>
                  </View>
                ) : null}

                <AppButton
                  title="Tiếp tục chọn đơn vị"
                  onPress={handleNextStep}
                  size="lg"
                  fullWidth
                />
              </>
            ) : (
              <>
                <Text
                  style={{
                    fontFamily: FONTS.semibold,
                    fontSize: 13,
                    color: colors.ink,
                    marginBottom: 8,
                  }}
                >
                  Chọn Công đoàn cơ sở (CĐCS) trực thuộc
                </Text>
                <View style={{ gap: 6, marginBottom: 14 }}>
                  {(unionUnits.length > 0
                    ? unionUnits.map((u) => u.name)
                    : [
                        "CĐCS Bệnh viện Q.1",
                        "CĐCS Trường THCS Nguyễn Du",
                        "CĐCS Công ty DV Công ích Q.1",
                        "Lao động tự do phường Sài Gòn",
                      ]
                  ).map((uName) => {
                    const selected = unionUnit === uName;
                    return (
                      <Pressable
                        key={uName}
                        onPress={() => setUnionUnit(uName)}
                        style={[
                          styles.unitChoice,
                          {
                            borderColor: selected ? colors.red : colors.line,
                            backgroundColor: selected
                              ? colors.redSoft
                              : colors.soft,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            flex: 1,
                            fontFamily: selected ? FONTS.bold : FONTS.medium,
                            fontSize: 13.5,
                            color: selected ? colors.redText : colors.ink,
                          }}
                        >
                          {uName}
                        </Text>
                        {selected && <Check size={16} color={colors.red} />}
                      </Pressable>
                    );
                  })}
                </View>

                <FormField
                  label="Chức danh / Công việc (tuỳ chọn)"
                  value={jobTitle}
                  onChangeText={setJobTitle}
                  placeholder="VD: Điều dưỡng, Giáo viên, Kỹ thuật viên..."
                />
                <FormField
                  label="Số thẻ đoàn viên (nếu đã có)"
                  value={memberCardNo}
                  onChangeText={setMemberCardNo}
                  placeholder="VD: CĐ-SG-2026-xxxx"
                />

                {error ? (
                  <View
                    style={[styles.errBox, { backgroundColor: colors.redSoft }]}
                  >
                    <Text
                      style={{
                        color: colors.redText,
                        fontFamily: FONTS.semibold,
                        fontSize: 13,
                      }}
                    >
                      {error}
                    </Text>
                  </View>
                ) : null}

                <View style={{ flexDirection: "row", gap: 10 }}>
                  <AppButton
                    title="Quay lại"
                    variant="outline"
                    onPress={() => setStep(1)}
                    style={{ flex: 1 }}
                  />
                  <AppButton
                    title="Hoàn tất đăng ký"
                    onPress={() => void handleRegister()}
                    loading={loading}
                    style={{ flex: 2 }}
                  />
                </View>
              </>
            )}
          </Card>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBand: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 14,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  emblem: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 1.5,
    borderColor: "#f2b705",
    alignItems: "center",
    justifyContent: "center",
  },
  emblemTxt: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 16,
  },
  brandTitle: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 16.5,
  },
  brandSub: {
    color: "rgba(255,255,255,0.88)",
    fontFamily: FONTS.regular,
    fontSize: 12,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  modeSwitch: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.18)",
    borderRadius: RADIUS.sm,
    padding: 4,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    height: 38,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 16,
  },
  passRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  passInput: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 15,
  },
  errBox: {
    borderRadius: RADIUS.sm,
    padding: 10,
    marginBottom: 12,
  },
  demoBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  steps: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  stepPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    alignItems: "center",
  },
  unitChoice: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
});

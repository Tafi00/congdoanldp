import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { Camera, ShieldCheck } from "../ui/icons";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { api, uploadMediaAsset, type PortalUser } from "../../api/client";
import { usePortal } from "../../context/PortalContext";
import { FONTS, RADIUS, SHADOW } from "../../theme/tokens";
import { Avatar } from "../ui/Primitives";

export function UnionECard({ user }: { user: PortalUser }) {
  const { setUser, showToast } = usePortal();
  const [uploading, setUploading] = useState(false);

  const handleChangeAvatar = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      if (res.canceled || res.assets.length === 0) return;
      setUploading(true);
      const uploaded = await uploadMediaAsset(res.assets[0]);
      const updated = await api.updateProfile({
        fullName: user.fullName,
        phone: user.phone,
        email: user.email,
        unionUnit: user.unionUnit,
        jobTitle: user.jobTitle,
        memberCardNo: user.memberCardNo,
        bio: user.bio,
        avatarUrl: uploaded.url,
      });
      setUser(updated.user);
      showToast("Đã cập nhật ảnh đại diện mới!", "ok");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể cập nhật ảnh đại diện",
        "error",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <LinearGradient
      colors={["#9f0b23", "#c8102e", "#e02441"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, SHADOW.elevated]}
    >
      <View style={styles.orb} />

      <View style={styles.topRow}>
        <Text style={styles.orgLabel}>THẺ ĐOÀN VIÊN ĐIỆN TỬ</Text>
        <View style={styles.badge}>
          <ShieldCheck size={12} color="#1a1c22" />
          <Text style={styles.badgeTxt}>
            {user.role === "admin" || user.role === "officer"
              ? "Cán bộ CĐ"
              : user.verified
                ? "Đã xác thực"
                : "Chưa xác thực"}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <Pressable
          onPress={() => void handleChangeAvatar()}
          style={styles.avatarWrap}
          accessibilityLabel="Đổi ảnh đại diện"
        >
          <View style={styles.avatarRing}>
            <Avatar
              name={user.fullName}
              src={user.avatarUrl}
              size={68}
              bg="#0b3d91"
            />
          </View>
          <View style={styles.camBtn}>
            {uploading ? (
              <ActivityIndicator size="small" color="#1a1c22" />
            ) : (
              <Camera size={14} color="#1a1c22" />
            )}
          </View>
        </Pressable>

        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={2}>
            {user.fullName}
          </Text>
          <Text style={styles.unit} numberOfLines={2}>
            {user.unionUnit}
          </Text>
          {user.jobTitle ? (
            <Text style={styles.role}>{user.jobTitle}</Text>
          ) : null}
        </View>
      </View>

      <View style={styles.metaGrid}>
        <View style={{ flex: 1 }}>
          <Text style={styles.metaLabel}>SỐ THẺ ĐOÀN VIÊN</Text>
          <Text style={styles.metaVal}>
            {user.memberCardNo || "Chưa cập nhật"}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.metaLabel}>LIÊN HỆ</Text>
          <Text style={styles.metaVal} numberOfLines={1}>
            {user.phone || user.email || user.username || "—"}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    padding: 18,
    overflow: "hidden",
    position: "relative",
  },
  orb: {
    position: "absolute",
    right: -36,
    top: -36,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(242, 183, 5, 0.2)",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  orgLabel: {
    color: "rgba(255,255,255,0.92)",
    fontFamily: FONTS.extrabold,
    fontSize: 11.5,
    letterSpacing: 0.6,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#f2b705",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  badgeTxt: {
    color: "#1a1c22",
    fontFamily: FONTS.extrabold,
    fontSize: 11,
  },
  body: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginVertical: 16,
  },
  avatarWrap: {
    position: "relative",
  },
  avatarRing: {
    borderWidth: 2.5,
    borderColor: "rgba(255,255,255,0.88)",
    borderRadius: 99,
    padding: 2,
  },
  camBtn: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#f2b705",
    borderWidth: 2,
    borderColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 19,
    lineHeight: 24,
  },
  unit: {
    color: "rgba(255,255,255,0.9)",
    fontFamily: FONTS.medium,
    fontSize: 13,
    marginTop: 2,
  },
  role: {
    color: "#ffd45c",
    fontFamily: FONTS.semibold,
    fontSize: 12,
    marginTop: 2,
  },
  metaGrid: {
    flexDirection: "row",
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.22)",
  },
  metaLabel: {
    color: "rgba(255,255,255,0.75)",
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 0.4,
  },
  metaVal: {
    color: "#ffffff",
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    marginTop: 2,
  },
});

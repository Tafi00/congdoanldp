import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { Film, UploadCloud, X } from "../src/components/ui/icons";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api, resolveAssetUrl, uploadMediaAsset } from "../src/api/client";
import {
  AppButton,
  ChipBar,
  FormField,
  Tag,
} from "../src/components/ui/Primitives";
import { usePortal } from "../src/context/PortalContext";
import { COMMUNITY_GROUPS } from "../src/data/constants";
import { FONTS, RADIUS } from "../src/theme/tokens";

export default function ComposeReelScreen() {
  const { colors, requireLogin, showToast, bumpFeedRevision } = usePortal();
  const insets = useSafeAreaInsets();

  const [groupName, setGroupName] = useState(COMMUNITY_GROUPS[0]);
  const [caption, setCaption] = useState("");
  const [hashtag, setHashtag] = useState("#HoatDongCongDoan");
  const [mediaUrl, setMediaUrl] = useState("");
  const [isVideo, setIsVideo] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const pickMedia = async () => {
    if (requireLogin("Đăng nhập để tải video hoặc ảnh ngắn")) return;
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images", "videos"],
        quality: 0.85,
      });
      if (res.canceled || res.assets.length === 0) return;
      setUploading(true);
      const uploaded = await uploadMediaAsset(res.assets[0]);
      setMediaUrl(uploaded.url);
      setIsVideo(uploaded.isVideo);
      showToast(
        uploaded.isVideo ? "Đã tải video ngắn lên máy chủ" : "Đã tải ảnh lên máy chủ",
        "ok",
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể tải tệp lên",
        "error",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (requireLogin("Đăng nhập để đăng Video/Ảnh ngắn")) return;
    if (!mediaUrl) {
      showToast("Vui lòng chọn video hoặc ảnh dọc để đăng", "error");
      return;
    }
    if (!caption.trim()) {
      showToast("Vui lòng nhập mô tả ngắn cho video/ảnh", "error");
      return;
    }
    setSubmitting(true);
    try {
      await api.createReel({
        caption: caption.trim(),
        hashtag: hashtag.trim(),
        groupName,
        mediaUrl,
        isVideo,
      });
      bumpFeedRevision();
      showToast("Đã đăng Video/Ảnh ngắn lên Cộng đồng!", "ok");
      router.back();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể đăng Video/Ảnh",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.line,
            paddingTop: Math.max(insets.top + 8, 14),
          },
        ]}
      >
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <X size={22} color={colors.ink} />
        </Pressable>
        <Text
          style={{
            flex: 1,
            fontFamily: FONTS.extrabold,
            fontSize: 16.5,
            color: colors.ink,
          }}
        >
          Đăng Video & Ảnh ngắn
        </Text>
        <AppButton
          title="Đăng ngay"
          variant="blue"
          size="sm"
          loading={submitting}
          disabled={uploading}
          onPress={() => void handleSubmit()}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={() => void pickMedia()}
          style={[
            styles.dropBox,
            { backgroundColor: colors.card, borderColor: colors.line },
          ]}
        >
          {mediaUrl ? (
            <View style={styles.previewWrap}>
              {isVideo ? (
                <View style={styles.videoBadgeBox}>
                  <Film size={36} color="#fff" />
                  <Text style={styles.videoBadgeTxt}>
                    Video đã tải lên sẵn sàng phát
                  </Text>
                  <Tag label="MP4 / Video ngắn" tone="gold" />
                </View>
              ) : (
                <Image
                  source={{ uri: resolveAssetUrl(mediaUrl) }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                />
              )}
              <Pressable
                onPress={() => setMediaUrl("")}
                style={styles.removeBtn}
              >
                <X size={16} color="#fff" />
              </Pressable>
            </View>
          ) : (
            <View style={{ alignItems: "center", gap: 8, paddingVertical: 28 }}>
              <UploadCloud size={32} color={colors.blue} />
              <Text
                style={{
                  fontFamily: FONTS.bold,
                  fontSize: 15,
                  color: colors.ink,
                }}
              >
                {uploading
                  ? "Đang tải tệp lên PostgreSQL..."
                  : "Chạm để chọn Video hoặc Ảnh dọc (9:16)"}
              </Text>
              <Text
                style={{
                  fontFamily: FONTS.regular,
                  fontSize: 12.5,
                  color: colors.mut,
                }}
              >
                Hỗ trợ ảnh JPG/PNG/WebP & Video MP4 tối đa 25MB
              </Text>
            </View>
          )}
        </Pressable>

        <View style={{ marginVertical: 14 }}>
          <Text
            style={{
              fontFamily: FONTS.bold,
              fontSize: 12.5,
              color: colors.mut,
              marginBottom: 6,
            }}
          >
            NHÓM CỘNG ĐỒNG
          </Text>
          <ChipBar
            items={COMMUNITY_GROUPS}
            selected={groupName}
            onSelect={setGroupName}
            accent="blue"
          />
        </View>

        <FormField
          label="Mô tả khoảnh khắc *"
          value={caption}
          onChangeText={setCaption}
          multiline
          placeholder="Chia sẻ câu chuyện đằng sau video hoặc bức ảnh này..."
        />
        <FormField
          label="Hashtag"
          value={hashtag}
          onChangeText={setHashtag}
          placeholder="#HoatDongCongDoan #SaiGon"
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  body: {
    padding: 16,
    paddingBottom: 40,
  },
  dropBox: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderRadius: RADIUS.lg,
    overflow: "hidden",
  },
  previewWrap: {
    height: 300,
    backgroundColor: "#0d0f14",
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  videoBadgeBox: {
    alignItems: "center",
    gap: 10,
  },
  videoBadgeTxt: {
    color: "#ffffff",
    fontFamily: FONTS.bold,
    fontSize: 14.5,
  },
  removeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.68)",
    alignItems: "center",
    justifyContent: "center",
  },
});

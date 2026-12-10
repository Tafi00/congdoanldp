import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { Camera, ImagePlus, X } from "../src/components/ui/icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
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
import { api, resolveAssetUrl, uploadMediaAsset } from "../src/api/client";
import { PhotoGrid } from "../src/components/feed/PhotoGrid";
import { AppButton, Avatar, ChipBar } from "../src/components/ui/Primitives";
import { triggerHaptic, usePortal } from "../src/context/PortalContext";
import { COMMUNITY_GROUPS, QUICK_HASHTAGS } from "../src/data/constants";
import { FONTS, RADIUS } from "../src/theme/tokens";

export default function ComposePostScreen() {
  const params = useLocalSearchParams<{ group?: string }>();
  const { colors, user, requireLogin, showToast, bumpFeedRevision } =
    usePortal();
  const insets = useSafeAreaInsets();

  const [groupName, setGroupName] = useState(
    params.group && COMMUNITY_GROUPS.includes(params.group)
      ? params.group
      : COMMUNITY_GROUPS[0],
  );
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const pickImages = async (fromCamera: boolean) => {
    if (requireLogin("Đăng nhập để tải ảnh lên")) return;
    try {
      if (fromCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          showToast("Cần cấp quyền máy ảnh để chụp ảnh trực tiếp", "error");
          return;
        }
        const res = await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          quality: 0.85,
        });
        if (res.canceled || res.assets.length === 0) return;
        setUploading(true);
        const uploaded = await uploadMediaAsset(res.assets[0]);
        setMediaUrls((prev) => [...prev, uploaded.url]);
        showToast("Đã tải ảnh lên máy chủ", "ok");
      } else {
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsMultipleSelection: true,
          selectionLimit: 8,
          quality: 0.85,
        });
        if (res.canceled || res.assets.length === 0) return;
        setUploading(true);
        const uploaded = await Promise.all(
          res.assets.map((asset) => uploadMediaAsset(asset)),
        );
        setMediaUrls((prev) => [...prev, ...uploaded.map((u) => u.url)]);
        showToast(`Đã tải ${uploaded.length} ảnh lên máy chủ`, "ok");
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể tải ảnh lên",
        "error",
      );
    } finally {
      setUploading(false);
    }
  };

  const addQuickTag = (tag: string) => {
    triggerHaptic("light");
    setTags((prev) => {
      const parts = prev.split(/\s+/).filter(Boolean);
      if (parts.includes(tag)) return prev;
      return [...parts, tag].join(" ");
    });
  };

  const handlePublish = async () => {
    if (requireLogin("Đăng nhập để đăng bài viết")) return;
    if (!content.trim() && mediaUrls.length === 0) {
      showToast("Vui lòng nhập nội dung hoặc thêm ít nhất 1 ảnh", "error");
      return;
    }
    setSubmitting(true);
    try {
      const created = await api.createPost({
        content: content.trim(),
        groupName,
        tags: tags.trim(),
        mediaUrls,
      });
      bumpFeedRevision();
      showToast(
        created.status === "approved"
          ? "Đã đăng bài viết lên Bảng tin!"
          : "Đã đăng bài, đang chờ cán bộ duyệt.",
        "ok",
      );
      router.back();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể đăng bài viết",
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
          Tạo bài viết mới
        </Text>
        <AppButton
          title="Đăng bài"
          variant="blue"
          size="sm"
          loading={submitting}
          disabled={uploading}
          onPress={() => void handlePublish()}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Author Row */}
        <View style={styles.authorRow}>
          <Avatar
            name={user?.fullName || "Đoàn viên"}
            src={user?.avatarUrl}
            size={44}
            bg={colors.blue}
          />
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 15,
                color: colors.ink,
              }}
            >
              {user ? user.fullName : "Khách (cần đăng nhập)"}
            </Text>
            <Text
              style={{
                fontFamily: FONTS.regular,
                fontSize: 12.5,
                color: colors.mut,
              }}
            >
              {user?.unionUnit || "Đăng nhập để chia sẻ lên Cộng đồng"}
            </Text>
          </View>
        </View>

        {/* Group Selector */}
        <View style={{ marginBottom: 12 }}>
          <Text
            style={{
              fontFamily: FONTS.bold,
              fontSize: 12.5,
              color: colors.mut,
              marginBottom: 6,
            }}
          >
            ĐĂNG VÀO NHÓM
          </Text>
          <ChipBar
            items={COMMUNITY_GROUPS}
            selected={groupName}
            onSelect={setGroupName}
            accent="blue"
          />
        </View>

        {/* Editor */}
        <View
          style={[
            styles.editorBox,
            { backgroundColor: colors.card, borderColor: colors.line },
          ]}
        >
          <TextInput
            multiline
            maxLength={2000}
            value={content}
            onChangeText={setContent}
            placeholder="Chia sẻ hoạt động công đoàn, sự kiện CĐCS, khoảnh khắc đáng nhớ của bạn..."
            placeholderTextColor={colors.mut}
            textAlignVertical="top"
            style={[styles.editor, { color: colors.ink }]}
          />
          <Text
            style={{
              fontFamily: FONTS.medium,
              fontSize: 11.5,
              color: colors.mut,
              textAlign: "right",
            }}
          >
            {content.length}/2000
          </Text>
        </View>

        {/* Quick Hashtags */}
        <View style={{ marginTop: 12 }}>
          <Text
            style={{
              fontFamily: FONTS.bold,
              fontSize: 12.5,
              color: colors.mut,
              marginBottom: 6,
            }}
          >
            HASHTAG GỢI Ý
          </Text>
          <View style={styles.hashWrap}>
            {QUICK_HASHTAGS.map((h) => (
              <Pressable
                key={h}
                onPress={() => addQuickTag(h)}
                style={[
                  styles.hashChip,
                  { backgroundColor: colors.blueSoft },
                ]}
              >
                <Text
                  style={{
                    fontFamily: FONTS.semibold,
                    fontSize: 12.5,
                    color: colors.blueText,
                  }}
                >
                  {h}
                </Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={tags}
            onChangeText={setTags}
            placeholder="#HoatDongCongDoan #ChamLoDoanVien..."
            placeholderTextColor={colors.mut}
            style={[
              styles.tagInput,
              {
                backgroundColor: colors.card,
                borderColor: colors.line,
                color: colors.blueText,
              },
            ]}
          />
        </View>

        {/* Media Picker Buttons */}
        <View style={styles.mediaActions}>
          <AppButton
            title={uploading ? "Đang tải ảnh..." : "Chọn nhiều ảnh"}
            variant="outline"
            icon={<ImagePlus size={17} color={colors.blue} />}
            loading={uploading}
            onPress={() => void pickImages(false)}
            style={{ flex: 1 }}
          />
          {Platform.OS !== "web" && (
            <AppButton
              title="Chụp ảnh"
              variant="outline"
              icon={<Camera size={17} color={colors.red} />}
              disabled={uploading}
              onPress={() => void pickImages(true)}
              style={{ flex: 1 }}
            />
          )}
        </View>

        {uploading && (
          <View style={styles.uploadHint}>
            <ActivityIndicator size="small" color={colors.blue} />
            <Text
              style={{
                fontFamily: FONTS.medium,
                fontSize: 13,
                color: colors.blueText,
              }}
            >
              Đang tải hình ảnh lên PostgreSQL...
            </Text>
          </View>
        )}

        {/* Live Facebook-style Preview Grid + Thumbnails */}
        {mediaUrls.length > 0 && (
          <View
            style={[
              styles.previewCard,
              { backgroundColor: colors.card, borderColor: colors.line },
            ]}
          >
            <View style={styles.previewHead}>
              <Text
                style={{
                  fontFamily: FONTS.bold,
                  fontSize: 13,
                  color: colors.ink,
                }}
              >
                Xem trước lưới ảnh ({mediaUrls.length} ảnh)
              </Text>
              <Pressable onPress={() => setMediaUrls([])}>
                <Text
                  style={{
                    fontFamily: FONTS.semibold,
                    fontSize: 12.5,
                    color: colors.redText,
                  }}
                >
                  Xóa tất cả
                </Text>
              </Pressable>
            </View>
            <PhotoGrid urls={mediaUrls} />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbRow}
            >
              {mediaUrls.map((u, idx) => (
                <View key={`${u}-${idx}`} style={styles.thumb}>
                  <Image
                    source={{ uri: resolveAssetUrl(u) }}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                  />
                  <Pressable
                    onPress={() =>
                      setMediaUrls((prev) => prev.filter((_, i) => i !== idx))
                    }
                    style={styles.thumbRm}
                  >
                    <X size={12} color="#fff" />
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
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
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  editorBox: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: 12,
    minHeight: 140,
  },
  editor: {
    flex: 1,
    minHeight: 110,
    fontFamily: FONTS.regular,
    fontSize: 15.5,
    lineHeight: 22,
  },
  hashWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  hashChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  tagInput: {
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    height: 42,
    fontFamily: FONTS.semibold,
    fontSize: 14,
  },
  mediaActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  uploadHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  previewCard: {
    marginTop: 14,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    overflow: "hidden",
  },
  previewHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  thumbRow: {
    padding: 10,
    gap: 8,
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
  },
  thumbRm: {
    position: "absolute",
    top: 3,
    right: 3,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "rgba(0,0,0,0.72)",
    alignItems: "center",
    justifyContent: "center",
  },
});

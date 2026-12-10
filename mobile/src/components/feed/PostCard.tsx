import { Heart, MessageCircle, Pin, Share2, Trash2 } from "../ui/icons";
import React from "react";
import { Pressable, Share, StyleSheet, Text, View } from "react-native";
import type { CommunityPostDto } from "../../api/client";
import { triggerHaptic, usePortal } from "../../context/PortalContext";
import { FONTS, RADIUS } from "../../theme/tokens";
import { Avatar, Card, Tag } from "../ui/Primitives";
import { PhotoGrid } from "./PhotoGrid";

export function PostCard({
  post,
  canDelete,
  onToggleLike,
  onOpenComments,
  onDelete,
}: {
  post: CommunityPostDto;
  canDelete: boolean;
  onToggleLike: (post: CommunityPostDto) => void;
  onOpenComments: (post: CommunityPostDto) => void;
  onDelete: (post: CommunityPostDto) => void;
}) {
  const { colors } = usePortal();
  const hashtags = (post.tags || "")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${post.authorName} (${post.groupName}): ${post.content}\n— Công đoàn phường Sài Gòn`,
      });
    } catch {
      // user cancelled share
    }
  };

  return (
    <Card
      padded={false}
      elevated
      style={[
        styles.card,
        post.pinned && { borderColor: colors.red, borderWidth: 1.8 },
      ]}
    >
      {post.pinned && (
        <View style={[styles.pinStrip, { backgroundColor: colors.redSoft }]}>
          <Pin size={13} color={colors.redText} />
          <Text
            style={{
              color: colors.redText,
              fontFamily: FONTS.bold,
              fontSize: 12,
            }}
          >
            Bài viết ghim từ Ban Chấp hành
          </Text>
        </View>
      )}

      <View style={styles.header}>
        <Avatar
          name={post.authorName}
          src={post.authorAvatar}
          size={42}
          bg={colors.blue}
        />
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 14.5,
                color: colors.ink,
              }}
            >
              {post.authorName}
            </Text>
            {post.status === "pending" && <Tag label="Chờ duyệt" tone="gold" />}
          </View>
          <Text
            style={{
              fontFamily: FONTS.regular,
              fontSize: 12,
              color: colors.mut,
              marginTop: 1,
            }}
            numberOfLines={1}
          >
            {post.authorUnit} • {post.timeLabel}
          </Text>
        </View>

        {canDelete && (
          <Pressable
            onPress={() => onDelete(post)}
            hitSlop={10}
            style={[styles.delBtn, { backgroundColor: colors.soft }]}
            accessibilityLabel="Xóa bài viết"
          >
            <Trash2 size={15} color={colors.mut} />
          </Pressable>
        )}
      </View>

      {post.groupName && post.groupName !== "Tất cả hoạt động" && (
        <View style={{ paddingHorizontal: 14, paddingBottom: 6 }}>
          <Tag label={post.groupName} tone="blue" />
        </View>
      )}

      {post.content ? (
        <Text
          style={{
            paddingHorizontal: 14,
            paddingBottom: 10,
            fontFamily: FONTS.regular,
            fontSize: 14.5,
            lineHeight: 21.5,
            color: colors.ink,
          }}
        >
          {post.content}
        </Text>
      ) : null}

      {hashtags.length > 0 && (
        <View style={styles.tagRow}>
          {hashtags.map((tag, i) => (
            <Text
              key={`${tag}-${i}`}
              style={{
                fontFamily: FONTS.semibold,
                fontSize: 12.5,
                color: colors.blueText,
              }}
            >
              {tag.startsWith("#") ? tag : `#${tag}`}
            </Text>
          ))}
        </View>
      )}

      {post.imgs.length > 0 && <PhotoGrid urls={post.imgs} />}

      <View style={[styles.actions, { borderTopColor: colors.line }]}>
        <Pressable
          onPress={() => {
            triggerHaptic("light");
            onToggleLike(post);
          }}
          style={styles.actBtn}
        >
          <Heart
            size={18}
            color={post.liked ? colors.red : colors.mut}
            fill={post.liked ? colors.red : "none"}
          />
          <Text
            style={{
              fontFamily: FONTS.semibold,
              fontSize: 13,
              color: post.liked ? colors.red : colors.mut,
            }}
          >
            {post.likes > 0 ? `Thích (${post.likes})` : "Thích"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onOpenComments(post)}
          style={styles.actBtn}
        >
          <MessageCircle size={18} color={colors.mut} />
          <Text
            style={{
              fontFamily: FONTS.semibold,
              fontSize: 13,
              color: colors.mut,
            }}
          >
            {post.comments.length > 0
              ? `Bình luận (${post.comments.length})`
              : "Bình luận"}
          </Text>
        </Pressable>

        <Pressable onPress={() => void handleShare()} style={styles.actBtn}>
          <Share2 size={18} color={colors.mut} />
          <Text
            style={{
              fontFamily: FONTS.semibold,
              fontSize: 13,
              color: colors.mut,
            }}
          >
            Chia sẻ
          </Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  pinStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 8,
  },
  delBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  actions: {
    flexDirection: "row",
    borderTopWidth: 1,
    marginTop: 4,
  },
  actBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 44,
    borderRadius: RADIUS.sm,
  },
});

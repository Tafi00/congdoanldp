import { Send } from "../ui/icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { PostCommentDto } from "../../api/client";
import { usePortal } from "../../context/PortalContext";
import { FONTS, RADIUS } from "../../theme/tokens";
import { BottomSheetModal } from "../ui/BottomSheetModal";
import { Avatar } from "../ui/Primitives";

export function CommentSheet({
  visible,
  onClose,
  title,
  comments,
  onSubmitComment,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  comments: PostCommentDto[];
  onSubmitComment: (content: string) => Promise<void>;
}) {
  const { colors, user, requireLogin } = usePortal();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (requireLogin("Đăng nhập để bình luận")) return;
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      await onSubmitComment(trimmed);
      setText("");
    } finally {
      setSending(false);
    }
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title={title}
      subtitle={`${comments.length} bình luận`}
      footer={
        <View style={styles.inputRow}>
          <Avatar
            name={user?.fullName || "ĐV"}
            src={user?.avatarUrl}
            size={34}
            bg={colors.blue}
          />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={
              user ? "Viết bình luận..." : "Đăng nhập để tham gia bình luận..."
            }
            placeholderTextColor={colors.mut}
            returnKeyType="send"
            onSubmitEditing={() => void handleSend()}
            style={[
              styles.input,
              {
                backgroundColor: colors.soft,
                borderColor: colors.line,
                color: colors.ink,
              },
            ]}
          />
          <Pressable
            onPress={() => void handleSend()}
            disabled={sending || !text.trim()}
            style={[
              styles.sendBtn,
              {
                backgroundColor: colors.blue,
                opacity: sending || !text.trim() ? 0.5 : 1,
              },
            ]}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Send size={16} color="#fff" />
            )}
          </Pressable>
        </View>
      }
    >
      {comments.length === 0 ? (
        <View style={{ paddingVertical: 28, alignItems: "center" }}>
          <Text
            style={{
              fontFamily: FONTS.semibold,
              fontSize: 14,
              color: colors.mut,
            }}
          >
            Chưa có bình luận nào. Hãy là người đầu tiên!
          </Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {comments.map((c) => (
            <View key={c.id} style={styles.cmtRow}>
              <Avatar
                name={c.authorName}
                src={c.authorAvatar}
                size={34}
                bg={colors.blue}
              />
              <View
                style={[styles.cmtBubble, { backgroundColor: colors.soft }]}
              >
                <View style={styles.cmtHead}>
                  <Text
                    style={{
                      fontFamily: FONTS.bold,
                      fontSize: 13.5,
                      color: colors.ink,
                    }}
                  >
                    {c.authorName}
                  </Text>
                  <Text
                    style={{
                      fontFamily: FONTS.regular,
                      fontSize: 11.5,
                      color: colors.mut,
                    }}
                  >
                    {c.timeLabel}
                  </Text>
                </View>
                <Text
                  style={{
                    fontFamily: FONTS.regular,
                    fontSize: 14,
                    color: colors.ink,
                    lineHeight: 20,
                    marginTop: 2,
                  }}
                >
                  {c.content}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  cmtRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  cmtBubble: {
    flex: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  cmtHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: {
    flex: 1,
    minHeight: 40,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontFamily: FONTS.regular,
    fontSize: 14,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});

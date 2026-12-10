import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { RotateCcw, Send, X } from "../src/components/ui/icons";
import React, { useEffect, useRef, useState } from "react";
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
import { triggerHaptic, usePortal } from "../src/context/PortalContext";
import { AI_SUGGESTIONS } from "../src/data/constants";
import { FONTS, RADIUS } from "../src/theme/tokens";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const AI_HEAD = require("../assets/ai-head.webp");

export default function AiChatScreen() {
  const { colors, aiMessages, aiLoading, sendAiQuestion, resetAiChat } =
    usePortal();
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState("");
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 80);
    return () => clearTimeout(t);
  }, [aiMessages.length, aiLoading]);

  const handleSend = (preset?: string) => {
    const q = (preset ?? input).trim();
    if (!q || aiLoading) return;
    triggerHaptic("light");
    if (!preset) setInput("");
    void sendAiQuestion(q);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <LinearGradient
        colors={[colors.blueDark, colors.blue]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: Math.max(insets.top + 8, 16) }]}
      >
        <Image source={AI_HEAD} style={styles.mascot} contentFit="cover" />
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Trợ lý AI Công đoàn</Text>
          <Text style={styles.sub}>
            Tra cứu trực tiếp dữ liệu pháp luật & hoạt động phường Sài Gòn
          </Text>
        </View>
        <Pressable
          onPress={resetAiChat}
          style={styles.headBtn}
          accessibilityLabel="Làm mới cuộc trò chuyện"
        >
          <RotateCcw size={18} color="#fff" />
        </Pressable>
        <Pressable
          onPress={() => router.back()}
          style={styles.headBtn}
          accessibilityLabel="Đóng"
        >
          <X size={20} color="#fff" />
        </Pressable>
      </LinearGradient>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.messages}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {aiMessages.map((m) => {
          const isUser = m.role === "user";
          return (
            <View
              key={m.id}
              style={[
                styles.msgRow,
                isUser ? styles.msgRowUser : styles.msgRowAi,
              ]}
            >
              {!isUser && (
                <Image
                  source={AI_HEAD}
                  style={styles.bubbleAv}
                  contentFit="cover"
                />
              )}
              <View
                style={[
                  styles.bubble,
                  isUser
                    ? { backgroundColor: colors.blue, borderBottomRightRadius: 4 }
                    : {
                        backgroundColor: colors.card,
                        borderColor: colors.line,
                        borderWidth: 1,
                        borderBottomLeftRadius: 4,
                      },
                ]}
              >
                <Text
                  style={{
                    fontFamily: FONTS.regular,
                    fontSize: 14.5,
                    lineHeight: 21,
                    color: isUser ? "#ffffff" : colors.ink,
                  }}
                >
                  {m.text.split(/(\*\*[^*]+\*\*)/g).map((seg, idx) =>
                    seg.startsWith("**") && seg.endsWith("**") ? (
                      <Text key={idx} style={{ fontFamily: FONTS.bold }}>
                        {seg.slice(2, -2)}
                      </Text>
                    ) : (
                      seg
                    ),
                  )}
                </Text>
                <Text
                  style={{
                    fontFamily: FONTS.regular,
                    fontSize: 11,
                    color: isUser ? "rgba(255,255,255,0.75)" : colors.mut,
                    marginTop: 4,
                    textAlign: isUser ? "right" : "left",
                  }}
                >
                  {m.time}
                </Text>
              </View>
            </View>
          );
        })}

        {aiLoading && (
          <View style={[styles.msgRow, styles.msgRowAi]}>
            <Image
              source={AI_HEAD}
              style={styles.bubbleAv}
              contentFit="cover"
            />
            <View
              style={[
                styles.bubble,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.line,
                  borderWidth: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                },
              ]}
            >
              <ActivityIndicator size="small" color={colors.blue} />
              <Text
                style={{
                  fontFamily: FONTS.medium,
                  fontSize: 13.5,
                  color: colors.mut,
                }}
              >
                Đang tra cứu dữ liệu Công đoàn...
              </Text>
            </View>
          </View>
        )}

        <View style={{ marginTop: 8 }}>
          <Text
            style={{
              fontFamily: FONTS.bold,
              fontSize: 12.5,
              color: colors.mut,
              marginBottom: 8,
            }}
          >
            Gợi ý câu hỏi nhanh:
          </Text>
          <View style={styles.suggWrap}>
            {AI_SUGGESTIONS.map((s) => (
              <Pressable
                key={s}
                onPress={() => handleSend(s)}
                style={[
                  styles.suggPill,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.line,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: FONTS.semibold,
                    fontSize: 13,
                    color: colors.blueText,
                  }}
                >
                  {s}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.composerBar,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.line,
            paddingBottom: Math.max(insets.bottom + 8, 12),
          },
        ]}
      >
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Nhập câu hỏi của bạn..."
          placeholderTextColor={colors.mut}
          returnKeyType="send"
          onSubmitEditing={() => handleSend()}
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
          onPress={() => handleSend()}
          disabled={aiLoading || !input.trim()}
          style={[
            styles.sendBtn,
            {
              backgroundColor: colors.blue,
              opacity: aiLoading || !input.trim() ? 0.5 : 1,
            },
          ]}
        >
          <Send size={18} color="#fff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  mascot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.65)",
  },
  title: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 16.5,
  },
  sub: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: FONTS.regular,
    fontSize: 12,
    marginTop: 1,
  },
  headBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  messages: {
    padding: 14,
    gap: 12,
  },
  msgRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  msgRowUser: {
    justifyContent: "flex-end",
  },
  msgRowAi: {
    justifyContent: "flex-start",
  },
  bubbleAv: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  bubble: {
    maxWidth: "82%",
    borderRadius: RADIUS.md,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  suggWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  suggPill: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  composerBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontFamily: FONTS.regular,
    fontSize: 15,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});

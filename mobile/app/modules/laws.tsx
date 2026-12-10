import { ChevronDown, ChevronUp, Scale, Search, Send } from "../../src/components/ui/icons";
import React, { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  api,
  type LawDocDto,
  type LawQaDto,
  type MyLawQuestionDto,
} from "../../src/api/client";
import { BottomSheetModal } from "../../src/components/ui/BottomSheetModal";
import { ModuleHeader } from "../../src/components/ui/ModuleHeader";
import {
  AppButton,
  Card,
  ChipBar,
  FormField,
  LoadingList,
  SectionHeader,
  Tag,
} from "../../src/components/ui/Primitives";
import { usePortal } from "../../src/context/PortalContext";
import { LAW_CATS } from "../../src/data/constants";
import { FONTS, RADIUS } from "../../src/theme/tokens";

export default function LawsScreen() {
  const { colors, requireLogin, showToast } = usePortal();
  const [laws, setLaws] = useState<LawDocDto[]>([]);
  const [qas, setQas] = useState<LawQaDto[]>([]);
  const [myQuestions, setMyQuestions] = useState<MyLawQuestionDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [query, setQuery] = useState("");
  const [openQaId, setOpenQaId] = useState<string | null>(null);
  const [askOpen, setAskOpen] = useState(false);
  const [category, setCategory] = useState(LAW_CATS[0]);
  const [question, setQuestion] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await api.getLaws();
      setLaws(res.laws);
      setQas(res.qas);
      setMyQuestions(res.myQuestions);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải dữ liệu", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleSubmit = async () => {
    if (requireLogin("Đăng nhập để gửi câu hỏi tới luật sư Công đoàn")) return;
    if (question.trim().length < 8) {
      showToast("Vui lòng mô tả câu hỏi cụ thể hơn", "error");
      return;
    }
    setSubmitting(true);
    try {
      const created = await api.createLawQuestion({
        category,
        question: question.trim(),
        anonymous,
      });
      setMyQuestions((prev) => [created, ...prev]);
      setAskOpen(false);
      setQuestion("");
      showToast("Đã gửi câu hỏi tư vấn pháp luật!", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể gửi câu hỏi", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const qLower = query.trim().toLowerCase();
  const filteredQas = qLower
    ? qas.filter(
        (item) =>
          item.q.toLowerCase().includes(qLower) ||
          item.a.toLowerCase().includes(qLower) ||
          item.cite.toLowerCase().includes(qLower) ||
          item.k.toLowerCase().includes(qLower),
      )
    : qas;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ModuleHeader
        title="Tư vấn pháp luật"
        subtitle="Tra cứu BLLĐ, BHXH & hỏi luật sư"
        right={
          <AppButton
            title="Đặt câu hỏi"
            size="sm"
            variant="soft"
            onPress={() => {
              if (requireLogin("Đăng nhập để đặt câu hỏi pháp luật")) return;
              setAskOpen(true);
            }}
          />
        }
      />

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.red} />
        }
        contentContainerStyle={styles.body}
      >
        {/* Search Box */}
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.card, borderColor: colors.line },
          ]}
        >
          <Search size={18} color={colors.mut} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Tìm: tăng ca, thai sản, BHXH, thử việc, sa thải..."
            placeholderTextColor={colors.mut}
            style={[styles.searchInput, { color: colors.ink }]}
          />
        </View>

        {loading ? (
          <LoadingList count={3} />
        ) : (
          <>
            {/* Law Documents */}
            {laws.length > 0 && (
              <View style={{ marginBottom: 16 }}>
                <SectionHeader title="Hệ thống văn bản luật chính" />
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 10 }}
                >
                  {laws.map((ld, idx) => (
                    <Card key={`${ld.n}-${idx}`} style={{ width: 230 }}>
                      <Tag label={ld.k} tone="red" style={{ marginBottom: 6 }} />
                      <Text
                        style={{
                          fontFamily: FONTS.bold,
                          fontSize: 14,
                          color: colors.ink,
                        }}
                      >
                        {ld.n}
                      </Text>
                      <Text
                        style={{
                          fontFamily: FONTS.regular,
                          fontSize: 12,
                          color: colors.mut,
                          marginTop: 4,
                        }}
                      >
                        {ld.doc}
                      </Text>
                      <Text
                        style={{
                          fontFamily: FONTS.semibold,
                          fontSize: 11.5,
                          color: colors.ok,
                          marginTop: 6,
                        }}
                      >
                        • {ld.st}
                      </Text>
                    </Card>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* FAQ Accordion */}
            <SectionHeader
              title={`Hỏi đáp thường gặp (${filteredQas.length})`}
              subtitle="Chạm vào câu hỏi để xem căn cứ pháp lý"
            />
            <View style={{ gap: 8, marginBottom: 18 }}>
              {filteredQas.map((qa) => {
                const open = openQaId === qa.id;
                return (
                  <Card key={qa.id} padded={false}>
                    <Pressable
                      onPress={() => setOpenQaId(open ? null : qa.id)}
                      style={styles.qaHead}
                    >
                      <View style={{ flex: 1, gap: 4 }}>
                        <Tag label={qa.k} tone="blue" />
                        <Text
                          style={{
                            fontFamily: FONTS.bold,
                            fontSize: 14.5,
                            color: colors.ink,
                            lineHeight: 20,
                          }}
                        >
                          {qa.q}
                        </Text>
                      </View>
                      {open ? (
                        <ChevronUp size={18} color={colors.mut} />
                      ) : (
                        <ChevronDown size={18} color={colors.mut} />
                      )}
                    </Pressable>
                    {open && (
                      <View
                        style={[
                          styles.qaBody,
                          { borderTopColor: colors.line },
                        ]}
                      >
                        <Text
                          style={{
                            fontFamily: FONTS.regular,
                            fontSize: 14,
                            color: colors.ink,
                            lineHeight: 21,
                          }}
                        >
                          {qa.a}
                        </Text>
                        <View style={styles.citeRow}>
                          <Scale size={14} color={colors.redText} />
                          <Text
                            style={{
                              fontFamily: FONTS.bold,
                              fontSize: 12.5,
                              color: colors.redText,
                              flex: 1,
                            }}
                          >
                            {qa.cite}
                          </Text>
                        </View>
                      </View>
                    )}
                  </Card>
                );
              })}
            </View>

            {/* My Law Questions */}
            {myQuestions.length > 0 && (
              <View style={{ gap: 8 }}>
                <SectionHeader title="Câu hỏi đã gửi của tôi" />
                {myQuestions.map((mq) => (
                  <Card key={mq.id}>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        marginBottom: 6,
                      }}
                    >
                      <Tag label={mq.category} tone="neutral" />
                      <Tag
                        label={mq.s}
                        tone={mq.k === "ok" ? "ok" : "gold"}
                      />
                    </View>
                    <Text
                      style={{
                        fontFamily: FONTS.bold,
                        fontSize: 14,
                        color: colors.ink,
                      }}
                    >
                      {mq.q}
                    </Text>
                    {mq.answer ? (
                      <Text
                        style={{
                          fontFamily: FONTS.regular,
                          fontSize: 13.5,
                          color: colors.blueText,
                          marginTop: 6,
                        }}
                      >
                        Trả lời: {mq.answer}
                      </Text>
                    ) : null}
                  </Card>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <BottomSheetModal
        visible={askOpen}
        onClose={() => setAskOpen(false)}
        title="Gửi câu hỏi tư vấn pháp luật"
        subtitle="Luật sư & Ban Chính sách Pháp luật Công đoàn phản hồi trong 24–48h"
        footer={
          <AppButton
            title="Gửi câu hỏi"
            icon={<Send size={15} color="#fff" />}
            loading={submitting}
            onPress={() => void handleSubmit()}
            fullWidth
          />
        }
      >
        <Text
          style={{
            fontFamily: FONTS.semibold,
            fontSize: 13,
            color: colors.ink,
            marginBottom: 6,
          }}
        >
          Chủ đề pháp luật
        </Text>
        <ChipBar
          items={LAW_CATS}
          selected={category}
          onSelect={setCategory}
          accent="red"
          style={{ marginBottom: 12 }}
        />
        <FormField
          label="Nội dung cần tư vấn *"
          value={question}
          onChangeText={setQuestion}
          multiline
          placeholder="Trình bày tình huống cụ thể (hợp đồng, lương, chế độ BHXH...)"
        />
        <View style={styles.anonRow}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: FONTS.bold, fontSize: 14, color: colors.ink }}>
              Gửi ẩn danh
            </Text>
            <Text style={{ fontFamily: FONTS.regular, fontSize: 12, color: colors.mut }}>
              Ẩn tên và đơn vị làm việc của bạn
            </Text>
          </View>
          <Switch value={anonymous} onValueChange={setAnonymous} />
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { padding: 14, paddingBottom: 32 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 46,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 14.5,
  },
  qaHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
  },
  qaBody: {
    padding: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  citeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  anonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
  },
});

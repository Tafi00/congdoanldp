import { CheckCircle2, Send } from "../../src/components/ui/icons";
import React, { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { api, type SurveyDto } from "../../src/api/client";
import { ModuleHeader } from "../../src/components/ui/ModuleHeader";
import {
  AppButton,
  Card,
  ChipBar,
  FormField,
  ProgressBar,
  SectionHeader,
} from "../../src/components/ui/Primitives";
import { triggerHaptic, usePortal } from "../../src/context/PortalContext";
import { FONTS, RADIUS } from "../../src/theme/tokens";

const FEEDBACK_KINDS = [
  "Chế độ lương & thưởng",
  "Môi trường & an toàn lao động",
  "Đề xuất hoạt động Công đoàn",
  "Phản ánh khác",
];

export default function FeedbackScreen() {
  const { colors, user, showToast } = usePortal();
  const [survey, setSurvey] = useState<SurveyDto | null>(null);
  const [votingIdx, setVotingIdx] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [kind, setKind] = useState(FEEDBACK_KINDS[0]);
  const [content, setContent] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastCode, setLastCode] = useState("");

  const loadSurvey = useCallback(async () => {
    try {
      const res = await api.getActiveSurvey();
      setSurvey(res.survey);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void loadSurvey();
  }, [loadSurvey]);

  const handleVote = async (idx: number) => {
    if (!survey || votingIdx !== null) return;
    triggerHaptic("medium");
    setVotingIdx(idx);
    try {
      const updated = await api.voteSurvey(
        survey.id,
        idx,
        user?.id || "mobile-guest",
      );
      setSurvey(updated);
      showToast("Đã ghi nhận bình chọn khảo sát!", "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể bình chọn", "error");
    } finally {
      setVotingIdx(null);
    }
  };

  const handleSubmit = async () => {
    if (content.trim().length < 10) {
      showToast("Vui lòng mô tả nội dung phản ánh chi tiết hơn", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitFeedback({
        kind,
        content: content.trim(),
        anonymous,
      });
      setLastCode(res.code);
      setContent("");
      showToast(`Đã tiếp nhận phản ánh! Mã: ${res.code}`, "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể gửi phản ánh", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ModuleHeader
        title="Phản ánh & Khảo sát"
        subtitle="Lắng nghe ý kiến người lao động (hỗ trợ ẩn danh)"
      />
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await loadSurvey();
              setRefreshing(false);
            }}
            tintColor={colors.red}
          />
        }
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
      >
        {/* Live Active Survey */}
        {survey && (
          <Card elevated style={{ marginBottom: 16 }}>
            <SectionHeader
              title="Khảo sát ý kiến nhanh"
              subtitle={`${survey.total} lượt bình chọn`}
            />
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 15,
                color: colors.ink,
                marginBottom: 12,
                lineHeight: 21,
              }}
            >
              {survey.question}
            </Text>
            <View style={{ gap: 10 }}>
              {survey.options.map((opt, idx) => {
                const count = survey.counts[idx] ?? 0;
                const pct =
                  survey.total > 0
                    ? Math.round((count / survey.total) * 100)
                    : 0;
                const selected = survey.userVote === idx;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => void handleVote(idx)}
                    style={[
                      styles.pollOpt,
                      {
                        borderColor: selected ? colors.red : colors.line,
                        backgroundColor: selected ? colors.redSoft : colors.soft,
                      },
                    ]}
                  >
                    <View style={styles.pollHead}>
                      <Text
                        style={{
                          flex: 1,
                          fontFamily: selected ? FONTS.bold : FONTS.semibold,
                          fontSize: 13.5,
                          color: selected ? colors.redText : colors.ink,
                        }}
                      >
                        {opt}
                      </Text>
                      <Text
                        style={{
                          fontFamily: FONTS.extrabold,
                          fontSize: 13,
                          color: selected ? colors.redText : colors.mut,
                        }}
                      >
                        {pct}% ({count})
                      </Text>
                    </View>
                    <ProgressBar
                      value={count}
                      max={Math.max(1, survey.total)}
                      color={selected ? colors.red : colors.blue}
                    />
                  </Pressable>
                );
              })}
            </View>
          </Card>
        )}

        {/* Feedback Form */}
        <Card elevated>
          <SectionHeader
            title="Gửi phản ánh / Kiến nghị"
            subtitle="Chuyển trực tiếp tới Ban Chấp hành Công đoàn phường"
          />

          {lastCode ? (
            <View
              style={[
                styles.okBanner,
                { backgroundColor: colors.okSoft, borderColor: colors.ok },
              ]}
            >
              <CheckCircle2 size={18} color={colors.ok} />
              <Text
                style={{
                  flex: 1,
                  fontFamily: FONTS.bold,
                  fontSize: 13,
                  color: colors.ok,
                }}
              >
                Đã ghi nhận phản ánh mã {lastCode}. Ban Chấp hành sẽ xử lý và phản
                hồi sớm nhất.
              </Text>
            </View>
          ) : null}

          <Text
            style={{
              fontFamily: FONTS.semibold,
              fontSize: 13,
              color: colors.ink,
              marginBottom: 6,
            }}
          >
            Nhóm vấn đề
          </Text>
          <ChipBar
            items={FEEDBACK_KINDS}
            selected={kind}
            onSelect={setKind}
            accent="red"
            style={{ marginBottom: 12 }}
          />

          <FormField
            label="Nội dung phản ánh / Đề xuất *"
            value={content}
            onChangeText={setContent}
            multiline
            placeholder="Mô tả sự việc, địa điểm, đề xuất giải quyết..."
          />

          <View style={styles.anonRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.bold, fontSize: 14, color: colors.ink }}>
                Gửi ẩn danh bảo mật
              </Text>
              <Text style={{ fontFamily: FONTS.regular, fontSize: 12, color: colors.mut }}>
                Danh tính của bạn được bảo vệ hoàn toàn
              </Text>
            </View>
            <Switch value={anonymous} onValueChange={setAnonymous} />
          </View>

          <AppButton
            title="Gửi phản ánh ngay"
            size="lg"
            icon={<Send size={15} color="#fff" />}
            loading={submitting}
            onPress={() => void handleSubmit()}
            fullWidth
            style={{ marginTop: 10 }}
          />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { padding: 14, paddingBottom: 36 },
  pollOpt: {
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    padding: 11,
    gap: 8,
  },
  pollHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  okBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    marginBottom: 12,
  },
  anonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
  },
});

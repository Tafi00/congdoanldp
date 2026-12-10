import { Calendar, GraduationCap } from "../../src/components/ui/icons";
import React, { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  api,
  type CourseDto,
  type MyCourseDto,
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
import { COURSE_CATS, vnd } from "../../src/data/constants";
import { FONTS, RADIUS } from "../../src/theme/tokens";

export default function CoursesScreen() {
  const { colors, user, requireLogin, showToast } = usePortal();
  const [courses, setCourses] = useState<CourseDto[]>([]);
  const [myCourses, setMyCourses] = useState<MyCourseDto[]>([]);
  const [cat, setCat] = useState("Tất cả");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selected, setSelected] = useState<CourseDto | null>(null);
  const [schedule, setSchedule] = useState("");
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await api.getCourses();
      setCourses(res.courses);
      setMyCourses(res.myCourses);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải khóa học", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openReg = (c: CourseDto) => {
    if (requireLogin("Đăng nhập để đăng ký khóa học chứng chỉ")) return;
    setSelected(c);
    setSchedule(c.sch[0] || "Tối T2-T4-T6");
    setFullName(user?.fullName || "");
    setPhone(user?.phone || "");
    setNote("");
  };

  const handleRegister = async () => {
    if (!selected) return;
    if (!fullName.trim() || !phone.trim()) {
      showToast("Vui lòng nhập họ tên và số điện thoại", "error");
      return;
    }
    setSaving(true);
    try {
      const created = await api.registerCourse(selected.id, {
        schedule,
        fullName: fullName.trim(),
        phone: phone.trim(),
        note: note.trim(),
      });
      setMyCourses((prev) => [created, ...prev]);
      setSelected(null);
      showToast(`Đăng ký thành công! Mã lớp: ${created.code}`, "ok");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể đăng ký", "error");
    } finally {
      setSaving(false);
    }
  };

  const filtered = cat === "Tất cả" ? courses : courses.filter((c) => c.c === cat);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ModuleHeader
        title="Đăng ký học chứng chỉ"
        subtitle="Chương trình đào tạo giảm học phí cho đoàn viên"
      />
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await loadData();
              setRefreshing(false);
            }}
            tintColor={colors.red}
          />
        }
        contentContainerStyle={styles.body}
      >
        {myCourses.length > 0 && (
          <View style={{ marginBottom: 16, gap: 8 }}>
            <SectionHeader title={`Khóa học của tôi (${myCourses.length})`} />
            {myCourses.map((mc) => (
              <Card key={mc.id} style={{ borderColor: colors.ok }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ fontFamily: FONTS.bold, fontSize: 14.5, color: colors.ink, flex: 1 }}>
                    {mc.courseName}
                  </Text>
                  <Tag label={mc.status} tone="ok" />
                </View>
                <Text style={{ fontFamily: FONTS.medium, fontSize: 12.5, color: colors.mut, marginTop: 4 }}>
                  Mã {mc.code} • Lịch: {mc.sch}
                </Text>
              </Card>
            ))}
          </View>
        )}

        <ChipBar
          items={COURSE_CATS}
          selected={cat}
          onSelect={setCat}
          accent="red"
          style={{ marginBottom: 14 }}
        />

        {loading ? (
          <LoadingList count={3} />
        ) : (
          <View style={{ gap: 12 }}>
            {filtered.map((c) => {
              const memberFee = Math.round(c.fee * (1 - c.off / 100));
              return (
                <Card key={c.id} elevated>
                  <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                    <Tag label={c.c} tone="blue" />
                    <Tag label={`Giảm ${c.off}% đoàn viên`} tone="red" />
                  </View>
                  <Text style={{ fontFamily: FONTS.extrabold, fontSize: 16, color: colors.ink }}>
                    {c.n}
                  </Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 }}>
                    <GraduationCap size={15} color={colors.mut} />
                    <Text style={{ fontFamily: FONTS.regular, fontSize: 13, color: colors.mut }}>
                      {c.cert} • {c.dur}
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 }}>
                    <Calendar size={15} color={colors.mut} />
                    <Text style={{ fontFamily: FONTS.regular, fontSize: 13, color: colors.mut }}>
                      Khai giảng: {c.st} • Còn {c.seat} chỗ
                    </Text>
                  </View>

                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 12,
                      paddingTop: 10,
                      borderTopWidth: 1,
                      borderTopColor: colors.line,
                    }}
                  >
                    <View>
                      <Text style={{ fontFamily: FONTS.extrabold, fontSize: 17, color: colors.redText }}>
                        {vnd(memberFee)}
                      </Text>
                      <Text
                        style={{
                          fontFamily: FONTS.regular,
                          fontSize: 12,
                          color: colors.mut,
                          textDecorationLine: "line-through",
                        }}
                      >
                        Học phí gốc: {vnd(c.fee)}
                      </Text>
                    </View>
                    <AppButton title="Đăng ký học" size="sm" onPress={() => openReg(c)} />
                  </View>
                </Card>
              );
            })}
          </View>
        )}
      </ScrollView>

      <BottomSheetModal
        visible={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.n || "Đăng ký khóa học"}
        subtitle={selected ? `Khai giảng ${selected.st} • Giảm ${selected.off}% cho đoàn viên` : undefined}
        footer={
          <AppButton
            title="Xác nhận đăng ký lớp học"
            loading={saving}
            onPress={() => void handleRegister()}
            fullWidth
          />
        }
      >
        {selected && (
          <>
            <Text style={{ fontFamily: FONTS.semibold, fontSize: 13, color: colors.ink, marginBottom: 8 }}>
              Chọn lịch học phù hợp
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
              {selected.sch.map((sc) => {
                const active = schedule === sc;
                return (
                  <Pressable
                    key={sc}
                    onPress={() => setSchedule(sc)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: RADIUS.sm,
                      borderWidth: 1,
                      borderColor: active ? colors.red : colors.line,
                      backgroundColor: active ? colors.redSoft : colors.soft,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: FONTS.bold,
                        fontSize: 13,
                        color: active ? colors.redText : colors.ink,
                      }}
                    >
                      {sc}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <FormField label="Họ và tên học viên *" value={fullName} onChangeText={setFullName} />
            <FormField label="Số điện thoại *" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <FormField label="Ghi chú thêm" value={note} onChangeText={setNote} placeholder="Nhu cầu xuất hóa đơn / lớp cơ bản..." />
          </>
        )}
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { padding: 14, paddingBottom: 32 },
});

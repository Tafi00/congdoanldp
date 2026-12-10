import { CheckCircle2, Clock } from "../ui/icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { api, type ServiceDto } from "../../api/client";
import { triggerHaptic, usePortal } from "../../context/PortalContext";
import { getNextFiveDays, SERVICE_TIME_SLOTS } from "../../data/constants";
import { FONTS, RADIUS } from "../../theme/tokens";
import { BottomSheetModal } from "../ui/BottomSheetModal";
import { AppButton, Card, FormField } from "../ui/Primitives";

export function ServiceBookingSheet({
  service,
  onClose,
}: {
  service: ServiceDto | null;
  onClose: () => void;
}) {
  const { colors, requireLogin, showToast } = usePortal();
  const days = getNextFiveDays();
  const [selectedDay, setSelectedDay] = useState(days[0].iso);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<{
    code: string;
    serviceName: string;
    day: string;
    slot: string;
  } | null>(null);

  useEffect(() => {
    if (!service) {
      setConfirmed(null);
      setSelectedSlot("");
      setNote("");
      return;
    }
    setLoadingSlots(true);
    setSelectedSlot("");
    void api
      .getBookedSlots(service.id, selectedDay)
      .then((res) => setBookedSlots(res.bookedSlots))
      .catch(() => setBookedSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [service, selectedDay]);

  const handleBook = async () => {
    if (!service) return;
    if (requireLogin("Đăng nhập để đặt lịch dịch vụ")) {
      onClose();
      return;
    }
    if (!selectedSlot) {
      showToast("Vui lòng chọn khung giờ phù hợp", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.bookService(service.id, {
        bookingDate: selectedDay,
        timeSlot: selectedSlot,
        note: note.trim(),
      });
      setConfirmed(res);
      showToast(`Đặt lịch thành công! Mã: ${res.code}`, "ok");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể đặt lịch",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BottomSheetModal
      visible={Boolean(service)}
      onClose={onClose}
      title={service ? service.n : "Đặt lịch dịch vụ"}
      subtitle={service ? `${service.c} • ${service.g}` : undefined}
      footer={
        confirmed ? (
          <AppButton title="Hoàn tất" onPress={onClose} fullWidth />
        ) : (
          <AppButton
            title={
              selectedSlot
                ? `Xác nhận đặt lịch lúc ${selectedSlot}`
                : "Chọn khung giờ để đặt lịch"
            }
            variant="blue"
            disabled={!selectedSlot}
            loading={submitting}
            onPress={() => void handleBook()}
            fullWidth
          />
        )
      }
    >
      {confirmed ? (
        <Card
          style={{
            backgroundColor: colors.okSoft,
            borderColor: colors.ok,
            alignItems: "center",
            paddingVertical: 20,
            gap: 8,
          }}
        >
          <CheckCircle2 size={42} color={colors.ok} />
          <Text
            style={{
              fontFamily: FONTS.extrabold,
              fontSize: 17,
              color: colors.ok,
            }}
          >
            Đặt lịch thành công!
          </Text>
          <Text
            style={{
              fontFamily: FONTS.bold,
              fontSize: 15,
              color: colors.ink,
            }}
          >
            Mã lịch hẹn: {confirmed.code}
          </Text>
          <Text
            style={{
              fontFamily: FONTS.regular,
              fontSize: 13.5,
              color: colors.mut,
              textAlign: "center",
            }}
          >
            {confirmed.serviceName} • {confirmed.slot} ngày {confirmed.day}
          </Text>
        </Card>
      ) : (
        <>
          <Text
            style={{
              fontFamily: FONTS.bold,
              fontSize: 13,
              color: colors.ink,
              marginBottom: 8,
            }}
          >
            1. Chọn ngày hẹn
          </Text>
          <View style={styles.daysRow}>
            {days.map((d) => {
              const active = d.iso === selectedDay;
              return (
                <Pressable
                  key={d.iso}
                  onPress={() => {
                    triggerHaptic("light");
                    setSelectedDay(d.iso);
                  }}
                  style={[
                    styles.dayBtn,
                    {
                      backgroundColor: active ? colors.blue : colors.soft,
                      borderColor: active ? colors.blue : colors.line,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: FONTS.medium,
                      fontSize: 11,
                      color: active ? "rgba(255,255,255,0.88)" : colors.mut,
                    }}
                  >
                    {d.weekday}
                  </Text>
                  <Text
                    style={{
                      fontFamily: FONTS.extrabold,
                      fontSize: 14,
                      color: active ? "#ffffff" : colors.ink,
                      marginTop: 2,
                    }}
                  >
                    {d.dayNum}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 16,
              marginBottom: 8,
            }}
          >
            <Text
              style={{
                fontFamily: FONTS.bold,
                fontSize: 13,
                color: colors.ink,
              }}
            >
              2. Chọn khung giờ trống
            </Text>
            {loadingSlots && <ActivityIndicator size="small" color={colors.blue} />}
          </View>

          <View style={styles.slotsGrid}>
            {SERVICE_TIME_SLOTS.map((slot) => {
              const booked = bookedSlots.includes(slot);
              const active = selectedSlot === slot;
              return (
                <Pressable
                  key={slot}
                  disabled={booked}
                  onPress={() => {
                    triggerHaptic("light");
                    setSelectedSlot(slot);
                  }}
                  style={[
                    styles.slotBtn,
                    {
                      backgroundColor: active
                        ? colors.blue
                        : booked
                          ? colors.soft
                          : colors.card,
                      borderColor: active ? colors.blue : colors.line,
                      opacity: booked ? 0.45 : 1,
                    },
                  ]}
                >
                  <Clock
                    size={13}
                    color={active ? "#ffffff" : colors.mut}
                  />
                  <Text
                    style={{
                      fontFamily: FONTS.bold,
                      fontSize: 13.5,
                      color: active ? "#ffffff" : colors.ink,
                      textDecorationLine: booked ? "line-through" : "none",
                    }}
                  >
                    {slot}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <FormField
            label="3. Ghi chú thêm (tuỳ chọn)"
            value={note}
            onChangeText={setNote}
            placeholder="Yêu cầu cụ thể hoặc số điện thoại liên hệ lại..."
            style={{ marginTop: 14 }}
          />
        </>
      )}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  daysRow: {
    flexDirection: "row",
    gap: 6,
  },
  dayBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingVertical: 9,
    alignItems: "center",
  },
  slotsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  slotBtn: {
    width: "31%",
    minHeight: 42,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
});

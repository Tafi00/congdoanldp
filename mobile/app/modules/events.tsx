import { MapPin } from "../../src/components/ui/icons";
import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { api, type EventDto } from "../../src/api/client";
import { ModuleHeader } from "../../src/components/ui/ModuleHeader";
import {
  AppButton,
  Card,
  DateBadge,
  LoadingList,
  ProgressBar,
} from "../../src/components/ui/Primitives";
import { usePortal } from "../../src/context/PortalContext";
import { FONTS } from "../../src/theme/tokens";

export default function EventsScreen() {
  const { colors, setEvents: setGlobalEvents, requireLogin, showToast } = usePortal();
  const [events, setEvents] = useState<EventDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await api.getEvents();
      setEvents(res.items);
      setGlobalEvents(res.items);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải sự kiện", "error");
    } finally {
      setLoading(false);
    }
  }, [setGlobalEvents, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleToggle = async (id: string) => {
    if (requireLogin("Đăng nhập để đăng ký sự kiện")) return;
    setBusyId(id);
    try {
      const res = await api.toggleEventRegister(id);
      const updater = (prev: EventDto[]) =>
        prev.map((e) =>
          e.id === id ? { ...e, registered: res.registered, reg: res.reg } : e,
        );
      setEvents(updater);
      setGlobalEvents(updater);
      showToast(
        res.registered ? "Đã đăng ký tham gia sự kiện!" : "Đã hủy đăng ký",
        res.registered ? "ok" : "default",
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể thao tác", "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ModuleHeader
        title="Sự kiện Công đoàn"
        subtitle="Đăng ký tham gia trực tuyến & cập nhật chỗ trống"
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
        {loading ? (
          <LoadingList count={3} />
        ) : (
          <View style={{ gap: 12 }}>
            {events.map((ev) => (
              <Card key={ev.id} elevated>
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <DateBadge month={ev.m} day={ev.d} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FONTS.extrabold, fontSize: 15.5, color: colors.ink }}>
                      {ev.t}
                    </Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: 4 }}>
                      <MapPin size={14} color={colors.mut} />
                      <Text style={{ fontFamily: FONTS.regular, fontSize: 13, color: colors.mut, flex: 1 }}>
                        {ev.w} • {ev.at}
                      </Text>
                    </View>
                    <View style={{ marginTop: 10 }}>
                      <ProgressBar value={ev.reg} max={ev.cap} />
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginTop: 8,
                        }}
                      >
                        <Text style={{ fontFamily: FONTS.semibold, fontSize: 12.5, color: colors.mut }}>
                          {ev.reg} / {ev.cap} đoàn viên
                        </Text>
                        <AppButton
                          title={ev.registered ? "Đã đăng ký" : "Đăng ký tham gia"}
                          variant={ev.registered ? "outline" : "primary"}
                          size="sm"
                          loading={busyId === ev.id}
                          onPress={() => void handleToggle(ev.id)}
                        />
                      </View>
                    </View>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { padding: 14, paddingBottom: 32 },
});

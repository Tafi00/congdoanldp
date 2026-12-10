import * as WebBrowser from "expo-web-browser";
import { Building2, ExternalLink, MapPin, Phone, Users } from "../../src/components/ui/icons";
import React from "react";
import { Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { ModuleHeader } from "../../src/components/ui/ModuleHeader";
import {
  AppButton,
  Avatar,
  Card,
  SectionHeader,
  Tag,
} from "../../src/components/ui/Primitives";
import { usePortal } from "../../src/context/PortalContext";
import { FB_URL } from "../../src/data/constants";
import { FONTS } from "../../src/theme/tokens";

export default function AboutScreen() {
  const { colors, bch, unionUnits } = usePortal();
  const totalMembers = unionUnits.reduce((acc, u) => acc + u.memberCount, 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ModuleHeader
        title="Giới thiệu Công đoàn phường"
        subtitle="Ban Chấp hành, mạng lưới CĐCS & thông tin liên hệ"
      />
      <ScrollView contentContainerStyle={styles.body}>
        <Card elevated style={{ marginBottom: 16 }}>
          <Tag label="TỔ CHỨC CHÍNH TRỊ – XÃ HỘI" tone="red" style={{ marginBottom: 8 }} />
          <Text style={{ fontFamily: FONTS.extrabold, fontSize: 18, color: colors.ink }}>
            Công đoàn phường Sài Gòn
          </Text>
          <Text
            style={{
              fontFamily: FONTS.regular,
              fontSize: 14,
              color: colors.mut,
              lineHeight: 21,
              marginTop: 6,
            }}
          >
            Đại diện, chăm lo và bảo vệ quyền, lợi ích hợp pháp, chính đáng của
            đoàn viên và người lao động trên địa bàn phường Sài Gòn — kết nối
            trực tuyến giữa Ban Chấp hành, các Công đoàn cơ sở và doanh nghiệp
            đồng hành.
          </Text>
          <View style={styles.metaRow}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Building2 size={15} color={colors.red} />
              <Text style={{ fontFamily: FONTS.bold, fontSize: 13.5, color: colors.ink }}>
                {unionUnits.length} CĐCS trực thuộc
              </Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Users size={15} color={colors.blue} />
              <Text style={{ fontFamily: FONTS.bold, fontSize: 13.5, color: colors.ink }}>
                {totalMembers.toLocaleString("vi-VN")} đoàn viên
              </Text>
            </View>
          </View>
        </Card>

        {/* Executive Board */}
        {bch.length > 0 && (
          <View style={{ marginBottom: 16 }}>
            <SectionHeader title="Ban Chấp hành Công đoàn phường" />
            <View style={{ gap: 8 }}>
              {bch.map((member) => (
                <Card key={member.id}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                    <Avatar name={member.fullName} size={44} bg={colors.red} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: FONTS.bold, fontSize: 15, color: colors.ink }}>
                        {member.fullName}
                      </Text>
                      <Text style={{ fontFamily: FONTS.medium, fontSize: 13, color: colors.mut }}>
                        {member.position}
                      </Text>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          </View>
        )}

        {/* CĐCS Directory */}
        {unionUnits.length > 0 && (
          <View style={{ marginBottom: 16 }}>
            <SectionHeader title="Danh sách Công đoàn cơ sở (CĐCS)" />
            <View style={{ gap: 8 }}>
              {unionUnits.map((u) => (
                <Card key={u.id}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ fontFamily: FONTS.bold, fontSize: 14.5, color: colors.ink, flex: 1 }}>
                      {u.name}
                    </Text>
                    <Tag label={`${u.memberCount} ĐV`} tone="blue" />
                  </View>
                  <Text style={{ fontFamily: FONTS.regular, fontSize: 12.5, color: colors.mut, marginTop: 4 }}>
                    Chủ tịch CĐCS: {u.chairName} • Khu vực: {u.area}
                  </Text>
                </Card>
              ))}
            </View>
          </View>
        )}

        {/* Contact */}
        <Card>
          <SectionHeader title="Liên hệ trực tiếp" />
          <View style={{ gap: 8, marginBottom: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <MapPin size={16} color={colors.red} />
              <Text style={{ fontFamily: FONTS.regular, fontSize: 13.5, color: colors.ink, flex: 1 }}>
                Trụ sở UBND & Công đoàn phường Sài Gòn, Quận 1, TP.HCM
              </Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Phone size={16} color={colors.red} />
              <Text style={{ fontFamily: FONTS.semibold, fontSize: 13.5, color: colors.ink }}>
                Đường dây nóng: (028) 3822 1900
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <AppButton
              title="Gọi đường dây nóng"
              variant="outline"
              size="sm"
              icon={<Phone size={14} color={colors.red} />}
              onPress={() => void Linking.openURL("tel:02838221900")}
              style={{ flex: 1 }}
            />
            <AppButton
              title="Mở Fanpage"
              variant="blue"
              size="sm"
              icon={<ExternalLink size={14} color="#fff" />}
              onPress={() => void WebBrowser.openBrowserAsync(FB_URL)}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { padding: 14, paddingBottom: 36 },
  metaRow: {
    flexDirection: "row",
    gap: 16,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(128,128,128,0.2)",
  },
});

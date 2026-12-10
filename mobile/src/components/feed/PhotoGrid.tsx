import { Image } from "expo-image";
import { ChevronLeft, ChevronRight, X } from "../ui/icons";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { resolveAssetUrl } from "../../api/client";
import { FONTS, RADIUS } from "../../theme/tokens";

export function PhotoGrid({
  urls,
  rounded = false,
}: {
  urls: string[];
  rounded?: boolean;
}) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const resolved = urls.map((u) => resolveAssetUrl(u)).filter(Boolean);
  if (resolved.length === 0) return null;

  const extra = Math.max(0, resolved.length - 5);
  const shown = resolved.slice(0, 5);
  const radiusStyle = rounded ? { borderRadius: RADIUS.md, overflow: "hidden" as const } : null;

  const renderTile = (uri: string, index: number, style: object, overlayCount = 0) => (
    <Pressable
      key={`${uri}-${index}`}
      onPress={() => setViewerIndex(index)}
      style={[styles.tile, style]}
    >
      <Image
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={150}
      />
      {overlayCount > 0 ? (
        <View style={styles.moreOverlay}>
          <Text style={styles.moreText}>+{overlayCount}</Text>
        </View>
      ) : null}
    </Pressable>
  );

  return (
    <>
      <View style={[styles.wrap, radiusStyle]}>
        {shown.length === 1 &&
          renderTile(shown[0], 0, { width: "100%", aspectRatio: 16 / 10 })}

        {shown.length === 2 && (
          <View style={styles.row2}>
            {renderTile(shown[0], 0, { flex: 1, height: 220 })}
            {renderTile(shown[1], 1, { flex: 1, height: 220 })}
          </View>
        )}

        {shown.length === 3 && (
          <View style={styles.row2}>
            {renderTile(shown[0], 0, { flex: 1.5, height: 240 })}
            <View style={styles.col2}>
              {renderTile(shown[1], 1, { flex: 1 })}
              {renderTile(shown[2], 2, { flex: 1 })}
            </View>
          </View>
        )}

        {shown.length === 4 && (
          <View style={styles.grid4}>
            <View style={styles.row2}>
              {renderTile(shown[0], 0, { flex: 1, height: 155 })}
              {renderTile(shown[1], 1, { flex: 1, height: 155 })}
            </View>
            <View style={styles.row2}>
              {renderTile(shown[2], 2, { flex: 1, height: 155 })}
              {renderTile(shown[3], 3, { flex: 1, height: 155 })}
            </View>
          </View>
        )}

        {shown.length === 5 && (
          <View style={styles.grid4}>
            <View style={styles.row2}>
              {renderTile(shown[0], 0, { flex: 1, height: 170 })}
              {renderTile(shown[1], 1, { flex: 1, height: 170 })}
            </View>
            <View style={styles.row2}>
              {renderTile(shown[2], 2, { flex: 1, height: 120 })}
              {renderTile(shown[3], 3, { flex: 1, height: 120 })}
              {renderTile(shown[4], 4, { flex: 1, height: 120 }, extra)}
            </View>
          </View>
        )}
      </View>

      <Modal
        visible={viewerIndex !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerIndex(null)}
        statusBarTranslucent
      >
        <View style={styles.lightbox}>
          <View
            style={[
              styles.lbTop,
              { paddingTop: Math.max(insets.top + 10, 20) },
            ]}
          >
            <Text style={styles.lbCounter}>
              {(viewerIndex ?? 0) + 1} / {resolved.length}
            </Text>
            <Pressable
              onPress={() => setViewerIndex(null)}
              style={styles.lbBtn}
              hitSlop={10}
            >
              <X size={22} color="#fff" />
            </Pressable>
          </View>

          {viewerIndex !== null && (
            <Image
              source={{ uri: resolved[viewerIndex] }}
              style={{ width, height: height * 0.72 }}
              contentFit="contain"
              transition={120}
            />
          )}

          {resolved.length > 1 && viewerIndex !== null && (
            <View
              style={[
                styles.lbNav,
                { paddingBottom: Math.max(insets.bottom + 14, 24) },
              ]}
            >
              <Pressable
                disabled={viewerIndex === 0}
                onPress={() => setViewerIndex((i) => Math.max(0, (i ?? 0) - 1))}
                style={[styles.lbBtn, viewerIndex === 0 && { opacity: 0.35 }]}
              >
                <ChevronLeft size={24} color="#fff" />
              </Pressable>
              <Pressable
                disabled={viewerIndex >= resolved.length - 1}
                onPress={() =>
                  setViewerIndex((i) =>
                    Math.min(resolved.length - 1, (i ?? 0) + 1),
                  )
                }
                style={[
                  styles.lbBtn,
                  viewerIndex >= resolved.length - 1 && { opacity: 0.35 },
                ]}
              >
                <ChevronRight size={24} color="#fff" />
              </Pressable>
            </View>
          )}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
  },
  tile: {
    backgroundColor: "#1d2027",
    overflow: "hidden",
    position: "relative",
  },
  row2: {
    flexDirection: "row",
    gap: 3,
  },
  col2: {
    flex: 1,
    gap: 3,
    height: 240,
  },
  grid4: {
    gap: 3,
  },
  moreOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(0,0,0,0.52)",
    alignItems: "center",
    justifyContent: "center",
  },
  moreText: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 26,
  },
  lightbox: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.95)",
    justifyContent: "space-between",
    alignItems: "center",
  },
  lbTop: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
  },
  lbCounter: {
    color: "#ffffff",
    fontFamily: FONTS.semibold,
    fontSize: 15,
  },
  lbBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  lbNav: {
    flexDirection: "row",
    gap: 24,
  },
});

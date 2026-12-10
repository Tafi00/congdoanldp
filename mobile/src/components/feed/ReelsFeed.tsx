import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useVideoPlayer, VideoView } from "expo-video";
import {
  Heart,
  MessageCircle,
  Play,
  Share2,
  Trash2,
  Volume2,
  VolumeX,
} from "../ui/icons";
import React, { useCallback, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  Share,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { resolveAssetUrl, type CommunityReelDto } from "../../api/client";
import { triggerHaptic, usePortal } from "../../context/PortalContext";
import { FONTS, RADIUS } from "../../theme/tokens";
import { Avatar, EmptyState } from "../ui/Primitives";

function ReelVideoLayer({
  uri,
  active,
  muted,
}: {
  uri: string;
  active: boolean;
  muted: boolean;
}) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.muted = muted;
    if (active) p.play();
  });

  React.useEffect(() => {
    player.muted = muted;
  }, [player, muted]);

  React.useEffect(() => {
    if (active) {
      player.play();
    } else {
      player.pause();
    }
  }, [player, active]);

  return (
    <VideoView
      player={player}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      nativeControls={false}
    />
  );
}

function ReelItemCard({
  reel,
  height,
  active,
  canDelete,
  onToggleLike,
  onOpenComments,
  onDelete,
}: {
  reel: CommunityReelDto;
  height: number;
  active: boolean;
  canDelete: boolean;
  onToggleLike: (r: CommunityReelDto) => void;
  onOpenComments: (r: CommunityReelDto) => void;
  onDelete: (r: CommunityReelDto) => void;
}) {
  const { colors } = usePortal();
  const [muted, setMuted] = useState(false);
  const mediaUri = resolveAssetUrl(reel.mediaUrl);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${reel.authorName}: ${reel.caption} ${reel.hashtag}\n— Công đoàn phường Sài Gòn`,
      });
    } catch {
      // cancelled
    }
  };

  return (
    <View style={[styles.reelBox, { height }]}>
      {reel.isVideo && mediaUri ? (
        <ReelVideoLayer uri={mediaUri} active={active} muted={muted} />
      ) : (
        <Image
          source={{ uri: mediaUri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
        />
      )}

      <LinearGradient
        colors={["rgba(0,0,0,0.35)", "transparent", "rgba(0,0,0,0.86)"]}
        locations={[0, 0.42, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Top Tag */}
      <View style={styles.topMeta}>
        <View style={styles.typePill}>
          <Play size={11} color="#fff" fill="#fff" />
          <Text style={styles.typeTxt}>
            {reel.isVideo ? `Video • ${reel.durationLabel}` : "Ảnh ngắn"}
          </Text>
        </View>
        {reel.isVideo && (
          <Pressable
            onPress={() => setMuted((m) => !m)}
            style={styles.muteBtn}
          >
            {muted ? (
              <VolumeX size={18} color="#fff" />
            ) : (
              <Volume2 size={18} color="#fff" />
            )}
          </Pressable>
        )}
      </View>

      {/* Right Action Rail */}
      <View style={styles.rail}>
        <Avatar
          name={reel.authorName}
          src={reel.authorAvatar}
          size={42}
          bg={colors.blue}
        />

        <Pressable
          onPress={() => {
            triggerHaptic("medium");
            onToggleLike(reel);
          }}
          style={styles.railBtn}
        >
          <View style={styles.railCircle}>
            <Heart
              size={22}
              color={reel.liked ? "#ff4d6d" : "#ffffff"}
              fill={reel.liked ? "#ff4d6d" : "none"}
            />
          </View>
          <Text style={styles.railCount}>{reel.likes}</Text>
        </Pressable>

        <Pressable
          onPress={() => onOpenComments(reel)}
          style={styles.railBtn}
        >
          <View style={styles.railCircle}>
            <MessageCircle size={22} color="#ffffff" />
          </View>
          <Text style={styles.railCount}>{reel.comments.length}</Text>
        </Pressable>

        <Pressable onPress={() => void handleShare()} style={styles.railBtn}>
          <View style={styles.railCircle}>
            <Share2 size={20} color="#ffffff" />
          </View>
          <Text style={styles.railCount}>Chia sẻ</Text>
        </Pressable>

        {canDelete && (
          <Pressable onPress={() => onDelete(reel)} style={styles.railBtn}>
            <View style={styles.railCircle}>
              <Trash2 size={18} color="#ff8a9a" />
            </View>
          </Pressable>
        )}
      </View>

      {/* Bottom Info */}
      <View style={styles.bottomInfo}>
        <View style={styles.groupPill}>
          <Text style={styles.groupTxt}>{reel.groupName}</Text>
        </View>
        <Text style={styles.authorTxt}>
          {reel.authorName} • {reel.authorUnit}
        </Text>
        <Text style={styles.captionTxt} numberOfLines={3}>
          {reel.caption}
        </Text>
        {reel.hashtag ? (
          <Text style={styles.hashTxt}>{reel.hashtag}</Text>
        ) : null}
      </View>
    </View>
  );
}

export function ReelsFeed({
  reels,
  currentUserId,
  isOfficer,
  onToggleLike,
  onOpenComments,
  onDelete,
  onCreateReel,
}: {
  reels: CommunityReelDto[];
  currentUserId?: string;
  isOfficer: boolean;
  onToggleLike: (r: CommunityReelDto) => void;
  onOpenComments: (r: CommunityReelDto) => void;
  onDelete: (r: CommunityReelDto) => void;
  onCreateReel: () => void;
}) {
  const { height } = useWindowDimensions();
  const cardHeight = Math.max(460, Math.min(height - 230, 620));
  const [activeId, setActiveId] = useState<string | null>(reels[0]?.id ?? null);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ item: unknown }> }) => {
      const first = viewableItems[0]?.item as CommunityReelDto | undefined;
      if (first?.id) setActiveId(first.id);
    },
  ).current;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 65 }).current;

  const renderItem = useCallback(
    ({ item }: { item: CommunityReelDto }) => (
      <ReelItemCard
        reel={item}
        height={cardHeight}
        active={item.id === activeId}
        canDelete={
          isOfficer || Boolean(currentUserId && item.userId === currentUserId)
        }
        onToggleLike={onToggleLike}
        onOpenComments={onOpenComments}
        onDelete={onDelete}
      />
    ),
    [cardHeight, activeId, isOfficer, currentUserId, onToggleLike, onOpenComments, onDelete],
  );

  if (reels.length === 0) {
    return (
      <View style={{ padding: 14 }}>
        <EmptyState
          icon={<Play size={24} color="#0b3d91" />}
          title="Chưa có Video & Ảnh ngắn"
          subtitle="Hãy chia sẻ những khoảnh khắc hoạt động công đoàn đầu tiên!"
          actionTitle="Đăng Video/Ảnh ngay"
          onAction={onCreateReel}
        />
      </View>
    );
  }

  return (
    <FlatList
      data={reels}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      pagingEnabled
      snapToInterval={cardHeight + 12}
      decelerationRate="fast"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 24, gap: 12 }}
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={viewabilityConfig}
    />
  );
}

const styles = StyleSheet.create({
  reelBox: {
    borderRadius: RADIUS.lg,
    overflow: "hidden",
    backgroundColor: "#0d0f14",
    position: "relative",
  },
  topMeta: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  typePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0,0,0,0.48)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  typeTxt: {
    color: "#ffffff",
    fontFamily: FONTS.semibold,
    fontSize: 12,
  },
  muteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.48)",
    alignItems: "center",
    justifyContent: "center",
  },
  rail: {
    position: "absolute",
    right: 12,
    bottom: 20,
    alignItems: "center",
    gap: 14,
  },
  railBtn: {
    alignItems: "center",
    gap: 3,
  },
  railCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.42)",
    alignItems: "center",
    justifyContent: "center",
  },
  railCount: {
    color: "#ffffff",
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  bottomInfo: {
    position: "absolute",
    left: 14,
    right: 76,
    bottom: 18,
    gap: 5,
  },
  groupPill: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(11,61,145,0.88)",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  groupTxt: {
    color: "#ffffff",
    fontFamily: FONTS.semibold,
    fontSize: 11.5,
  },
  authorTxt: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 14.5,
  },
  captionTxt: {
    color: "rgba(255,255,255,0.92)",
    fontFamily: FONTS.regular,
    fontSize: 13.5,
    lineHeight: 19,
  },
  hashTxt: {
    color: "#ffd45c",
    fontFamily: FONTS.semibold,
    fontSize: 12.5,
  },
});

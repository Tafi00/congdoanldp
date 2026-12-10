import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import {
  Bell,
  CheckCheck,
  Film,
  FileText,
  ImagePlus,
  Pin,
  Plus,
} from "../../src/components/ui/icons";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  api,
  type CommunityPostDto,
  type CommunityReelDto,
} from "../../src/api/client";
import { CommentSheet } from "../../src/components/feed/CommentSheet";
import { PostCard } from "../../src/components/feed/PostCard";
import { ReelsFeed } from "../../src/components/feed/ReelsFeed";
import { PortalIcon } from "../../src/components/ui/PortalIcon";
import {
  AppButton,
  Avatar,
  Card,
  ChipBar,
  EmptyState,
  LoadingList,
} from "../../src/components/ui/Primitives";
import { triggerHaptic, usePortal } from "../../src/context/PortalContext";
import { COMMUNITY_GROUPS } from "../../src/data/constants";
import { FONTS, RADIUS } from "../../src/theme/tokens";

type CommunityMode = "posts" | "reels" | "noti";

export default function CommunityScreen() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const {
    colors,
    user,
    pins,
    notifications,
    setNotifications,
    unreadCount,
    requireLogin,
    showToast,
    feedRevision,
  } = usePortal();
  const insets = useSafeAreaInsets();

  const [mode, setMode] = useState<CommunityMode>(
    params.mode === "noti"
      ? "noti"
      : params.mode === "reels"
        ? "reels"
        : "posts",
  );
  const [selectedGroup, setSelectedGroup] = useState(COMMUNITY_GROUPS[0]);
  const [posts, setPosts] = useState<CommunityPostDto[]>([]);
  const [reels, setReels] = useState<CommunityReelDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [activePostCmt, setActivePostCmt] = useState<CommunityPostDto | null>(
    null,
  );
  const [activeReelCmt, setActiveReelCmt] = useState<CommunityReelDto | null>(
    null,
  );

  useEffect(() => {
    if (params.mode === "noti") setMode("noti");
    else if (params.mode === "reels") setMode("reels");
  }, [params.mode]);

  const loadData = useCallback(async () => {
    try {
      const [pRes, rRes, nRes] = await Promise.all([
        api.getPosts(
          selectedGroup === COMMUNITY_GROUPS[0] ? undefined : selectedGroup,
        ),
        api.getReels(),
        api.getNotifications(),
      ]);
      setPosts(pRes.items);
      setReels(rRes.items);
      setNotifications(nRes.items);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể tải bảng tin",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [selectedGroup, setNotifications, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData, feedRevision]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const isOfficer = user?.role === "admin" || user?.role === "officer";

  const handleTogglePostLike = async (post: CommunityPostDto) => {
    if (requireLogin("Đăng nhập để thích bài viết")) return;
    try {
      const res = await api.togglePostLike(post.id);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id ? { ...p, liked: res.liked, likes: res.likes } : p,
        ),
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể thao tác", "error");
    }
  };

  const handleAddPostComment = async (content: string) => {
    if (!activePostCmt) return;
    const created = await api.addPostComment(activePostCmt.id, content);
    setPosts((prev) =>
      prev.map((p) =>
        p.id === activePostCmt.id
          ? { ...p, comments: [...p.comments, created] }
          : p,
      ),
    );
    setActivePostCmt((prev) =>
      prev ? { ...prev, comments: [...prev.comments, created] } : null,
    );
    showToast("Đã gửi bình luận", "ok");
  };

  const confirmDelete = (label: string, onConfirm: () => void) => {
    if (Platform.OS === "web") {
      onConfirm();
      return;
    }
    Alert.alert("Xác nhận xóa", `Bạn có chắc muốn xóa ${label} này?`, [
      { text: "Hủy", style: "cancel" },
      { text: "Xóa", style: "destructive", onPress: onConfirm },
    ]);
  };

  const handleDeletePost = (post: CommunityPostDto) => {
    confirmDelete("bài viết", () => {
      void api
        .deletePost(post.id)
        .then(() => {
          setPosts((prev) => prev.filter((p) => p.id !== post.id));
          showToast("Đã xóa bài viết");
        })
        .catch((err) =>
          showToast(
            err instanceof Error ? err.message : "Không thể xóa bài viết",
            "error",
          ),
        );
    });
  };

  const handleToggleReelLike = async (reel: CommunityReelDto) => {
    if (requireLogin("Đăng nhập để thả tim video")) return;
    try {
      const res = await api.toggleReelLike(reel.id);
      setReels((prev) =>
        prev.map((r) =>
          r.id === reel.id ? { ...r, liked: res.liked, likes: res.likes } : r,
        ),
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể thao tác", "error");
    }
  };

  const handleAddReelComment = async (content: string) => {
    if (!activeReelCmt) return;
    const created = await api.addReelComment(activeReelCmt.id, content);
    setReels((prev) =>
      prev.map((r) =>
        r.id === activeReelCmt.id
          ? { ...r, comments: [...r.comments, created] }
          : r,
      ),
    );
    setActiveReelCmt((prev) =>
      prev ? { ...prev, comments: [...prev.comments, created] } : null,
    );
    showToast("Đã gửi bình luận", "ok");
  };

  const handleDeleteReel = (reel: CommunityReelDto) => {
    confirmDelete("video/ảnh ngắn", () => {
      void api
        .deleteReel(reel.id)
        .then(() => {
          setReels((prev) => prev.filter((r) => r.id !== reel.id));
          showToast("Đã xóa video/ảnh");
        })
        .catch((err) =>
          showToast(
            err instanceof Error ? err.message : "Không thể xóa",
            "error",
          ),
        );
    });
  };

  const handleReadAllNoti = async () => {
    try {
      await api.readAllNotifications();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      showToast("Đã đánh dấu đọc tất cả thông báo", "ok");
    } catch {
      // ignore
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Community Blue Header */}
      <LinearGradient
        colors={[colors.blueDark, colors.blue]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: Math.max(insets.top + 8, 14) }]}
      >
        <View style={styles.headRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headTitle}>Cộng đồng Công đoàn</Text>
            <Text style={styles.headSub}>
              Bảng tin, video ngắn & thông báo đoàn viên
            </Text>
          </View>
          <Pressable
            onPress={() => {
              if (requireLogin("Đăng nhập để đăng bài lên Cộng đồng")) return;
              router.push(
                mode === "reels"
                  ? "/compose-reel"
                  : (`/compose-post?group=${encodeURIComponent(selectedGroup)}` as never),
              );
            }}
            style={styles.createBtn}
          >
            <Plus size={16} color={colors.blueDark} />
            <Text style={[styles.createTxt, { color: colors.blueDark }]}>
              {mode === "reels" ? "Đăng Reel" : "Đăng bài"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.modeTabs}>
          {[
            { id: "posts" as const, label: "Bài viết", icon: FileText, count: 0 },
            { id: "reels" as const, label: "Video & Ảnh", icon: Film, count: 0 },
            { id: "noti" as const, label: "Thông báo", icon: Bell, count: unreadCount },
          ].map((t) => {
            const active = mode === t.id;
            const IconComp = t.icon;
            return (
              <Pressable
                key={t.id}
                onPress={() => {
                  triggerHaptic("light");
                  setMode(t.id);
                }}
                style={[
                  styles.modeTab,
                  active && { backgroundColor: "#ffffff" },
                ]}
              >
                <View style={{ position: "relative" }}>
                  <IconComp
                    size={15}
                    color={active ? colors.blue : "rgba(255,255,255,0.9)"}
                  />
                  {t.count > 0 && (
                    <View
                      style={{
                        position: "absolute",
                        top: -6,
                        right: -8,
                        backgroundColor: colors.red,
                        minWidth: 15,
                        height: 15,
                        borderRadius: 8,
                        paddingHorizontal: 3,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{
                          color: "#fff",
                          fontFamily: FONTS.bold,
                          fontSize: 9,
                        }}
                      >
                        {t.count > 9 ? "9+" : t.count}
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  style={{
                    fontFamily: FONTS.bold,
                    fontSize: 12,
                    color: active ? colors.blue : "#ffffff",
                  }}
                  numberOfLines={1}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </LinearGradient>

      {/* Mode 1: Posts Feed */}
      {mode === "posts" && (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.blue}
            />
          }
          contentContainerStyle={styles.feedContent}
          ListHeaderComponent={
            <View style={{ gap: 12, marginBottom: 12 }}>
              {/* Pinned official bar */}
              {pins[0] && (
                <View
                  style={[styles.pinBar, { backgroundColor: colors.red }]}
                >
                  <Pin size={15} color="#fff" />
                  <Text style={styles.pinBarTxt} numberOfLines={2}>
                    <Text style={{ fontFamily: FONTS.extrabold }}>
                      Thông báo chính thức:{" "}
                    </Text>
                    {pins[0].t}
                  </Text>
                </View>
              )}

              {/* Quick Post Composer Card */}
              <Card elevated>
                <Pressable
                  onPress={() => {
                    if (requireLogin("Đăng nhập để đăng bài viết")) return;
                    router.push(
                      `/compose-post?group=${encodeURIComponent(selectedGroup)}` as never,
                    );
                  }}
                  style={styles.quickComposer}
                >
                  <Avatar
                    name={user?.fullName || "ĐV"}
                    src={user?.avatarUrl}
                    size={40}
                    bg={colors.blue}
                  />
                  <View
                    style={[
                      styles.composerPrompt,
                      { backgroundColor: colors.soft, borderColor: colors.line },
                    ]}
                  >
                    <Text
                      style={{
                        fontFamily: FONTS.regular,
                        fontSize: 13.5,
                        color: colors.mut,
                      }}
                    >
                      Chia sẻ hoạt động công đoàn của bạn...
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.composerImgBtn,
                      { backgroundColor: colors.blueSoft },
                    ]}
                  >
                    <ImagePlus size={19} color={colors.blue} />
                  </View>
                </Pressable>
              </Card>

              {/* Group Chips */}
              <ChipBar
                items={COMMUNITY_GROUPS}
                selected={selectedGroup}
                onSelect={setSelectedGroup}
                accent="blue"
              />

              {loading && posts.length === 0 && <LoadingList count={2} />}
            </View>
          }
          renderItem={({ item }) => (
            <PostCard
              post={item}
              canDelete={isOfficer || Boolean(user && item.userId === user.id)}
              onToggleLike={(p) => void handleTogglePostLike(p)}
              onOpenComments={(p) => setActivePostCmt(p)}
              onDelete={handleDeletePost}
            />
          )}
          ListEmptyComponent={
            !loading ? (
              <EmptyState
                icon={<FileText size={24} color={colors.blue} />}
                title="Chưa có bài viết trong nhóm này"
                subtitle="Hãy là người đầu tiên chia sẻ hoạt động cùng anh chị em đoàn viên!"
                actionTitle="Đăng bài ngay"
                onAction={() => {
                  if (requireLogin("Đăng nhập để đăng bài viết")) return;
                  router.push("/compose-post");
                }}
              />
            ) : undefined
          }
        />
      )}

      {/* Mode 2: Vertical Reels */}
      {mode === "reels" && (
        <View style={{ flex: 1, paddingTop: 12 }}>
          <ReelsFeed
            reels={reels}
            currentUserId={user?.id}
            isOfficer={isOfficer}
            onToggleLike={(r) => void handleToggleReelLike(r)}
            onOpenComments={(r) => setActiveReelCmt(r)}
            onDelete={handleDeleteReel}
            onCreateReel={() => {
              if (requireLogin("Đăng nhập để đăng Video/Ảnh")) return;
              router.push("/compose-reel");
            }}
          />
        </View>
      )}

      {/* Mode 3: Notifications */}
      {mode === "noti" && (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.blue}
            />
          }
          contentContainerStyle={styles.feedContent}
          ListHeaderComponent={
            <View style={styles.notiHead}>
              <Text
                style={{
                  fontFamily: FONTS.extrabold,
                  fontSize: 16,
                  color: colors.ink,
                }}
              >
                Thông báo của bạn
              </Text>
              {unreadCount > 0 && (
                <AppButton
                  title="Đọc tất cả"
                  variant="ghost"
                  size="sm"
                  icon={<CheckCheck size={15} color={colors.blueText} />}
                  onPress={() => void handleReadAllNoti()}
                />
              )}
            </View>
          }
          renderItem={({ item }) => (
            <Card
              style={{
                marginBottom: 8,
                backgroundColor: item.isRead ? colors.card : colors.redSoft,
                borderColor: item.isRead ? colors.line : colors.red,
              }}
            >
              <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
                <View
                  style={[
                    styles.notiIcon,
                    { backgroundColor: colors.blueSoft },
                  ]}
                >
                  <PortalIcon name={item.i} size={18} color={colors.blueText} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontFamily: item.isRead ? FONTS.medium : FONTS.bold,
                      fontSize: 14,
                      color: colors.ink,
                      lineHeight: 20,
                    }}
                  >
                    {item.t}
                  </Text>
                  <Text
                    style={{
                      fontFamily: FONTS.regular,
                      fontSize: 12,
                      color: colors.mut,
                      marginTop: 4,
                    }}
                  >
                    {item.d}
                  </Text>
                </View>
              </View>
            </Card>
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<Bell size={24} color={colors.blue} />}
              title="Chưa có thông báo mới"
              subtitle="Thông báo từ Ban Chấp hành, sự kiện và tương tác bài viết sẽ xuất hiện tại đây."
            />
          }
        />
      )}

      {/* Post Comment Sheet */}
      <CommentSheet
        visible={Boolean(activePostCmt)}
        onClose={() => setActivePostCmt(null)}
        title={`Bình luận • ${activePostCmt?.authorName ?? ""}`}
        comments={activePostCmt?.comments ?? []}
        onSubmitComment={handleAddPostComment}
      />

      {/* Reel Comment Sheet */}
      <CommentSheet
        visible={Boolean(activeReelCmt)}
        onClose={() => setActiveReelCmt(null)}
        title={`Bình luận Video • ${activeReelCmt?.authorName ?? ""}`}
        comments={activeReelCmt?.comments ?? []}
        onSubmitComment={handleAddReelComment}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    gap: 12,
  },
  headRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headTitle: {
    color: "#ffffff",
    fontFamily: FONTS.extrabold,
    fontSize: 18,
  },
  headSub: {
    color: "rgba(255,255,255,0.84)",
    fontFamily: FONTS.regular,
    fontSize: 12,
  },
  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#f2b705",
    paddingHorizontal: 12,
    height: 36,
    borderRadius: RADIUS.pill,
  },
  createTxt: {
    fontFamily: FONTS.extrabold,
    fontSize: 13,
  },
  modeTabs: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.22)",
    borderRadius: RADIUS.sm,
    padding: 3,
    gap: 3,
  },
  modeTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    height: 36,
    borderRadius: 8,
    paddingHorizontal: 6,
  },
  feedContent: {
    padding: 14,
    paddingBottom: 32,
  },
  pinBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  pinBarTxt: {
    flex: 1,
    color: "#ffffff",
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  quickComposer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  composerPrompt: {
    flex: 1,
    height: 40,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    justifyContent: "center",
  },
  composerImgBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  notiHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  notiIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
});

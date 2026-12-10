import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Platform, useColorScheme } from "react-native";
import {
  api,
  hydrateAuthToken,
  setAuthToken,
  type ActivityDto,
  type BchDto,
  type EventDto,
  type GovLinkDto,
  type NotiDto,
  type PinNotice,
  type PortalUser,
  type SponsorDto,
  type UnionUnitDto,
} from "../api/client";
import { DARK_COLORS, LIGHT_COLORS, type ThemeColors } from "../theme/tokens";

export type ThemeMode = "system" | "light" | "dark";

export interface AiChatMessage {
  id: string;
  role: "ai" | "user";
  text: string;
  time: string;
}

export interface ToastState {
  visible: boolean;
  text: string;
  tone: "default" | "ok" | "error";
}

interface PortalContextValue {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDark: boolean;
  colors: ThemeColors;

  user: PortalUser | null;
  setUser: (u: PortalUser | null) => void;
  signInWithSession: (token: string, user: PortalUser) => Promise<void>;
  logout: () => Promise<void>;
  requireLogin: (reason?: string) => boolean;

  loadingBootstrap: boolean;
  pins: PinNotice[];
  highlights: [string, string, string][];
  activities: ActivityDto[];
  govLinks: GovLinkDto[];
  sponsors: SponsorDto[];
  unionUnits: UnionUnitDto[];
  bch: BchDto[];
  events: EventDto[];
  setEvents: React.Dispatch<React.SetStateAction<EventDto[]>>;
  notifications: NotiDto[];
  setNotifications: React.Dispatch<React.SetStateAction<NotiDto[]>>;
  unreadCount: number;
  refreshBootstrap: () => Promise<void>;

  toast: ToastState;
  showToast: (text: string, tone?: "default" | "ok" | "error") => void;

  aiMessages: AiChatMessage[];
  aiLoading: boolean;
  sendAiQuestion: (question: string) => Promise<void>;
  resetAiChat: () => void;

  feedRevision: number;
  bumpFeedRevision: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

const INITIAL_AI_MSG: AiChatMessage = {
  id: "welcome",
  role: "ai",
  text: "Xin chào! Tôi là Trợ lý AI Công đoàn phường Sài Gòn. Bạn có thể hỏi về quyền lợi lao động, BHXH, phúc lợi Mái ấm Công đoàn, sự kiện sắp tới hoặc thủ tục kết nạp đoàn viên.",
  time: "Hiện tại",
};

function nowLabel(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function triggerHaptic(kind: "light" | "medium" | "success" = "light") {
  if (Platform.OS === "web") return;
  try {
    if (kind === "success") {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (kind === "medium") {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // ignore unsupported device haptics
  }
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const isDark =
    themeMode === "dark" || (themeMode === "system" && systemScheme === "dark");
  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;

  const [user, setUser] = useState<PortalUser | null>(null);
  const [loadingBootstrap, setLoadingBootstrap] = useState(true);
  const [pins, setPins] = useState<PinNotice[]>([]);
  const [highlights, setHighlights] = useState<[string, string, string][]>([]);
  const [activities, setActivities] = useState<ActivityDto[]>([]);
  const [govLinks, setGovLinks] = useState<GovLinkDto[]>([]);
  const [sponsors, setSponsors] = useState<SponsorDto[]>([]);
  const [unionUnits, setUnionUnits] = useState<UnionUnitDto[]>([]);
  const [bch, setBch] = useState<BchDto[]>([]);
  const [events, setEvents] = useState<EventDto[]>([]);
  const [notifications, setNotifications] = useState<NotiDto[]>([]);

  const [toast, setToast] = useState<ToastState>({
    visible: false,
    text: "",
    tone: "default",
  });
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>([INITIAL_AI_MSG]);
  const [aiLoading, setAiLoading] = useState(false);
  const [feedRevision, setFeedRevision] = useState(0);

  const showToast = useCallback(
    (text: string, tone: "default" | "ok" | "error" = "default") => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      setToast({ visible: true, text, tone });
      if (tone === "ok") triggerHaptic("success");
      toastTimer.current = setTimeout(() => {
        setToast((prev) => ({ ...prev, visible: false }));
      }, 3000);
    },
    [],
  );

  const refreshBootstrap = useCallback(async () => {
    try {
      await hydrateAuthToken();
      const data = await api.getBootstrap();
      setUser(data.user);
      setPins(data.pins);
      setHighlights(data.highlights);
      setActivities(data.activities);
      setGovLinks(data.govLinks);
      setSponsors(data.sponsors);
      setUnionUnits(data.unionUnits);
      setBch(data.bch);
      setEvents(data.events);
      setNotifications(data.notifications);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể tải dữ liệu máy chủ",
        "error",
      );
    } finally {
      setLoadingBootstrap(false);
    }
  }, [showToast]);

  useEffect(() => {
    void refreshBootstrap();
  }, [refreshBootstrap]);

  const signInWithSession = useCallback(
    async (token: string, nextUser: PortalUser) => {
      await setAuthToken(token);
      setUser(nextUser);
      await refreshBootstrap();
    },
    [refreshBootstrap],
  );

  const logout = useCallback(async () => {
    await setAuthToken(null);
    setUser(null);
    triggerHaptic("light");
    showToast("Đã đăng xuất tài khoản");
    await refreshBootstrap();
  }, [refreshBootstrap, showToast]);

  const requireLogin = useCallback(
    (reason?: string) => {
      if (user) return false;
      showToast(reason || "Vui lòng đăng nhập để sử dụng tính năng này");
      router.push("/auth");
      return true;
    },
    [user, showToast],
  );

  const sendAiQuestion = useCallback(async (question: string) => {
    const q = question.trim();
    if (!q) return;
    const userMsg: AiChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      text: q,
      time: nowLabel(),
    };
    setAiMessages((prev) => [...prev, userMsg]);
    setAiLoading(true);
    try {
      const res = await api.askAi(q);
      setAiMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "ai",
          text: res.answer,
          time: nowLabel(),
        },
      ]);
    } catch (err) {
      setAiMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: "ai",
          text:
            err instanceof Error
              ? err.message
              : "Xin lỗi, hiện chưa thể kết nối trợ lý AI. Bạn vui lòng thử lại sau.",
          time: nowLabel(),
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  }, []);

  const resetAiChat = useCallback(() => {
    setAiMessages([INITIAL_AI_MSG]);
  }, []);

  const bumpFeedRevision = useCallback(() => {
    setFeedRevision((n) => n + 1);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  const value = useMemo<PortalContextValue>(
    () => ({
      themeMode,
      setThemeMode,
      isDark,
      colors,
      user,
      setUser,
      signInWithSession,
      logout,
      requireLogin,
      loadingBootstrap,
      pins,
      highlights,
      activities,
      govLinks,
      sponsors,
      unionUnits,
      bch,
      events,
      setEvents,
      notifications,
      setNotifications,
      unreadCount,
      refreshBootstrap,
      toast,
      showToast,
      aiMessages,
      aiLoading,
      sendAiQuestion,
      resetAiChat,
      feedRevision,
      bumpFeedRevision,
    }),
    [
      themeMode,
      isDark,
      colors,
      user,
      signInWithSession,
      logout,
      requireLogin,
      loadingBootstrap,
      pins,
      highlights,
      activities,
      govLinks,
      sponsors,
      unionUnits,
      bch,
      events,
      notifications,
      unreadCount,
      refreshBootstrap,
      toast,
      showToast,
      aiMessages,
      aiLoading,
      sendAiQuestion,
      resetAiChat,
      feedRevision,
      bumpFeedRevision,
    ],
  );

  return (
    <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
  );
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal must be used inside PortalProvider");
  return ctx;
}

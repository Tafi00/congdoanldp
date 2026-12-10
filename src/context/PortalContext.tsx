import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ALL_PAGE_IDS, type PageId } from "../data/portalData";
import {
  api,
  setAuthToken,
  type ActivityDto,
  type BchDto,
  type CommunityReelDto,
  type CourseDto,
  type EventDto,
  type GovLinkDto,
  type JobDto,
  type NewsDto,
  type NotiDto,
  type PinNotice,
  type PortalUser,
  type ServiceDto,
  type SponsorDto,
  type UnionUnitDto,
} from "../lib/api";

export interface AiMessage {
  role: "user" | "assistant";
  content: string;
}

export type ActiveModal =
  | null
  | { type: "ai" }
  | { type: "auth"; mode: "login" | "register" }
  | { type: "verify" }
  | { type: "umenu" }
  | { type: "book"; service: ServiceDto }
  | {
      type: "bookDone";
      serviceName: string;
      day: string;
      slot: string;
      code: string;
    }
  | { type: "courseReg"; course: CourseDto; onRegistered?: () => void }
  | { type: "jobApply"; job: JobDto; onApplied?: () => void }
  | { type: "postJob"; onCreated?: () => void }
  | { type: "sponsor" }
  | { type: "nominate" }
  | { type: "newReel"; onCreated?: () => void }
  | {
      type: "reelComments";
      reel: CommunityReelDto;
      onUpdated?: (reel: CommunityReelDto) => void;
    }
  | { type: "newItem"; onCreated?: () => void }
  | { type: "contactSeller"; seller: string; phone: string }
  | { type: "regService" }
  | { type: "sendNotify"; onSent?: () => void }
  | { type: "createNews"; onCreated?: () => void }
  | { type: "createEvent"; onCreated?: () => void }
  | { type: "newsDetail"; item: NewsDto }
  | { type: "photoLightbox"; imgs: string[]; index: number; caption?: string }
  | { type: "albumLightbox"; albumIndex: number };

interface PortalContextValue {
  currentPage: PageId;
  goTo: (page: PageId) => void;
  bootLoading: boolean;
  refreshBootstrap: () => Promise<void>;
  user: PortalUser | null;
  setUser: React.Dispatch<React.SetStateAction<PortalUser | null>>;
  setAuthSession: (token: string, user: PortalUser) => void;
  logout: () => void;
  pins: PinNotice[];
  highlights: [string, string, string][];
  activities: ActivityDto[];
  govLinks: GovLinkDto[];
  sponsors: SponsorDto[];
  unionUnits: UnionUnitDto[];
  bch: BchDto[];
  events: EventDto[];
  setEvents: React.Dispatch<React.SetStateAction<EventDto[]>>;
  toggleEventReg: (eventId: string) => Promise<void>;
  notifications: NotiDto[];
  markAllNotisRead: () => Promise<void>;
  ftab: "reel" | "post";
  setFtab: React.Dispatch<React.SetStateAction<"reel" | "post">>;
  aiMessages: AiMessage[];
  aiBusy: boolean;
  askAi: (question: string) => Promise<void>;
  modal: ActiveModal;
  setModal: React.Dispatch<React.SetStateAction<ActiveModal>>;
  closeModal: () => void;
  requireLogin: (msg?: string) => boolean;
  toastText: string;
  toastVisible: boolean;
  showToast: (msg: string) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

function resolvePage(pathname: string, hash: string): PageId {
  const fromHash = hash.replace(/^#/, "") as PageId;
  if (ALL_PAGE_IDS.has(fromHash)) return fromHash;
  const clean = pathname.replace(/^\/+|\/+$/g, "");
  if (!clean) return "trang-chu";
  if (clean === "cms" || clean.startsWith("cms/")) return "quan-tri";
  if (ALL_PAGE_IDS.has(clean as PageId)) return clean as PageId;
  return "trang-chu";
}

export function PortalProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPage = resolvePage(location.pathname, location.hash);

  const [bootLoading, setBootLoading] = useState(true);
  const [user, setUser] = useState<PortalUser | null>(null);
  const [pins, setPins] = useState<PinNotice[]>([]);
  const [highlights, setHighlights] = useState<[string, string, string][]>([]);
  const [activities, setActivities] = useState<ActivityDto[]>([]);
  const [govLinks, setGovLinks] = useState<GovLinkDto[]>([]);
  const [sponsors, setSponsors] = useState<SponsorDto[]>([]);
  const [unionUnits, setUnionUnits] = useState<UnionUnitDto[]>([]);
  const [bch, setBch] = useState<BchDto[]>([]);
  const [events, setEvents] = useState<EventDto[]>([]);
  const [notifications, setNotifications] = useState<NotiDto[]>([]);
  const [ftab, setFtab] = useState<"reel" | "post">("reel");
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([]);
  const [aiBusy, setAiBusy] = useState(false);
  const [modal, setModal] = useState<ActiveModal>(null);
  const [toastText, setToastText] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | undefined>(undefined);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    setToastVisible(true);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2800);
  }, []);

  const closeModal = useCallback(() => setModal(null), []);

  const refreshBootstrap = useCallback(async () => {
    try {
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
    } catch {
      // keep existing state on transient error
    } finally {
      setBootLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshBootstrap();
  }, [refreshBootstrap]);

  const setAuthSession = useCallback(
    (token: string, nextUser: PortalUser) => {
      setAuthToken(token);
      setUser(nextUser);
      void refreshBootstrap();
    },
    [refreshBootstrap],
  );

  const logout = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    setModal(null);
    showToast("Đã đăng xuất");
    void refreshBootstrap();
  }, [refreshBootstrap, showToast]);

  const goTo = useCallback(
    (page: PageId) => {
      const target = page === "trang-chu" ? "/" : `/${page}`;
      navigate(target);
      window.scrollTo(0, 0);
    },
    [navigate],
  );

  useEffect(() => {
    document.body.classList.toggle(
      "fsreel",
      currentPage === "bang-tin" && ftab === "reel",
    );
    return () => {
      document.body.classList.remove("fsreel");
    };
  }, [currentPage, ftab]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModal(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const requireLogin = useCallback(
    (msg = "Vui lòng đăng nhập để tiếp tục") => {
      if (user) return false;
      showToast(msg);
      setModal({ type: "auth", mode: "login" });
      return true;
    },
    [showToast, user],
  );

  const toggleEventReg = useCallback(
    async (eventId: string) => {
      if (requireLogin("Đăng nhập để đăng ký tham gia sự kiện")) return;
      try {
        const res = await api.toggleEventRegister(eventId);
        setEvents((prev) =>
          prev.map((ev) =>
            ev.id === eventId
              ? { ...ev, registered: res.registered, reg: res.reg }
              : ev,
          ),
        );
        showToast(
          res.registered
            ? "Đã đăng ký. Nhắc lịch sẽ gửi trước 1 ngày."
            : "Đã hủy đăng ký",
        );
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Không thể cập nhật đăng ký",
        );
      }
    },
    [requireLogin, showToast],
  );

  const markAllNotisRead = useCallback(async () => {
    try {
      await api.readAllNotifications();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      showToast("Đã đánh dấu tất cả thông báo là đã đọc");
    } catch {
      showToast("Không thể cập nhật thông báo");
    }
  }, [showToast]);

  const askAi = useCallback(
    async (question: string) => {
      const q = question.trim();
      if (aiBusy || !q) return;
      setAiBusy(true);
      setAiMessages((prev) => [
        ...prev,
        { role: "user", content: q },
        { role: "assistant", content: "Đang tra cứu cơ sở dữ liệu…" },
      ]);
      try {
        const res = await api.askAi(q);
        setAiMessages((prev) => {
          const next = [...prev];
          if (next.length > 0) {
            next[next.length - 1] = { role: "assistant", content: res.answer };
          }
          return next;
        });
      } catch {
        setAiMessages((prev) => {
          const next = [...prev];
          if (next.length > 0) {
            next[next.length - 1] = {
              role: "assistant",
              content:
                "Hiện chưa thể kết nối trợ lý AI. Bạn vui lòng thử lại sau ít giây nhé.",
            };
          }
          return next;
        });
      } finally {
        setAiBusy(false);
      }
    },
    [aiBusy],
  );

  return (
    <PortalContext.Provider
      value={{
        currentPage,
        goTo,
        bootLoading,
        refreshBootstrap,
        user,
        setUser,
        setAuthSession,
        logout,
        pins,
        highlights,
        activities,
        govLinks,
        sponsors,
        unionUnits,
        bch,
        events,
        setEvents,
        toggleEventReg,
        notifications,
        markAllNotisRead,
        ftab,
        setFtab,
        aiMessages,
        aiBusy,
        askAi,
        modal,
        setModal,
        closeModal,
        requireLogin,
        toastText,
        toastVisible,
        showToast,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal must be used within PortalProvider");
  return ctx;
}

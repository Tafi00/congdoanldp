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
import {
  ALL_PAGE_IDS,
  INITIAL_EVENTS,
  INITIAL_ITEMS,
  INITIAL_JOBS,
  INITIAL_MY_QUESTIONS,
  INITIAL_MY_REQ,
  INITIAL_NEWS,
  INITIAL_NOTIS,
  INITIAL_PINS,
  INITIAL_POSTS,
  INITIAL_QUEUE,
  INITIAL_REELS,
  type AiMessage,
  type CommunityPost,
  type CourseReg,
  type EventItem,
  type JobItem,
  type MarketItem,
  type MembershipReg,
  type MyLawQuestion,
  type NewsItem,
  type NotiItem,
  type PageId,
  type PinNotice,
  type PortalUser,
  type QueueItem,
  type ReelItem,
  type WelfareRequest,
} from "../data/portalData";
import { replyAiLocal } from "../lib/aiAssistant";

export type AuthStep = "start" | "sso" | "otp" | "verify" | "done";

export type ActiveModal =
  | null
  | { type: "ai" }
  | {
      type: "auth";
      mode: "login" | "register";
      step: AuthStep;
      provider?: "Apple" | "Google";
      identifier?: string;
      prefillName?: string;
    }
  | { type: "umenu" }
  | { type: "book"; serviceId: string }
  | { type: "bookDone"; serviceName: string; day: string; slot: string; code: string }
  | { type: "courseReg"; courseKey: string }
  | { type: "jobApply"; jobKey: number }
  | { type: "postJob" }
  | { type: "sponsor" }
  | { type: "nominate" }
  | { type: "newReel" }
  | { type: "reelComments"; reelIndex: number }
  | { type: "newItem" }
  | { type: "contactSeller"; seller: string }
  | { type: "regService" }
  | { type: "sendNotify" }
  | { type: "postLightbox"; postIndex: number; photoIndex: number }
  | { type: "albumLightbox"; albumIndex: number };

interface PortalContextValue {
  currentPage: PageId;
  goTo: (page: PageId) => void;
  pins: PinNotice[];
  setPins: React.Dispatch<React.SetStateAction<PinNotice[]>>;
  news: NewsItem[];
  events: EventItem[];
  myReq: WelfareRequest[];
  setMyReq: React.Dispatch<React.SetStateAction<WelfareRequest[]>>;
  posts: CommunityPost[];
  setPosts: React.Dispatch<React.SetStateAction<CommunityPost[]>>;
  items: MarketItem[];
  setItems: React.Dispatch<React.SetStateAction<MarketItem[]>>;
  queue: QueueItem[];
  setQueue: React.Dispatch<React.SetStateAction<QueueItem[]>>;
  reels: ReelItem[];
  setReels: React.Dispatch<React.SetStateAction<ReelItem[]>>;
  ftab: "reel" | "post";
  setFtab: React.Dispatch<React.SetStateAction<"reel" | "post">>;
  myQ: MyLawQuestion[];
  setMyQ: React.Dispatch<React.SetStateAction<MyLawQuestion[]>>;
  user: PortalUser | null;
  setUser: React.Dispatch<React.SetStateAction<PortalUser | null>>;
  jobs: JobItem[];
  appliedJobs: Record<number, boolean>;
  setAppliedJobs: React.Dispatch<React.SetStateAction<Record<number, boolean>>>;
  notis: NotiItem[];
  markAllNotisRead: () => void;
  myCr: CourseReg[];
  setMyCr: React.Dispatch<React.SetStateAction<CourseReg[]>>;
  reg: MembershipReg | null;
  setReg: React.Dispatch<React.SetStateAction<MembershipReg | null>>;
  liked: Record<string, boolean>;
  toggleLike: (key: string) => void;
  regdEvents: Record<number, boolean>;
  toggleEventReg: (index: number) => void;
  aiMessages: AiMessage[];
  aiBusy: boolean;
  askAi: (question: string) => void;
  modal: ActiveModal;
  setModal: React.Dispatch<React.SetStateAction<ActiveModal>>;
  closeModal: () => void;
  needAuth: () => boolean;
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

  const [pins, setPins] = useState<PinNotice[]>(INITIAL_PINS);
  const [news] = useState<NewsItem[]>(INITIAL_NEWS);
  const [events] = useState<EventItem[]>(INITIAL_EVENTS);
  const [myReq, setMyReq] = useState<WelfareRequest[]>(INITIAL_MY_REQ);
  const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_POSTS);
  const [items, setItems] = useState<MarketItem[]>(INITIAL_ITEMS);
  const [queue, setQueue] = useState<QueueItem[]>(INITIAL_QUEUE);
  const [reels, setReels] = useState<ReelItem[]>(INITIAL_REELS);
  const [ftab, setFtab] = useState<"reel" | "post">("reel");
  const [myQ, setMyQ] = useState<MyLawQuestion[]>(INITIAL_MY_QUESTIONS);
  const [user, setUser] = useState<PortalUser | null>(null);
  const [jobs] = useState<JobItem[]>(INITIAL_JOBS);
  const [appliedJobs, setAppliedJobs] = useState<Record<number, boolean>>({});
  const [notis, setNotis] = useState<NotiItem[]>(INITIAL_NOTIS);
  const [myCr, setMyCr] = useState<CourseReg[]>([]);
  const [reg, setReg] = useState<MembershipReg | null>(null);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [regdEvents, setRegdEvents] = useState<Record<number, boolean>>({});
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
    }, 2600);
  }, []);

  const closeModal = useCallback(() => setModal(null), []);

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
      if (e.key === "Escape") {
        setModal(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleLike = useCallback((key: string) => {
    setLiked((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const toggleEventReg = useCallback(
    (index: number) => {
      setRegdEvents((prev) => {
        const next = !prev[index];
        showToast(
          next
            ? "Đã đăng ký. Nhắc lịch sẽ gửi trước 1 ngày."
            : "Đã hủy đăng ký",
        );
        return { ...prev, [index]: next };
      });
    },
    [showToast],
  );

  const markAllNotisRead = useCallback(() => {
    setNotis((prev) => prev.map((n) => ({ ...n, u: 0 })));
  }, []);

  const needAuth = useCallback(() => {
    if (user && user.verified) return false;
    showToast(
      user ? "Tài khoản chưa xác thực đoàn viên" : "Đăng nhập để tiếp tục",
    );
    setModal({
      type: "auth",
      mode: user ? "register" : "login",
      step: user ? "verify" : "start",
    });
    return true;
  }, [showToast, user]);

  const askAi = useCallback(
    (question: string) => {
      const q = question.trim();
      if (aiBusy || !q) return;
      setAiBusy(true);
      setAiMessages((prev) => [
        ...prev,
        { role: "user", content: q },
        { role: "assistant", content: "Đang trả lời…" },
      ]);

      window.setTimeout(() => {
        const answer = replyAiLocal(q);
        setAiMessages((prev) => {
          const next = [...prev];
          if (next.length > 0) {
            next[next.length - 1] = { role: "assistant", content: answer };
          }
          return next;
        });
        setAiBusy(false);
      }, 280);
    },
    [aiBusy],
  );

  return (
    <PortalContext.Provider
      value={{
        currentPage,
        goTo,
        pins,
        setPins,
        news,
        events,
        myReq,
        setMyReq,
        posts,
        setPosts,
        items,
        setItems,
        queue,
        setQueue,
        reels,
        setReels,
        ftab,
        setFtab,
        myQ,
        setMyQ,
        user,
        setUser,
        jobs,
        appliedJobs,
        setAppliedJobs,
        notis,
        markAllNotisRead,
        myCr,
        setMyCr,
        reg,
        setReg,
        liked,
        toggleLike,
        regdEvents,
        toggleEventReg,
        aiMessages,
        aiBusy,
        askAi,
        modal,
        setModal,
        closeModal,
        needAuth,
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
  if (!ctx) {
    throw new Error("usePortal must be used within PortalProvider");
  }
  return ctx;
}

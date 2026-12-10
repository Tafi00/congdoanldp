import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import type { IconName, PageId } from "../data/constants";

export const SITE_ORIGIN = (
  process.env.EXPO_PUBLIC_API_ORIGIN || "https://truongcongdoan.tafidev.online"
).replace(/\/+$/, "");

export const API_BASE = `${SITE_ORIGIN}/api`;
const TOKEN_KEY = "cdsg_mobile_auth_token";

let memoryToken: string | null = null;
let tokenHydrated = false;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function resolveAssetUrl(url?: string | null): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("file:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${SITE_ORIGIN}${trimmed}`;
  }
  return `${SITE_ORIGIN}/${trimmed}`;
}

export async function hydrateAuthToken(): Promise<string | null> {
  if (tokenHydrated) return memoryToken;
  try {
    if (Platform.OS === "web") {
      memoryToken =
        typeof localStorage !== "undefined"
          ? localStorage.getItem(TOKEN_KEY)
          : null;
    } else {
      memoryToken = await SecureStore.getItemAsync(TOKEN_KEY);
    }
  } catch {
    memoryToken = null;
  }
  tokenHydrated = true;
  return memoryToken;
}

export function getCachedAuthToken(): string | null {
  return memoryToken;
}

export async function setAuthToken(token: string | null): Promise<void> {
  memoryToken = token;
  tokenHydrated = true;
  try {
    if (Platform.OS === "web") {
      if (typeof localStorage !== "undefined") {
        if (token) localStorage.setItem(TOKEN_KEY, token);
        else localStorage.removeItem(TOKEN_KEY);
      }
    } else if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  } catch {
    // ignore secure storage errors in restricted environments
  }
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  if (!tokenHydrated) {
    await hydrateAuthToken();
  }
  const isForm =
    typeof FormData !== "undefined" && init?.body instanceof FormData;
  const headers: Record<string, string> = {};
  if (!isForm) headers["Content-Type"] = "application/json";
  if (memoryToken) headers.Authorization = `Bearer ${memoryToken}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...headers,
      ...(init?.headers as Record<string, string> | undefined),
    },
  });

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && path === "/auth/me") {
      await setAuthToken(null);
    }
    throw new ApiError(
      (data as { error?: string }).error || "Không thể kết nối máy chủ",
      res.status,
    );
  }
  return data as T;
}

export interface PickedMediaInput {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
}

export interface UploadedMediaResponse {
  id: string;
  url: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  isVideo: boolean;
}

export async function uploadMediaAsset(
  asset: PickedMediaInput,
): Promise<UploadedMediaResponse> {
  const form = new FormData();
  const inferredName =
    asset.fileName ||
    asset.uri.split("/").pop()?.split("?")[0] ||
    `upload_${Date.now()}.jpg`;
  const inferredType =
    asset.mimeType ||
    (inferredName.toLowerCase().endsWith(".mp4")
      ? "video/mp4"
      : inferredName.toLowerCase().endsWith(".png")
        ? "image/png"
        : "image/jpeg");

  if (Platform.OS === "web") {
    const resp = await fetch(asset.uri);
    const blob = await resp.blob();
    const file = new File([blob], inferredName, {
      type: blob.type || inferredType,
    });
    form.append("file", file);
  } else {
    form.append("file", {
      uri: asset.uri,
      name: inferredName,
      type: inferredType,
    } as unknown as Blob);
  }

  return req<UploadedMediaResponse>("/media/upload", {
    method: "POST",
    body: form,
  });
}

// ---- Shared DTOs (100% parity with backend PostgreSQL API) ----
export interface PortalUser {
  id: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  username: string | null;
  avatarUrl: string;
  unionUnit: string;
  jobTitle: string;
  memberCardNo: string;
  verificationDocUrl: string;
  bio: string;
  role: "member" | "officer" | "admin";
  status: "active" | "pending" | "suspended";
  verified: boolean;
  createdAt: string;
}

export interface PinNotice {
  id: string;
  t: string;
  content: string;
  by: string;
  d: string;
}

export interface ActivityDto {
  id: string;
  t: string;
  c: string;
  d: string;
  imageUrl: string;
}

export interface GovLinkDto {
  n: string;
  u: string;
  m: string;
}

export interface SponsorDto {
  id: string;
  n: string;
  s: string;
  t: "Nhà tài trợ vàng" | "Đơn vị đồng hành";
  c: string;
}

export interface UnionUnitDto {
  id: string;
  name: string;
  area: string;
  memberCount: number;
  chairName: string;
  rankingPoints: number;
}

export interface BchDto {
  id: string;
  fullName: string;
  position: string;
}

export interface EventDto {
  id: string;
  t: string;
  w: string;
  d: number;
  m: string;
  at: string;
  cap: number;
  reg: number;
  registered: boolean;
}

export interface NotiDto {
  id: string;
  t: string;
  i: IconName;
  d: string;
  isRead: boolean;
}

export interface BootstrapResponse {
  user: PortalUser | null;
  pins: PinNotice[];
  highlights: [string, string, string][];
  activities: ActivityDto[];
  govLinks: GovLinkDto[];
  sponsors: SponsorDto[];
  unionUnits: UnionUnitDto[];
  bch: BchDto[];
  events: EventDto[];
  notifications: NotiDto[];
}

export interface NewsDto {
  id: string;
  c: string;
  t: string;
  x: string;
  content: string;
  imageUrl: string;
  h: number;
  d: string;
}

export interface DocDto {
  id: string;
  s: string;
  t: string;
  k: string;
  d: string;
  summary: string;
  fileUrl: string;
}

export interface WelfareProgramDto {
  id: string;
  n: IconName;
  t: string;
  x: string;
  v: string;
}

export interface WelfareRequestDto {
  id: string;
  t: string;
  content: string;
  d: string;
  s: string;
  k: string;
  attachmentUrl: string;
}

export interface SurveyDto {
  id: string;
  question: string;
  options: string[];
  counts: number[];
  total: number;
  userVote: number | null;
}

export interface LawDocDto {
  k: string;
  n: string;
  doc: string;
  st: string;
}

export interface LawQaDto {
  id: string;
  k: string;
  q: string;
  a: string;
  cite: string;
}

export interface MyLawQuestionDto {
  id: string;
  category: string;
  q: string;
  answer: string;
  s: string;
  k: string;
}

export interface MembershipAppDto {
  id?: string;
  code: string;
  p?: string;
  fullName: string;
  unionUnit: string;
  s: number;
  status: string;
}

export interface HonoreeDto {
  id: string;
  n: string;
  u: string;
  r: string;
  c: string;
  y: string;
  a: string;
  aw: string;
}

export interface CourseDto {
  id: string;
  k: string;
  n: string;
  c: string;
  cert: string;
  dur: string;
  sch: string[];
  st: string;
  fee: number;
  off: number;
  seat: number;
  ico: IconName;
  hue: number;
}

export interface MyCourseDto {
  id: string;
  k: string;
  courseName: string;
  sch: string;
  code: string;
  status: string;
}

export interface ServiceDto {
  id: string;
  scope: "union" | "partner";
  n: string;
  k: string;
  c: string;
  x: string;
  g: string;
  r: number;
  f: string;
  h: number;
  i: IconName;
  imageUrl: string;
}

export interface PostCommentDto {
  id: string;
  userId?: string | null;
  authorName: string;
  authorAvatar?: string;
  content: string;
  timeLabel: string;
}

export interface CommunityPostDto {
  id: string;
  userId: string | null;
  authorName: string;
  authorUnit: string;
  authorAvatar: string;
  groupName: string;
  content: string;
  tags: string;
  imgs: string[];
  hue: number;
  likes: number;
  liked: boolean;
  pinned: boolean;
  status: "pending" | "approved" | "rejected";
  timeLabel: string;
  comments: PostCommentDto[];
}

export interface CommunityReelDto {
  id: string;
  userId: string | null;
  authorName: string;
  authorUnit: string;
  authorAvatar: string;
  groupName: string;
  caption: string;
  hashtag: string;
  mediaUrl: string;
  isVideo: boolean;
  durationLabel: string;
  likes: number;
  liked: boolean;
  status: string;
  comments: PostCommentDto[];
}

export interface MarketItemDto {
  id: string;
  userId: string | null;
  t: string;
  p: string;
  c: string;
  description: string;
  s: string;
  u: string;
  phone: string;
  h: number;
  imageUrl: string;
  status: string;
}

export interface JobDto {
  id: string;
  t: string;
  co: string;
  a: string;
  sal: string;
  ty: string;
  c: string;
  d: string;
  tag: string;
  applied: boolean;
}

export interface VoucherDto {
  id: string;
  g: string;
  t: string;
  x: string;
  c: string;
  e: string;
}

export interface ProfileActivityDto {
  posts: Array<{
    id: string;
    groupName: string;
    content: string;
    mediaUrls: string[];
    status: string;
    timeLabel: string;
  }>;
  reels: Array<{
    id: string;
    groupName: string;
    caption: string;
    hashtag: string;
    mediaUrl: string;
    isVideo: boolean;
    status: string;
    createdAt: string;
  }>;
  events: Array<{
    id: string;
    title: string;
    weekday: string;
    day_num: number;
    month_label: string;
    location: string;
  }>;
  welfare: Array<{
    id: string;
    program_title: string;
    content: string;
    status: string;
    status_tag: string;
    display_date: string;
  }>;
  lawQuestions: Array<{
    id: string;
    category: string;
    question: string;
    answer: string;
    status: string;
    status_tag: string;
  }>;
  courses: Array<{
    id: string;
    code: string;
    schedule: string;
    status: string;
    course_name: string;
    start_date: string;
  }>;
  bookings: Array<{
    id: string;
    code: string;
    booking_date: string;
    time_slot: string;
    note: string;
    status: string;
    service_name: string;
  }>;
  market: Array<{
    id: string;
    title: string;
    price_label: string;
    category: string;
    image_url: string;
    status: string;
  }>;
  jobs: Array<{
    id: string;
    status: string;
    title: string;
    company: string;
    salary: string;
  }>;
  memberships: Array<{
    id: string;
    code: string;
    full_name: string;
    phone: string;
    union_unit: string;
    step: number;
    status: string;
  }>;
}

export interface AdminOverviewDto {
  kpis: {
    totalMembers: number;
    pendingQueue: number;
    unresolvedFeedback: number;
    totalBookings: number;
  };
  monthlyStats: [string, number, number][];
  queue: Array<{
    id: string;
    entity: string;
    kindLabel: string;
    author: string;
    unit: string;
    summary: string;
    createdAt: string;
  }>;
}

export interface AdminMemberDto {
  id: string;
  fullName: string;
  unionUnit: string;
  phone: string;
  email: string;
  memberCardNo: string;
  role: "member" | "officer" | "admin";
  status: "active" | "pending" | "suspended";
  verified: boolean;
  createdAt: string;
}

export const api = {
  // Auth & Profile
  register: (payload: {
    fullName: string;
    identifier: string;
    password: string;
    unionUnit?: string;
    jobTitle?: string;
    memberCardNo?: string;
  }) =>
    req<{ token: string; user: PortalUser }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { identifier: string; password: string }) =>
    req<{ token: string; user: PortalUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getMe: () => req<{ user: PortalUser }>("/auth/me"),

  updateProfile: (payload: {
    fullName: string;
    phone?: string | null;
    email?: string | null;
    unionUnit?: string;
    jobTitle?: string;
    memberCardNo?: string;
    bio?: string;
    avatarUrl?: string;
  }) =>
    req<{ user: PortalUser }>("/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    req<{ ok: boolean }>("/profile/password", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  verifyMember: (payload: {
    fullName: string;
    unionUnit: string;
    memberCardNo?: string;
    verificationDocUrl?: string;
  }) =>
    req<{ user: PortalUser }>("/profile/verify", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getProfileActivity: () => req<ProfileActivityDto>("/profile/activity"),

  // Global, Search & AI
  getBootstrap: () => req<BootstrapResponse>("/bootstrap"),
  search: (q: string) =>
    req<{ items: Array<{ label: string; tag: string; page: PageId }> }>(
      `/search?q=${encodeURIComponent(q)}`,
    ),
  askAi: (question: string) =>
    req<{ answer: string }>("/ai/chat", {
      method: "POST",
      body: JSON.stringify({ question }),
    }),
  submitSponsor: (payload: {
    orgName: string;
    contactInfo: string;
    supportType: string;
  }) =>
    req<{ ok: boolean }>("/sponsors/inquiries", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Union Modules
  getNews: (category?: string) =>
    req<{ items: NewsDto[] }>(
      `/portal/news${category && category !== "Tất cả" ? `?category=${encodeURIComponent(category)}` : ""}`,
    ),
  getDocuments: (kind?: string) =>
    req<{ items: DocDto[] }>(
      `/documents${kind && kind !== "Tất cả" ? `?kind=${encodeURIComponent(kind)}` : ""}`,
    ),
  documentDownloadUrl: (id: string) => `${API_BASE}/documents/${id}/download`,
  getEvents: () => req<{ items: EventDto[] }>("/events"),
  toggleEventRegister: (id: string) =>
    req<{ registered: boolean; reg: number }>(`/events/${id}/toggle-register`, {
      method: "POST",
    }),
  getWelfare: () =>
    req<{ programs: WelfareProgramDto[]; myRequests: WelfareRequestDto[] }>(
      "/welfare",
    ),
  createWelfareRequest: (payload: {
    programTitle: string;
    content: string;
    attachmentUrl?: string;
  }) =>
    req<WelfareRequestDto>("/welfare/requests", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  submitFeedback: (payload: {
    kind: string;
    content: string;
    anonymous: boolean;
  }) =>
    req<{ code: string; anonymous: boolean }>("/feedback", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getActiveSurvey: () => req<{ survey: SurveyDto | null }>("/surveys/active"),
  voteSurvey: (id: string, optionIndex: number, voterKey?: string) =>
    req<SurveyDto>(`/surveys/${id}/vote`, {
      method: "POST",
      body: JSON.stringify({ optionIndex, voterKey }),
    }),
  getLaws: () =>
    req<{
      laws: LawDocDto[];
      qas: LawQaDto[];
      myQuestions: MyLawQuestionDto[];
    }>("/laws"),
  createLawQuestion: (payload: {
    category: string;
    question: string;
    anonymous: boolean;
  }) =>
    req<MyLawQuestionDto>("/laws/questions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getMyMembership: () =>
    req<{ application: MembershipAppDto | null }>("/memberships/mine"),
  submitMembership: (payload: {
    fullName: string;
    birthDate: string;
    gender: string;
    cccd: string;
    phone: string;
    email: string;
    workerType: string;
    workplace: string;
    occupation: string;
    unionUnit: string;
    cccdUrls: string[];
  }) =>
    req<MembershipAppDto>("/memberships", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  lookupMembership: (q: string) =>
    req<MembershipAppDto>(`/memberships/lookup?q=${encodeURIComponent(q)}`),
  getHonorees: () => req<{ items: HonoreeDto[] }>("/honorees"),
  submitNomination: (payload: {
    nomineeName: string;
    unionUnit: string;
    achievement: string;
  }) =>
    req<{ ok: boolean }>("/honorees/nominations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getCourses: () =>
    req<{ courses: CourseDto[]; myCourses: MyCourseDto[] }>("/courses"),
  registerCourse: (
    id: string,
    payload: { schedule: string; fullName: string; phone: string; note: string },
  ) =>
    req<MyCourseDto>(`/courses/${id}/register`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getServices: (scope?: "union" | "partner") =>
    req<{ items: ServiceDto[] }>(`/services${scope ? `?scope=${scope}` : ""}`),
  getBookedSlots: (serviceId: string, date: string) =>
    req<{ bookedSlots: string[] }>(
      `/services/${serviceId}/slots?date=${encodeURIComponent(date)}`,
    ),
  bookService: (
    serviceId: string,
    payload: { bookingDate: string; timeSlot: string; note: string },
  ) =>
    req<{ code: string; serviceName: string; day: string; slot: string }>(
      `/services/${serviceId}/book`,
      { method: "POST", body: JSON.stringify(payload) },
    ),
  submitServiceProvider: (payload: { serviceName: string; phone: string }) =>
    req<{ ok: boolean }>("/services/provider-requests", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Community & Market
  getPosts: (group?: string) =>
    req<{ items: CommunityPostDto[] }>(
      `/community/posts${group ? `?group=${encodeURIComponent(group)}` : ""}`,
    ),
  createPost: (payload: {
    content: string;
    groupName: string;
    tags: string;
    mediaUrls: string[];
  }) =>
    req<CommunityPostDto>("/community/posts", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deletePost: (id: string) =>
    req<{ ok: boolean }>(`/community/posts/${id}`, { method: "DELETE" }),
  togglePostLike: (id: string) =>
    req<{ liked: boolean; likes: number }>(`/community/posts/${id}/like`, {
      method: "POST",
    }),
  addPostComment: (id: string, content: string) =>
    req<PostCommentDto>(`/community/posts/${id}/comments`, {
      method: "POST",
      body: JSON.stringify({ content }),
    }),

  getReels: () => req<{ items: CommunityReelDto[] }>("/community/reels"),
  createReel: (payload: {
    caption: string;
    hashtag: string;
    groupName: string;
    mediaUrl: string;
    isVideo: boolean;
  }) =>
    req<CommunityReelDto>("/community/reels", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteReel: (id: string) =>
    req<{ ok: boolean }>(`/community/reels/${id}`, { method: "DELETE" }),
  toggleReelLike: (id: string) =>
    req<{ liked: boolean; likes: number }>(`/community/reels/${id}/like`, {
      method: "POST",
    }),
  addReelComment: (id: string, content: string) =>
    req<PostCommentDto>(`/community/reels/${id}/comments`, {
      method: "POST",
      body: JSON.stringify({ content }),
    }),

  getNotifications: () => req<{ items: NotiDto[] }>("/notifications"),
  readAllNotifications: () =>
    req<{ ok: boolean }>("/notifications/read-all", { method: "POST" }),

  getMarketItems: () => req<{ items: MarketItemDto[] }>("/market"),
  createMarketItem: (payload: {
    title: string;
    priceLabel: string;
    category: string;
    description?: string;
    sellerPhone?: string;
    imageUrl?: string;
  }) =>
    req<MarketItemDto>("/market", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteMarketItem: (id: string) =>
    req<{ ok: boolean }>(`/market/${id}`, { method: "DELETE" }),

  getJobs: () => req<{ items: JobDto[] }>("/jobs"),
  createJob: (payload: {
    title: string;
    company: string;
    salary: string;
    address?: string;
    workType?: string;
    category?: string;
  }) =>
    req<{ id: string; status: string }>("/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  applyJob: (
    id: string,
    payload: { fullName: string; phone: string; cvUrl: string; intro: string },
  ) =>
    req<{ ok: boolean }>(`/jobs/${id}/apply`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getVouchers: () => req<{ items: VoucherDto[] }>("/vouchers"),

  // Admin / Officer
  getAdminOverview: () => req<AdminOverviewDto>("/admin/portal/overview"),
  decideQueueItem: (entity: string, id: string, decision: "approve" | "reject") =>
    req<{ ok: boolean }>(`/admin/portal/queue/${entity}/${id}/decide`, {
      method: "POST",
      body: JSON.stringify({ decision }),
    }),
  getAdminMembers: (q?: string) =>
    req<{ items: AdminMemberDto[] }>(
      `/admin/portal/members${q ? `?q=${encodeURIComponent(q)}` : ""}`,
    ),
  updateAdminMember: (
    id: string,
    payload: {
      status?: "active" | "pending" | "suspended";
      verified?: boolean;
      role?: "member" | "officer" | "admin";
    },
  ) =>
    req<AdminMemberDto>(`/admin/portal/members/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  sendAdminAnnouncement: (payload: {
    title: string;
    content: string;
    audience: string;
    pinned: boolean;
  }) =>
    req<PinNotice>("/admin/portal/announcements", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  createAdminNews: (payload: {
    category: string;
    title: string;
    excerpt: string;
    content: string;
    imageUrl: string;
  }) =>
    req<NewsDto>("/admin/portal/news", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  createAdminEvent: (payload: {
    title: string;
    weekday: string;
    dayNum: number;
    monthLabel: string;
    location: string;
    capacity: number;
  }) =>
    req<EventDto>("/admin/portal/events", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

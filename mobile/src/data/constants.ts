export type IconName =
  | "briefcase"
  | "bell"
  | "doc"
  | "cal"
  | "gift"
  | "chat"
  | "shop"
  | "heart"
  | "share"
  | "pin"
  | "users"
  | "chart"
  | "check"
  | "star"
  | "search"
  | "tool"
  | "tag"
  | "law"
  | "home"
  | "plus"
  | "shield"
  | "info"
  | "img"
  | "fb";

export type PageId =
  | "trang-chu"
  | "tu-van-luat"
  | "dang-ky"
  | "nem-guong"
  | "hoc-chung-chi"
  | "su-kien"
  | "phuc-loi"
  | "phan-anh"
  | "dv-congdoan"
  | "van-ban"
  | "tin-tuc"
  | "gioi-thieu"
  | "bang-tin"
  | "thong-bao"
  | "cho"
  | "viec-lam"
  | "dich-vu"
  | "uu-dai"
  | "quan-tri"
  | "ho-so";

export const FB_URL = "https://www.facebook.com/profile.php?id=61586977851675";

export const MARKET_CATS = [
  "Tất cả",
  "Đồ nhà làm",
  "Gia dụng",
  "Điện tử",
  "Thời trang",
  "Sách & học tập",
];

export const COMMUNITY_GROUPS = [
  "Tất cả hoạt động",
  "CĐCS Bệnh viện Q.1",
  "Nữ công phường",
  "CLB Chạy bộ đoàn viên",
  "Phụ huynh có con lớp 6–9",
];

export const QUICK_HASHTAGS = [
  "#HoatDongCongDoan",
  "#ChamLoDoanVien",
  "#NuCong",
  "#TheThao",
  "#ChiaSe",
];

export const NEWS_CATS = ["Tất cả", "Thông báo", "Hoạt động", "Chính sách"];

export const DOC_KINDS = [
  "Tất cả",
  "Kế hoạch",
  "Hướng dẫn",
  "Quyết định",
  "Công văn",
  "Biểu mẫu",
];

export const JOB_CATS = [
  "Tất cả",
  "Dịch vụ",
  "Văn phòng",
  "Lao động phổ thông",
  "Y tế",
  "Giáo dục",
];

export const SERVICE_CATS = [
  "Tất cả",
  "Làm đẹp",
  "Sức khỏe",
  "Sửa chữa",
  "Gia đình",
  "Giáo dục",
];

export const COURSE_CATS = [
  "Tất cả",
  "Nghiệp vụ",
  "Ngoại ngữ",
  "Tin học",
  "Kỹ năng mềm",
];

export const HONOREE_CATS = [
  "Tất cả",
  "Lao động giỏi",
  "Người tốt việc tốt",
  "Giỏi việc nước, đảm việc nhà",
  "Cán bộ công đoàn tiêu biểu",
];

export const REG_STEPS = [
  "Đã nộp hồ sơ",
  "CĐCS tiếp nhận",
  "Xét kết nạp",
  "Trao quyết định, thẻ",
];

export const LAW_CATS = [
  "Hợp đồng & lương",
  "BHXH & thai sản",
  "Thôi việc & trợ cấp",
  "Thời giờ làm việc",
  "An toàn lao động",
];

export const AI_SUGGESTIONS = [
  "Hỏi về tăng ca và tiền lương làm thêm giờ",
  "Thủ tục đăng ký kết nạp đoàn viên Công đoàn",
  "Chương trình Mái ấm Công đoàn hỗ trợ ra sao?",
  "Các khóa học chứng chỉ giảm học phí cho đoàn viên",
  "Sự kiện Công đoàn sắp diễn ra trong tháng",
];

export interface QuickModuleItem {
  id: string;
  label: string;
  shortDesc: string;
  route: string;
  icon: IconName;
  tone: "red" | "blue" | "orange" | "gold" | "ok";
}

export const QUICK_MODULES: QuickModuleItem[] = [
  {
    id: "laws",
    label: "Tư vấn luật",
    shortDesc: "Hỏi đáp BLLĐ & BHXH",
    route: "/modules/laws",
    icon: "law",
    tone: "red",
  },
  {
    id: "membership",
    label: "Kết nạp CĐ",
    shortDesc: "Đăng ký & tra cứu",
    route: "/modules/membership",
    icon: "shield",
    tone: "red",
  },
  {
    id: "welfare",
    label: "Phúc lợi",
    shortDesc: "Mái ấm & hỗ trợ",
    route: "/modules/welfare",
    icon: "heart",
    tone: "ok",
  },
  {
    id: "events",
    label: "Sự kiện",
    shortDesc: "Lịch & đăng ký",
    route: "/modules/events",
    icon: "cal",
    tone: "blue",
  },
  {
    id: "courses",
    label: "Học chứng chỉ",
    shortDesc: "Giảm đến 40% phí",
    route: "/modules/courses",
    icon: "star",
    tone: "gold",
  },
  {
    id: "feedback",
    label: "Phản ánh",
    shortDesc: "Kiến nghị & khảo sát",
    route: "/modules/feedback",
    icon: "chat",
    tone: "orange",
  },
  {
    id: "documents",
    label: "Văn bản",
    shortDesc: "Biểu mẫu & quyết định",
    route: "/modules/documents",
    icon: "doc",
    tone: "blue",
  },
  {
    id: "honorees",
    label: "Nêu gương",
    shortDesc: "Gương sáng & đề cử",
    route: "/modules/honorees",
    icon: "users",
    tone: "gold",
  },
  {
    id: "news",
    label: "Tin tức",
    shortDesc: "Thông báo chính thức",
    route: "/modules/news",
    icon: "bell",
    tone: "red",
  },
  {
    id: "services",
    label: "Đặt dịch vụ",
    shortDesc: "Ưu đãi Công đoàn",
    route: "/(tabs)/market?tab=dich-vu",
    icon: "tool",
    tone: "orange",
  },
  {
    id: "about",
    label: "Giới thiệu",
    shortDesc: "BCH & danh sách CĐCS",
    route: "/modules/about",
    icon: "info",
    tone: "blue",
  },
  {
    id: "admin",
    label: "Quản trị",
    shortDesc: "Dành cho cán bộ CĐ",
    route: "/modules/admin",
    icon: "chart",
    tone: "red",
  },
];

export function pageIdToRoute(page: PageId): string {
  switch (page) {
    case "trang-chu":
      return "/(tabs)";
    case "bang-tin":
      return "/(tabs)/community";
    case "thong-bao":
      return "/(tabs)/community?mode=noti";
    case "cho":
      return "/(tabs)/market?tab=cho";
    case "viec-lam":
      return "/(tabs)/market?tab=viec-lam";
    case "dich-vu":
    case "dv-congdoan":
      return "/(tabs)/market?tab=dich-vu";
    case "uu-dai":
      return "/(tabs)/market?tab=uu-dai";
    case "ho-so":
      return "/(tabs)/profile";
    case "tu-van-luat":
      return "/modules/laws";
    case "dang-ky":
      return "/modules/membership";
    case "nem-guong":
      return "/modules/honorees";
    case "hoc-chung-chi":
      return "/modules/courses";
    case "su-kien":
      return "/modules/events";
    case "phuc-loi":
      return "/modules/welfare";
    case "phan-anh":
      return "/modules/feedback";
    case "van-ban":
      return "/modules/documents";
    case "tin-tuc":
      return "/modules/news";
    case "gioi-thieu":
      return "/modules/about";
    case "quan-tri":
      return "/modules/admin";
  }
}

export function vnd(n: number): string {
  return `${Math.round(n).toLocaleString("vi-VN")}đ`;
}

export function getInitials(name: string): string {
  const parts = (name || "ĐV").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ĐV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function hueToBg(hue: number): [string, string] {
  const h = ((hue % 360) + 360) % 360;
  return [`hsl(${h}, 64%, 42%)`, `hsl(${(h + 28) % 360}, 68%, 32%)`];
}

export function getNextFiveDays(): Array<{
  iso: string;
  weekday: string;
  dayNum: string;
  label: string;
}> {
  const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const list: Array<{ iso: string; weekday: string; dayNum: string; label: string }> = [];
  const base = new Date();
  for (let i = 0; i < 5; i++) {
    const dt = new Date(base.getTime() + i * 86400000);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    list.push({
      iso: `${yyyy}-${mm}-${dd}`,
      weekday: i === 0 ? "Hôm nay" : days[dt.getDay()],
      dayNum: `${dd}/${mm}`,
      label: `${days[dt.getDay()]} ${dd}/${mm}`,
    });
  }
  return list;
}

export const SERVICE_TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:30",
];

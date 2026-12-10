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

export type ZoneId = "cd" | "cg" | "ch" | "ad";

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

export const ZONES: Record<
  ZoneId,
  { n: string; d: string; i: IconName; p: [PageId, string][] }
> = {
  cd: {
    n: "Công đoàn",
    d: "Thông tin chính thức & thủ tục",
    i: "shield",
    p: [
      ["trang-chu", "Trang chủ"],
      ["tu-van-luat", "Tư vấn pháp luật"],
      ["dang-ky", "Đăng ký tham gia Công đoàn"],
      ["nem-guong", "Đoàn viên nêu gương"],
      ["hoc-chung-chi", "Đăng ký học chứng chỉ"],
      ["su-kien", "Sự kiện"],
      ["phuc-loi", "Phúc lợi"],
      ["phan-anh", "Phản ánh & khảo sát"],
      ["dv-congdoan", "Đặt dịch vụ công đoàn"],
      ["van-ban", "Văn bản & biểu mẫu"],
      ["tin-tuc", "Tin tức & thông báo"],
      ["gioi-thieu", "Giới thiệu"],
    ],
  },
  cg: {
    n: "Cộng đồng",
    d: "Bảng tin, video, ảnh",
    i: "users",
    p: [
      ["bang-tin", "Bảng tin"],
      ["thong-bao", "Thông báo"],
    ],
  },
  ch: {
    n: "Chợ Công đoàn",
    d: "Mua bán, dịch vụ, ưu đãi",
    i: "shop",
    p: [
      ["cho", "Chợ Công đoàn"],
      ["viec-lam", "Việc làm"],
      ["dich-vu", "Đặt dịch vụ"],
      ["uu-dai", "Quà tặng & ưu đãi"],
    ],
  },
  ad: {
    n: "Quản trị",
    d: "Dành cho cán bộ",
    i: "chart",
    p: [["quan-tri", "Tổng quan & duyệt bài"]],
  },
};

export const ALL_PAGE_IDS = new Set<PageId>([
  ...Object.values(ZONES).flatMap((z) => z.p.map(([id]) => id)),
  "ho-so",
]);

export function zoneOf(page: PageId): ZoneId {
  if (page === "ho-so") return "cd";
  const found = (Object.keys(ZONES) as ZoneId[]).find((k) =>
    ZONES[k].p.some(([id]) => id === page),
  );
  return found ?? "cd";
}

export function vnd(n: number): string {
  return `${n.toLocaleString("vi-VN")}đ`;
}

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

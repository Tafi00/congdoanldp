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
  | "quan-tri";

export interface PinNotice {
  t: string;
  d: string;
  by: string;
}

export interface NewsItem {
  c: string;
  t: string;
  d: string;
  h: number;
  im?: string;
  x: string;
}

export interface EventItem {
  t: string;
  w: string;
  d: number;
  m: string;
  at: string;
  cap: number;
  reg: number;
}

export interface DocItem {
  s: string;
  t: string;
  k: string;
  d: string;
}

export interface WelfareItem {
  n: IconName;
  t: string;
  x: string;
  v: string;
}

export interface WelfareRequest {
  t: string;
  d: string;
  s: string;
  k: string;
}

export interface UnionService {
  n: string;
  x: string;
  h: number;
  i: IconName;
  im?: string;
}

export interface CommunityPost {
  a: string;
  c: string;
  t: string;
  x: string;
  h: number;
  imgs?: string[];
  l: number;
  cm: [string, string][];
}

export interface MarketItem {
  t: string;
  p: string;
  c: string;
  s: string;
  u: string;
  h: number;
  im?: string;
}

export interface PartnerService {
  n: string;
  k: "Đối tác" | "Đoàn viên";
  c: string;
  g: string;
  r: number;
  f: string;
  h: number;
  im?: string;
}

export interface VoucherItem {
  g: string;
  t: string;
  x: string;
  c: string;
  e: string;
}

export interface QueueItem {
  a: string;
  c: string;
  x: string;
  k: "Bài viết" | "Tin Chợ" | "Phản ánh";
}

export interface LawDoc {
  k: string;
  n: string;
  doc: string;
  st: string;
}

export interface ReelItem {
  a: string;
  c: string;
  x: string;
  tg?: string;
  im?: string;
  src?: string;
  isV?: boolean;
  v?: string;
  l: number;
  cm: [string, string][];
}

export interface ActivityItem {
  t: string;
  c: string;
  d: string;
  im: string;
}

export interface GovLink {
  n: string;
  u: string;
  m: string;
}

export interface SponsorItem {
  n: string;
  s: string;
  t: "Nhà tài trợ vàng" | "Đơn vị đồng hành";
  c: string;
}

export interface JobItem {
  k: number;
  t: string;
  co: string;
  a: string;
  sal: string;
  ty: string;
  c: string;
  d: string;
  tag: string;
}

export interface NotiItem {
  t: string;
  d: string;
  i: IconName;
  u: number;
}

export interface CourseItem {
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

export interface HonoreeItem {
  n: string;
  u: string;
  r: string;
  c: string;
  y: string;
  a: string;
  aw: string;
}

export interface PortalUser {
  name: string;
  cd: string;
  verified: boolean;
}

export interface AiMessage {
  role: "user" | "assistant";
  content: string;
}

export interface MembershipReg {
  code: string;
  p: string;
  s: number;
}

export interface CourseReg {
  k: string;
  sch: string;
  code: string;
}

export interface MyLawQuestion {
  q: string;
  s: string;
  k: string;
}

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

export const ALL_PAGE_IDS = new Set<PageId>(
  Object.values(ZONES).flatMap((z) => z.p.map(([id]) => id)),
);

export function zoneOf(page: PageId): ZoneId {
  const found = (Object.keys(ZONES) as ZoneId[]).find((k) =>
    ZONES[k].p.some(([id]) => id === page),
  );
  return found ?? "cd";
}

export function vnd(n: number): string {
  return `${n.toLocaleString("vi-VN")}đ`;
}

export const INITIAL_PINS: PinNotice[] = [
  {
    t: "Thông báo tổ chức Hội nghị đoàn viên năm 2027",
    d: "08/12/2026",
    by: "Ban Thường vụ",
  },
  {
    t: 'Chương trình "Tết sum vầy 2027": đăng ký nhận quà trước 25/12',
    d: "05/12/2026",
    by: "Ban Nữ công",
  },
  {
    t: "Lịch tiếp đoàn viên và tư vấn pháp luật tháng 12",
    d: "01/12/2026",
    by: "Văn phòng",
  },
];

export const INITIAL_NEWS: NewsItem[] = [
  {
    c: "Thông báo",
    t: 'Hướng dẫn xét chọn đoàn viên được hỗ trợ "Mái ấm Công đoàn" năm 2027',
    d: "09/12/2026",
    h: 350,
    im: "33354218",
    x: "Mỗi CĐCS đề xuất tối đa 2 trường hợp, hồ sơ gửi về Văn phòng trước 31/12.",
  },
  {
    c: "Hoạt động",
    t: "Hơn 400 đoàn viên tham gia Ngày hội sức khỏe tại Công viên 23/9",
    d: "07/12/2026",
    h: 200,
    im: "19146676",
    x: "Khám tầm soát miễn phí, tư vấn dinh dưỡng và các trò chơi vận động cho gia đình đoàn viên.",
  },
  {
    c: "Chính sách",
    t: "Những điểm mới về lương tối thiểu vùng người lao động cần biết",
    d: "04/12/2026",
    h: 30,
    im: "15610916",
    x: "Tổng hợp nhanh các thay đổi và cách đối chiếu với hợp đồng lao động của bạn.",
  },
  {
    c: "Hoạt động",
    t: "CĐCS Khách sạn Bến Thành trao 50 suất học bổng cho con đoàn viên",
    d: "02/12/2026",
    h: 160,
    im: "35747008",
    x: "Các em học sinh đạt thành tích tốt được trao học bổng và dụng cụ học tập.",
  },
  {
    c: "Thông báo",
    t: "Kế hoạch tập huấn nghiệp vụ cho cán bộ CĐCS quý I/2027",
    d: "28/11/2026",
    h: 220,
    im: "5103610",
    x: "Ba lớp tập huấn về thương lượng tập thể, tài chính công đoàn và kỹ năng tuyên truyền.",
  },
  {
    c: "Chính sách",
    t: "Hỏi đáp: Nghỉ phép năm chưa dùng hết có được trả tiền?",
    d: "25/11/2026",
    h: 260,
    im: "33665972",
    x: "Luật sư cộng tác viên giải đáp các trường hợp thường gặp.",
  },
];

export const INITIAL_EVENTS: EventItem[] = [
  {
    t: "Tập huấn Bộ luật Lao động cho cán bộ CĐCS",
    w: "Thứ Tư",
    d: 16,
    m: "Th12",
    at: "8:00 – 11:30 · Hội trường UBND phường",
    cap: 80,
    reg: 61,
  },
  {
    t: 'Giải chạy "Đoàn viên khỏe" ven sông Sài Gòn',
    w: "Chủ nhật",
    d: 20,
    m: "Th12",
    at: "5:30 · Công viên Bến Bạch Đằng",
    cap: 500,
    reg: 428,
  },
  {
    t: 'Ngày hội hiến máu "Giọt hồng công đoàn"',
    w: "Thứ Bảy",
    d: 26,
    m: "Th12",
    at: "7:00 – 11:00 · Nhà văn hóa Lao động",
    cap: 300,
    reg: 147,
  },
  {
    t: "Hội chợ Tết đoàn viên 2027",
    w: "Thứ Bảy",
    d: 9,
    m: "Th1",
    at: "8:00 – 20:00 · Phố đi bộ Nguyễn Huệ",
    cap: 1200,
    reg: 530,
  },
];

export const INITIAL_DOCS: DocItem[] = [
  {
    s: "125/KH-CĐP",
    t: "Kế hoạch tổ chức Hội nghị đoàn viên năm 2027",
    k: "Kế hoạch",
    d: "08/12/2026",
  },
  {
    s: "118/HD-CĐP",
    t: "Hướng dẫn xét hỗ trợ Mái ấm Công đoàn",
    k: "Hướng dẫn",
    d: "01/12/2026",
  },
  {
    s: "Mẫu 03",
    t: "Đơn đề nghị trợ cấp khó khăn đột xuất",
    k: "Biểu mẫu",
    d: "15/11/2026",
  },
  {
    s: "Mẫu 01",
    t: "Phiếu đăng ký kết nạp đoàn viên",
    k: "Biểu mẫu",
    d: "15/11/2026",
  },
  {
    s: "102/QĐ-CĐP",
    t: "Quyết định khen thưởng CĐCS vững mạnh năm 2026",
    k: "Quyết định",
    d: "30/10/2026",
  },
  {
    s: "97/CV-CĐP",
    t: "Công văn về thu, nộp kinh phí công đoàn năm 2027",
    k: "Công văn",
    d: "20/10/2026",
  },
];

export const INITIAL_WELFARE: WelfareItem[] = [
  {
    n: "gift",
    t: "Thăm hỏi ốm đau",
    x: "Đoàn viên nằm viện từ 5 ngày trở lên",
    v: "500.000đ",
  },
  {
    n: "heart",
    t: "Hiếu, hỉ",
    x: "Đoàn viên kết hôn hoặc có tang sự tứ thân",
    v: "1.000.000đ",
  },
  {
    n: "home",
    t: "Mái ấm Công đoàn",
    x: "Hỗ trợ xây, sửa nhà cho đoàn viên khó khăn",
    v: "đến 50 triệu",
  },
  {
    n: "star",
    t: "Học bổng con đoàn viên",
    x: "Con đoàn viên học giỏi, hoàn cảnh khó khăn",
    v: "2.000.000đ",
  },
  {
    n: "gift",
    t: "Tết sum vầy",
    x: "Quà Tết và vé xe về quê cho đoàn viên",
    v: "Theo đợt",
  },
  {
    n: "users",
    t: "Sinh nhật đoàn viên",
    x: "Quà mừng sinh nhật tại CĐCS",
    v: "200.000đ",
  },
];

export const INITIAL_MY_REQ: WelfareRequest[] = [
  { t: "Thăm hỏi ốm đau", d: "02/12/2026", s: "Đã chi", k: "ok" },
  { t: "Học bổng con đoàn viên", d: "20/11/2026", s: "Đang xét", k: "w" },
];

export const UNION_SERVICES: UnionService[] = [
  {
    n: "Phòng họp tầng 3 (20 chỗ)",
    x: "Có máy chiếu, miễn phí cho CĐCS",
    h: 210,
    i: "users",
    im: "5103610",
  },
  {
    n: "Hội trường lớn (150 chỗ)",
    x: "Hội nghị, tập huấn, sinh hoạt chuyên đề",
    h: 350,
    i: "users",
    im: "33354218",
  },
  {
    n: "Khám sức khỏe định kỳ",
    x: "Phòng khám đối tác, giá ưu đãi đoàn viên",
    h: 170,
    i: "heart",
  },
  {
    n: "Tour nghỉ dưỡng Vũng Tàu 2N1Đ",
    x: "Công đoàn hỗ trợ 30% chi phí",
    h: 195,
    i: "star",
    im: "35542344",
  },
];

export const BCH_MEMBERS: [string, string][] = [
  ["Trần Văn Hùng", "Chủ tịch"],
  ["Lê Thị Mai", "Phó Chủ tịch"],
  ["Phạm Quốc Bảo", "Ủy viên Thường vụ"],
  ["Võ Thanh Tâm", "Trưởng ban Nữ công"],
  ["Đỗ Minh Khoa", "Ủy viên, phụ trách pháp luật"],
  ["Huỳnh Ngọc Hân", "Ủy viên, phụ trách tài chính"],
];

export const CDCS_LIST: [string, string, number, string][] = [
  ["Bệnh viện Q.1", "Khu 1", 312, "Ngô Văn Phúc"],
  ["Khách sạn Bến Thành", "Khu 2", 268, "Lý Thu Hà"],
  ["Trường THCS Văn Lang", "Khu 1", 96, "Bùi Thanh Sơn"],
  ["Công ty Dịch vụ Đô thị", "Khu 3", 405, "Nguyễn Văn Tài"],
  ["Chợ Bến Thành", "Khu 2", 188, "Trịnh Mỹ Linh"],
  ["Ngân hàng ABC chi nhánh Sài Gòn", "Khu 3", 142, "Phan Hoàng Nam"],
];

export const INITIAL_POSTS: CommunityPost[] = [
  {
    a: "Lý Thu Hà",
    c: "CĐCS Khách sạn Bến Thành",
    t: "2 giờ trước",
    x: "Tổ nữ công tụi mình tham gia hội thi cắm hoa và họp mặt 20/10. Vui ơi là vui, cảm ơn cả nhà đã cổ vũ!",
    h: 330,
    imgs: [
      "/img/cd-camhoa1.webp",
      "/img/cd-camhoa2.webp",
      "/img/cd-hopmat2010.webp",
    ],
    l: 48,
    cm: [["Võ Thanh Tâm", "Hoạt động ý nghĩa quá, cảm ơn các chị!"]],
  },
  {
    a: "Nguyễn Văn Tài",
    c: "CĐCS Công ty Dịch vụ Đô thị",
    t: "5 giờ trước",
    x: "Nhìn lại một năm hoạt động sôi nổi của Công đoàn phường: kết nạp đoàn viên, Trung thu cho các bé, tuyên truyền Luật BHXH, hội thi cắm hoa… Cảm ơn mọi người đã đồng hành!",
    h: 120,
    imgs: [
      "/img/cd-tongket.webp",
      "/img/cd-ketnap.webp",
      "/img/cd-trungthu.webp",
      "/img/cd-bhxh.webp",
      "/img/cd-camhoa1.webp",
      "/img/cd-hopmat2010.webp",
      "/img/cd-duongsach.webp",
    ],
    l: 126,
    cm: [
      ["Phạm Quốc Bảo", "Chúc mừng đội!"],
      ["Đỗ Minh Khoa", "Quá đỉnh 👏"],
    ],
  },
  {
    a: "Bùi Thanh Sơn",
    c: "CĐCS Trường THCS Văn Lang",
    t: "Hôm qua",
    x: "Thầy cô trường mình ghé Đường sách cùng chương trình của phường, góp thêm 120 cuốn cho tủ sách Nhà văn hóa Lao động. Ai có sách cũ muốn tặng cứ nhắn mình nhé.",
    h: 40,
    imgs: ["/img/cd-duongsach.webp"],
    l: 73,
    cm: [],
  },
];

export const RANKING: [string, number][] = [
  ["Công ty Dịch vụ Đô thị", 1240],
  ["Bệnh viện Q.1", 1105],
  ["Khách sạn Bến Thành", 980],
  ["Chợ Bến Thành", 760],
  ["Trường THCS Văn Lang", 610],
];

export const MARKET_CATS = [
  "Tất cả",
  "Đồ nhà làm",
  "Gia dụng",
  "Điện tử",
  "Thời trang",
  "Sách & học tập",
];

export const INITIAL_ITEMS: MarketItem[] = [
  {
    t: "Bánh tét lá cẩm nhân đậu (đặt trước Tết)",
    p: "90.000đ",
    c: "Đồ nhà làm",
    s: "Trịnh Mỹ Linh",
    u: "Chợ Bến Thành",
    h: 290,
    im: "20214475",
  },
  {
    t: "Nồi chiên không dầu 5L, còn bảo hành",
    p: "650.000đ",
    c: "Gia dụng",
    s: "Phan Hoàng Nam",
    u: "Ngân hàng ABC",
    h: 20,
  },
  {
    t: "Sách giáo khoa lớp 7 trọn bộ",
    p: "150.000đ",
    c: "Sách & học tập",
    s: "Bùi Thanh Sơn",
    u: "THCS Văn Lang",
    h: 200,
  },
  {
    t: "Áo dài may sẵn, size M",
    p: "420.000đ",
    c: "Thời trang",
    s: "Lý Thu Hà",
    u: "KS Bến Thành",
    h: 340,
    im: "35747008",
  },
  {
    t: "Laptop văn phòng cũ, pin 3 giờ",
    p: "3.200.000đ",
    c: "Điện tử",
    s: "Đỗ Minh Khoa",
    u: "Bệnh viện Q.1",
    h: 215,
  },
  {
    t: "Mứt dừa non nhà làm, hộp 500g",
    p: "120.000đ",
    c: "Đồ nhà làm",
    s: "Võ Thanh Tâm",
    u: "Bệnh viện Q.1",
    h: 45,
    im: "30868432",
  },
  {
    t: "Quạt đứng ít dùng",
    p: "250.000đ",
    c: "Gia dụng",
    s: "Nguyễn Văn Tài",
    u: "DV Đô thị",
    h: 180,
  },
  {
    t: "Truyện thiếu nhi, 20 cuốn",
    p: "100.000đ",
    c: "Sách & học tập",
    s: "Huỳnh Ngọc Hân",
    u: "Văn phòng CĐ",
    h: 260,
  },
];

export const PARTNER_SERVICES: PartnerService[] = [
  {
    n: "Salon Tóc Mộc",
    k: "Đối tác",
    c: "Làm đẹp",
    g: "Giảm 20%",
    r: 4.8,
    f: "từ 60.000đ",
    h: 320,
  },
  {
    n: "Sửa xe máy anh Tư",
    k: "Đoàn viên",
    c: "Sửa chữa",
    g: "Giảm 10%",
    r: 4.9,
    f: "từ 30.000đ",
    h: 25,
    im: "12741638",
  },
  {
    n: "Nha khoa Nụ Cười",
    k: "Đối tác",
    c: "Sức khỏe",
    g: "Khám miễn phí",
    r: 4.7,
    f: "từ 150.000đ",
    h: 190,
  },
  {
    n: "Giặt ủi Sạch Thơm",
    k: "Đoàn viên",
    c: "Gia đình",
    g: "Giảm 15%",
    r: 4.6,
    f: "từ 25.000đ/kg",
    h: 205,
    im: "33946357",
  },
  {
    n: "Gia sư Toán – Lý lớp 6–9",
    k: "Đoàn viên",
    c: "Giáo dục",
    g: "Học thử 2 buổi",
    r: 5.0,
    f: "từ 200.000đ/buổi",
    h: 260,
  },
  {
    n: "Spa Thư Giãn Bến Nghé",
    k: "Đối tác",
    c: "Làm đẹp",
    g: "Giảm 25%",
    r: 4.5,
    f: "từ 250.000đ",
    h: 340,
  },
];

export const VOUCHERS: VoucherItem[] = [
  {
    g: "20%",
    t: "Siêu thị Bến Nghé Mart",
    x: "Hóa đơn từ 500.000đ, tối đa 100.000đ",
    c: "CDSG-COOP20",
    e: "31/12/2026",
  },
  {
    g: "50K",
    t: "Rạp phim Sao Mai",
    x: "Áp dụng thứ Hai đến thứ Năm",
    c: "CDSG-PHIM50",
    e: "15/01/2027",
  },
  {
    g: "30%",
    t: "Nhà sách Văn Lang",
    x: "Sách giáo khoa và dụng cụ học tập",
    c: "CDSG-SACH30",
    e: "28/02/2027",
  },
  {
    g: "15%",
    t: "Xe khách Miền Tây Xanh",
    x: "Vé về quê dịp Tết Nguyên đán",
    c: "CDSG-TET15",
    e: "10/02/2027",
  },
];

export const INITIAL_QUEUE: QueueItem[] = [
  {
    a: "Ngô Văn Phúc",
    c: "Bệnh viện Q.1",
    x: "Ảnh hội thao khoa Nội, mời mọi người vào cổ vũ!",
    k: "Bài viết",
  },
  {
    a: "Trần Thị Hồng",
    c: "Chợ Bến Thành",
    x: "Bán lô áo thun 20 cái giá sỉ",
    k: "Tin Chợ",
  },
  {
    a: "Ẩn danh",
    c: "Khu 3",
    x: "Phản ánh việc chậm trả lương tháng 11 tại một doanh nghiệp",
    k: "Phản ánh",
  },
];

export const MEMBERS_LIST: [string, string, string, string][] = [
  ["Nguyễn Thị Lan", "Bệnh viện Q.1", "0901 234 567", "Hoạt động"],
  ["Lý Thu Hà", "Khách sạn Bến Thành", "0908 111 222", "Hoạt động"],
  ["Nguyễn Văn Tài", "Công ty Dịch vụ Đô thị", "0912 333 444", "Hoạt động"],
  ["Trịnh Mỹ Linh", "Chợ Bến Thành", "0933 555 666", "Chờ duyệt"],
  ["Bùi Thanh Sơn", "Trường THCS Văn Lang", "0977 888 999", "Hoạt động"],
  ["Phan Hoàng Nam", "Ngân hàng ABC", "0909 000 111", "Hoạt động"],
  ["Trần Thị Hồng", "Chợ Bến Thành", "0938 222 333", "Chờ duyệt"],
  ["Lê Minh Trí", "Công ty Dịch vụ Đô thị", "0965 444 555", "Tạm dừng"],
];

export const LAWS: LawDoc[] = [
  {
    k: "nvqs",
    n: "Nghĩa vụ quân sự",
    doc: "Luật Nghĩa vụ quân sự số 78/2015/QH13",
    st: "Hợp nhất tháng 9/2026, gồm các sửa đổi của Luật Dân quân tự vệ 2019, Luật số 98/2025/QH15 (hiệu lực 01/7/2025) và Luật số 14/2026/QH16 (hiệu lực 01/9/2026).",
  },
  {
    k: "cd",
    n: "Công đoàn",
    doc: "Luật Công đoàn số 50/2024/QH15",
    st: "Có hiệu lực từ 01/7/2025, thay thế Luật Công đoàn 2012.",
  },
  {
    k: "ld",
    n: "Lao động",
    doc: "Bộ luật Lao động số 45/2019/QH14",
    st: "Đang áp dụng bản hợp nhất năm 2026. Luật sửa đổi được Quốc hội thông qua ngày 21/11/2026, có hiệu lực từ 01/3/2027.",
  },
  {
    k: "bh",
    n: "Bảo hiểm xã hội",
    doc: "Luật Bảo hiểm xã hội số 41/2024/QH15",
    st: "Có hiệu lực từ 01/7/2025. Luật sửa đổi một số điều thông qua ngày 21/11/2026.",
  },
];

export const LAW_QA: [string, string, string, string][] = [
  [
    "nvqs",
    "Bao nhiêu tuổi thì được gọi nhập ngũ?",
    "Công dân đủ 18 tuổi được gọi nhập ngũ. Độ tuổi gọi nhập ngũ từ đủ 18 đến hết 25 tuổi. Người được đào tạo trình độ cao đẳng, đại học đã được tạm hoãn thì độ tuổi gọi nhập ngũ đến hết 27 tuổi.",
    "Điều 30",
  ],
  [
    "nvqs",
    "Đi nghĩa vụ quân sự bao lâu?",
    "Thời hạn phục vụ tại ngũ trong thời bình của hạ sĩ quan, binh sĩ là 24 tháng.",
    "Điều 21",
  ],
  [
    "nvqs",
    "Con tôi 17 tuổi có phải đăng ký nghĩa vụ quân sự không?",
    "Có. Hằng năm cơ quan quân sự lập danh sách công dân nam đủ 17 tuổi trong năm để đăng ký nghĩa vụ quân sự lần đầu.",
    "Điều 16",
  ],
  [
    "nvqs",
    "Lệnh gọi nhập ngũ thường vào lúc nào?",
    "Hằng năm gọi một lần vào tháng 2 hoặc tháng 3. Có thể gọi lần thứ hai khi có lý do quốc phòng, an ninh.",
    "Điều 33",
  ],
  [
    "nvqs",
    "Đang học đại học có được tạm hoãn không?",
    "Được tạm hoãn khi đang học phổ thông, đang học đại học hệ chính quy, hoặc cao đẳng hệ chính quy tại cơ sở giáo dục nghề nghiệp, trong thời gian một khóa đào tạo của mỗi trình độ. Ngoài ra còn các trường hợp như chưa đủ sức khỏe, là lao động duy nhất nuôi người thân không còn khả năng lao động…",
    "Điều 41 khoản 1",
  ],
  [
    "nvqs",
    "Đang đi làm ở công ty mà nhập ngũ, xuất ngũ có được nhận lại không?",
    "Có. Trước khi nhập ngũ đang làm việc ở tổ chức kinh tế thì khi xuất ngũ, tổ chức đó phải tiếp nhận lại và bảo đảm tiền lương, tiền công tương xứng với vị trí việc làm. Người xuất ngũ còn được cấp tiền tàu xe, phụ cấp đi đường, trợ cấp xuất ngũ và trợ cấp tạo việc làm.",
    "Điều 50 khoản 3",
  ],
  [
    "nvqs",
    "Trốn tránh nghĩa vụ quân sự bị xử lý thế nào?",
    "Có thể bị xử phạt vi phạm hành chính theo Nghị định 218/2025/NĐ-CP, hoặc bị truy cứu trách nhiệm hình sự theo Điều 332 Bộ luật Hình sự nếu đã bị xử phạt mà còn vi phạm.",
    "NĐ 218/2025, BLHS Điều 332",
  ],
  [
    "cd",
    "Ai được gia nhập công đoàn theo luật mới?",
    "Người lao động Việt Nam làm việc có quan hệ lao động, và cả người lao động không có quan hệ lao động. Người nước ngoài làm việc theo hợp đồng lao động từ 12 tháng trở lên được gia nhập và hoạt động công đoàn tại công đoàn cơ sở.",
    "Điều 5",
  ],
  [
    "cd",
    "Kinh phí công đoàn 2% có bị trừ vào lương tôi không?",
    "Không. Kinh phí công đoàn do doanh nghiệp đóng bằng 2% quỹ tiền lương làm căn cứ đóng bảo hiểm xã hội cho người lao động. Khoản này khác với đoàn phí do đoàn viên tự đóng theo quy định của Tổng Liên đoàn.",
    "Luật Công đoàn 2024",
  ],
  [
    "cd",
    "Công ty có được ép tôi rời công đoàn hoặc không ký hợp đồng vì tôi tham gia công đoàn?",
    "Không. Luật cấm phân biệt đối xử vì lý do thành lập, gia nhập, hoạt động công đoàn, như đặt điều kiện không tham gia công đoàn khi tuyển dụng, gia hạn hợp đồng, hoặc kỷ luật, cho thôi việc vì hoạt động công đoàn.",
    "Điều 10",
  ],
  [
    "cd",
    "Công đoàn có quyền kiểm tra thang lương, bảng lương của công ty không?",
    "Có. Luật Công đoàn 2024 cho công đoàn quyền giám sát việc thực hiện thang lương, bảng lương, định mức lao động, quy chế trả lương, thưởng và nội quy lao động.",
    "Điều 11",
  ],
  [
    "cd",
    "Doanh nghiệp khó khăn có được tạm dừng đóng kinh phí công đoàn?",
    "Doanh nghiệp phải tạm dừng hoạt động được tạm dừng đóng tối đa 12 tháng, sau đó đóng bù. Doanh nghiệp gặp khó khăn có thể được xét giảm; giải thể, phá sản có thể được xét miễn.",
    "Điều 30",
  ],
  [
    "ld",
    "Một năm tôi được nghỉ phép bao nhiêu ngày?",
    "Làm đủ 12 tháng cho một người sử dụng lao động trong điều kiện bình thường được nghỉ 12 ngày làm việc hưởng nguyên lương. Công việc nặng nhọc, độc hại hoặc người chưa thành niên, người khuyết tật được nghỉ nhiều hơn.",
    "Điều 113",
  ],
  [
    "ld",
    "Công ty được bắt làm thêm giờ tối đa bao nhiêu?",
    "Phải có sự đồng ý của người lao động. Không quá 50% số giờ làm việc bình thường trong một ngày, không quá 40 giờ trong một tháng và không quá 200 giờ trong một năm. Một số ngành, nghề được làm đến 300 giờ một năm.",
    "Điều 107",
  ],
  [
    "ld",
    "Làm thêm giờ được trả lương thế nào?",
    "Ít nhất 150% vào ngày thường, 200% vào ngày nghỉ hằng tuần, 300% vào ngày lễ, Tết và ngày nghỉ có hưởng lương (chưa kể tiền lương ngày lễ).",
    "Điều 98",
  ],
  [
    "ld",
    "Có thêm ngày nghỉ lễ mới không?",
    "Có. Luật sửa đổi thông qua ngày 21/11/2026 bổ sung hai ngày nghỉ lễ hưởng nguyên lương: 27/7 (Ngày Thương binh, liệt sĩ) và 24/11 (Ngày Văn hóa Việt Nam), áp dụng từ 01/3/2027.",
    "Luật sửa đổi BLLĐ 2026",
  ],
  [
    "ld",
    "Lao động nữ được nghỉ thai sản bao lâu?",
    "Được nghỉ trước và sau khi sinh con 6 tháng; sinh đôi trở lên thì từ con thứ hai, mỗi con được nghỉ thêm 1 tháng.",
    "Điều 139",
  ],
  [
    "bh",
    "Đóng bảo hiểm xã hội bao nhiêu năm thì được lương hưu?",
    "Từ 01/7/2025, người lao động đủ tuổi nghỉ hưu và có từ đủ 15 năm đóng bảo hiểm xã hội bắt buộc trở lên được hưởng lương hưu (trước đây là 20 năm).",
    "Điều 64",
  ],
];

export const INITIAL_REELS: ReelItem[] = [
  {
    a: "Công đoàn phường Sài Gòn",
    c: "Trang chính thức",
    x: "Các bé con đoàn viên rạng rỡ nhận quà trong chương trình Vui Tết Trung thu. Cảm ơn các CĐCS đã đồng hành!",
    tg: "#VuiTetTrungThu",
    im: "cd-trungthu",
    v: "0:24",
    l: 312,
    cm: [
      ["Lý Thu Hà", "Các bé dễ thương quá!"],
      ["Đỗ Minh Khoa", "Năm sau tổ chức tiếp nha"],
    ],
  },
  {
    a: "Võ Thanh Tâm",
    c: "Ban Nữ công",
    x: 'Hội thi cắm hoa "Khéo tay phụ nữ": mỗi đội một tác phẩm, đẹp không nỡ chấm điểm!',
    tg: "#KheoTayPhuNu",
    im: "cd-camhoa2",
    v: "0:41",
    l: 528,
    cm: [["Phạm Quốc Bảo", "Đội nào cũng xuất sắc"]],
  },
  {
    a: "Công đoàn phường Sài Gòn",
    c: "Trang chính thức",
    x: 'Hội nghị tổng kết năm 2026: Công đoàn phường vinh dự nhận cờ "Đơn vị xuất sắc".',
    tg: "#TongKet2026",
    im: "cd-tongket",
    l: 689,
    cm: [["Ngô Văn Phúc", "Chúc mừng Công đoàn phường!"]],
  },
  {
    a: "Trịnh Mỹ Linh",
    c: "CĐCS Chợ Bến Thành",
    x: "Không khí họp mặt kỷ niệm 20/10, chị em tiểu thương cũng góp mặt đông đủ.",
    tg: "#PhuNu2010",
    im: "cd-hopmat2010",
    v: "0:18",
    l: 204,
    cm: [],
  },
  {
    a: "Huỳnh Ngọc Hân",
    c: "Văn phòng Công đoàn phường",
    x: "Trao quyết định kết nạp đoàn viên mới và thành lập công đoàn cơ sở. Chào mừng các thành viên mới!",
    tg: "#DoanVienMoi",
    im: "cd-ketnap",
    l: 421,
    cm: [],
  },
  {
    a: "Phan Hoàng Nam",
    c: "CĐCS Ngân hàng ABC",
    x: "Một buổi sáng ở Đường sách cùng các anh chị trong phường.",
    tg: "#DuongSach",
    im: "cd-duongsach",
    v: "0:32",
    l: 156,
    cm: [],
  },
];

export const ACTIVITIES: ActivityItem[] = [
  {
    t: 'Hội nghị tổng kết phong trào CNVCLĐ và hoạt động Công đoàn năm 2026, nhận cờ "Đơn vị xuất sắc"',
    c: "Phong trào",
    d: "Năm 2026",
    im: "cd-tongket",
  },
  {
    t: "Trao quyết định kết nạp đoàn viên và thành lập công đoàn cơ sở",
    c: "Phong trào",
    d: "15/10/2026",
    im: "cd-ketnap",
  },
  {
    t: 'Chương trình "Vui Tết Trung thu" tặng quà thiếu nhi là con đoàn viên',
    c: "Chăm lo",
    d: "Tháng 9/2026",
    im: "cd-trungthu",
  },
  {
    t: "Hội nghị tuyên truyền, phổ biến Luật Bảo hiểm xã hội",
    c: "Phong trào",
    d: "",
    im: "cd-bhxh",
  },
  {
    t: 'Hội thi cắm hoa "Khéo tay phụ nữ"',
    c: "Văn hóa – thể thao",
    d: "Tháng 10/2026",
    im: "cd-camhoa1",
  },
  {
    t: "Chương trình họp mặt kỷ niệm Ngày Phụ nữ Việt Nam 20/10",
    c: "Văn hóa – thể thao",
    d: "Tháng 10/2026",
    im: "cd-hopmat2010",
  },
  {
    t: "Sự kiện của phường tại Đường sách",
    c: "Văn hóa – thể thao",
    d: "",
    im: "cd-duongsach",
  },
  {
    t: "Các đội thi cắm hoa cùng tác phẩm dự thi",
    c: "Văn hóa – thể thao",
    d: "Tháng 10/2026",
    im: "cd-camhoa2",
  },
];

export const GOV_LINKS: GovLink[] = [
  { n: "Cổng Dịch vụ công quốc gia", u: "https://dichvucong.gov.vn", m: "DVC" },
  { n: "Cổng TTĐT Chính phủ", u: "https://chinhphu.vn", m: "CP" },
  { n: "Tổng Liên đoàn Lao động Việt Nam", u: "https://congdoan.vn", m: "TLĐ" },
  {
    n: "Công đoàn TP. Hồ Chí Minh",
    u: "https://congdoantphochiminh.org.vn",
    m: "CĐ",
  },
  { n: "Bảo hiểm xã hội Việt Nam", u: "https://baohiemxahoi.gov.vn", m: "BHXH" },
  {
    n: "CSDL quốc gia về văn bản pháp luật",
    u: "https://vbpl.vn",
    m: "VB",
  },
];

export const SPONSORS: SponsorItem[] = [
  {
    n: "Ngân hàng An Phú",
    s: "Tài trợ Mái ấm Công đoàn",
    t: "Nhà tài trợ vàng",
    c: "#0b3d91",
  },
  {
    n: "Bảo hiểm Sao Việt",
    s: "Bảo hiểm tai nạn cho đoàn viên",
    t: "Nhà tài trợ vàng",
    c: "#c8102e",
  },
  {
    n: "Bến Nghé Mart",
    s: "Quà Tết sum vầy",
    t: "Nhà tài trợ vàng",
    c: "#127a3e",
  },
  {
    n: "Nha khoa Nụ Cười",
    s: "Khám răng miễn phí",
    t: "Đơn vị đồng hành",
    c: "#2a7ab8",
  },
  {
    n: "Nhà sách Văn Lang",
    s: "Học bổng con đoàn viên",
    t: "Đơn vị đồng hành",
    c: "#8a4b0f",
  },
  {
    n: "Xe khách Miền Tây Xanh",
    s: "Vé xe về quê dịp Tết",
    t: "Đơn vị đồng hành",
    c: "#1d7a6b",
  },
  {
    n: "Phòng khám Đa khoa Sài Gòn Xanh",
    s: "Khám sức khỏe định kỳ",
    t: "Đơn vị đồng hành",
    c: "#6a3fa0",
  },
];

export const INITIAL_MY_QUESTIONS: MyLawQuestion[] = [
  {
    q: "Công ty trả lương chậm 15 ngày so với hợp đồng thì tôi làm gì?",
    s: "Đã trả lời",
    k: "ok",
  },
];

export const INITIAL_JOBS: JobItem[] = [
  {
    k: 1,
    t: "Nhân viên lễ tân khách sạn (ca xoay)",
    co: "Khách sạn Bến Thành",
    a: "Phường Sài Gòn",
    sal: "9 – 12 triệu",
    ty: "Toàn thời gian",
    c: "Dịch vụ",
    d: "Hôm nay",
    tag: "Ưu tiên đoàn viên",
  },
  {
    k: 2,
    t: "Công nhân vệ sinh môi trường",
    co: "Công ty Dịch vụ Đô thị",
    a: "Khu 3, phường Sài Gòn",
    sal: "8 – 10 triệu",
    ty: "Toàn thời gian",
    c: "Lao động phổ thông",
    d: "Hôm qua",
    tag: "Có BHXH, nhà ở",
  },
  {
    k: 3,
    t: "Giáo viên Toán THCS (hợp đồng)",
    co: "Trường THCS Văn Lang",
    a: "Phường Sài Gòn",
    sal: "Theo thang lương",
    ty: "Toàn thời gian",
    c: "Giáo dục",
    d: "2 ngày trước",
    tag: "",
  },
  {
    k: 4,
    t: "Phụ bán hàng sạp vải",
    co: "Sạp vải Mỹ Linh, chợ Bến Thành",
    a: "Chợ Bến Thành",
    sal: "6 – 7 triệu",
    ty: "Bán thời gian",
    c: "Dịch vụ",
    d: "3 ngày trước",
    tag: "Đăng bởi đoàn viên",
  },
  {
    k: 5,
    t: "Giao dịch viên ngân hàng",
    co: "Ngân hàng An Phú",
    a: "Phường Sài Gòn",
    sal: "12 – 16 triệu",
    ty: "Toàn thời gian",
    c: "Văn phòng",
    d: "4 ngày trước",
    tag: "Nhà tài trợ",
  },
  {
    k: 6,
    t: "Điều dưỡng chăm sóc người bệnh",
    co: "Bệnh viện Q.1",
    a: "Phường Sài Gòn",
    sal: "10 – 14 triệu",
    ty: "Toàn thời gian",
    c: "Y tế",
    d: "5 ngày trước",
    tag: "",
  },
  {
    k: 7,
    t: "Nhân viên văn thư – lưu trữ",
    co: "Phòng khám Đa khoa Sài Gòn Xanh",
    a: "Phường Sài Gòn",
    sal: "8 – 9 triệu",
    ty: "Toàn thời gian",
    c: "Văn phòng",
    d: "1 tuần trước",
    tag: "Cần chứng chỉ văn thư",
  },
  {
    k: 8,
    t: "Tài xế giao hàng xe máy",
    co: "Bến Nghé Mart",
    a: "Phường Sài Gòn",
    sal: "7 – 11 triệu",
    ty: "Bán thời gian",
    c: "Lao động phổ thông",
    d: "1 tuần trước",
    tag: "",
  },
];

export const INITIAL_NOTIS: NotiItem[] = [
  {
    t: 'Hồ sơ phúc lợi "Học bổng con đoàn viên" đang được xét',
    d: "10 phút trước",
    i: "gift",
    u: 1,
  },
  {
    t: "Công đoàn phường đăng thông báo: Hội nghị đoàn viên năm 2027",
    d: "1 giờ trước",
    i: "bell",
    u: 1,
  },
  {
    t: 'Giải chạy "Đoàn viên khỏe" sẽ diễn ra Chủ nhật 20/12, nhớ đến sớm nhé',
    d: "Hôm nay",
    i: "cal",
    u: 1,
  },
  {
    t: "Lý Thu Hà đã bình luận bài viết của bạn",
    d: "Hôm qua",
    i: "chat",
    u: 0,
  },
  {
    t: "Câu hỏi về trả lương chậm đã có luật sư trả lời",
    d: "2 ngày trước",
    i: "law",
    u: 0,
  },
  {
    t: "Ưu đãi mới: Nhà sách Văn Lang giảm 30% cho đoàn viên",
    d: "3 ngày trước",
    i: "tag",
    u: 0,
  },
];

export const COURSES: CourseItem[] = [
  {
    k: "vt",
    n: "Bồi dưỡng nghiệp vụ Văn thư – Lưu trữ",
    c: "Nghiệp vụ",
    cert: "Chứng chỉ bồi dưỡng nghiệp vụ văn thư, lưu trữ",
    dur: "6 tuần · 48 tiết",
    sch: ["Tối thứ 3, 5 (18:00 – 20:30)", "Sáng thứ 7, CN (8:00 – 11:30)"],
    st: "05/01/2027",
    fee: 2400000,
    off: 30,
    seat: 12,
    ico: "doc",
    hue: 350,
  },
  {
    k: "en",
    n: "Tiếng Anh giao tiếp và luyện thi VSTEP B1",
    c: "Ngoại ngữ",
    cert: "Chứng chỉ ngoại ngữ bậc 3 (B1) theo Khung 6 bậc Việt Nam",
    dur: "4 tháng · 120 tiết",
    sch: ["Tối thứ 2, 4, 6 (18:30 – 20:30)", "Chiều thứ 7, CN (14:00 – 17:00)"],
    st: "11/01/2027",
    fee: 6500000,
    off: 40,
    seat: 8,
    ico: "chat",
    hue: 210,
  },
  {
    k: "kr",
    n: "Tiếng Hàn sơ cấp cho người lao động",
    c: "Ngoại ngữ",
    cert: "Chứng nhận hoàn thành, định hướng thi TOPIK I",
    dur: "3 tháng · 90 tiết",
    sch: ["Tối thứ 3, 5 (18:30 – 20:30)"],
    st: "18/01/2027",
    fee: 4200000,
    off: 30,
    seat: 15,
    ico: "chat",
    hue: 190,
  },
  {
    k: "it",
    n: "Ứng dụng công nghệ thông tin cơ bản",
    c: "Tin học",
    cert: "Chứng chỉ ứng dụng CNTT cơ bản",
    dur: "5 tuần · 60 tiết",
    sch: ["Tối thứ 2, 4 (18:00 – 20:30)", "Sáng CN (8:00 – 11:30)"],
    st: "06/01/2027",
    fee: 1800000,
    off: 50,
    seat: 20,
    ico: "chart",
    hue: 225,
  },
  {
    k: "ai",
    n: "Ứng dụng AI và chuyển đổi số trong công việc văn phòng",
    c: "Tin học",
    cert: "Chứng nhận hoàn thành khóa học",
    dur: "4 buổi",
    sch: ["Sáng thứ 7 (8:00 – 11:30)"],
    st: "09/01/2027",
    fee: 800000,
    off: 100,
    seat: 30,
    ico: "info",
    hue: 265,
  },
  {
    k: "kt",
    n: "Kế toán công đoàn cơ sở",
    c: "Nghiệp vụ",
    cert: "Chứng nhận bồi dưỡng nghiệp vụ tài chính công đoàn",
    dur: "3 buổi",
    sch: ["Thứ 4, 5, 6 (8:00 – 16:30)"],
    st: "20/01/2027",
    fee: 0,
    off: 0,
    seat: 25,
    ico: "chart",
    hue: 30,
  },
  {
    k: "ks",
    n: "Kỹ năng giao tiếp, thuyết trình và làm việc nhóm",
    c: "Kỹ năng mềm",
    cert: "Chứng nhận hoàn thành",
    dur: "6 buổi",
    sch: ["Tối thứ 6 (18:30 – 21:00)"],
    st: "15/01/2027",
    fee: 1200000,
    off: 50,
    seat: 18,
    ico: "users",
    hue: 160,
  },
  {
    k: "at",
    n: "Huấn luyện an toàn, vệ sinh lao động",
    c: "Nghiệp vụ",
    cert: "Giấy chứng nhận huấn luyện ATVSLĐ",
    dur: "2 ngày",
    sch: ["Thứ 7, CN (8:00 – 16:30)"],
    st: "23/01/2027",
    fee: 600000,
    off: 100,
    seat: 40,
    ico: "shield",
    hue: 10,
  },
];

export const HONOREES: HonoreeItem[] = [
  {
    n: "Nguyễn Thị Mỹ Duyên",
    u: "CĐCS Bệnh viện Q.1",
    r: "Điều dưỡng",
    c: "Lao động giỏi",
    y: "2026",
    a: "15 năm liên tục hoàn thành xuất sắc nhiệm vụ; sáng kiến sắp xếp lịch trực giúp giảm 20% thời gian chờ của bệnh nhân.",
    aw: "Bằng khen Công đoàn TP",
  },
  {
    n: "Lê Văn Phát",
    u: "CĐCS Công ty Dịch vụ Đô thị",
    r: "Công nhân vệ sinh",
    c: "Người tốt việc tốt",
    y: "2026",
    a: "Nhặt được túi xách có 45 triệu đồng và giấy tờ, chủ động tìm trả lại người đánh rơi.",
    aw: "Giấy khen Công đoàn phường",
  },
  {
    n: "Trần Ngọc Bích",
    u: "CĐCS Chợ Bến Thành",
    r: "Tiểu thương",
    c: "Giỏi việc nước, đảm việc nhà",
    y: "2026",
    a: "Vận động 32 tiểu thương gia nhập công đoàn; nuôi hai con học giỏi nhiều năm liền.",
    aw: "Giấy khen Công đoàn phường",
  },
  {
    n: "Phạm Minh Quân",
    u: "CĐCS Trường THCS Văn Lang",
    r: "Giáo viên, Chủ tịch CĐCS",
    c: "Cán bộ công đoàn tiêu biểu",
    y: "2026",
    a: "Tổ chức ký thỏa ước lao động tập thể có lợi hơn luật; CĐCS đạt vững mạnh xuất sắc.",
    aw: "Bằng khen Công đoàn TP",
  },
  {
    n: "Đặng Thu Trang",
    u: "CĐCS Khách sạn Bến Thành",
    r: "Lễ tân",
    c: "Lao động giỏi",
    y: "2026",
    a: "Giải nhất hội thi tay nghề ngành du lịch cấp thành phố.",
    aw: "Giấy khen Công đoàn phường",
  },
  {
    n: "Võ Hoàng Long",
    u: "CĐCS Ngân hàng ABC",
    r: "Chuyên viên",
    c: "Người tốt việc tốt",
    y: "2025",
    a: "Hiến máu tình nguyện 18 lần; tham gia đội hình hỗ trợ đoàn viên khó khăn.",
    aw: "Giấy khen Công đoàn phường",
  },
  {
    n: "Huỳnh Thị Lệ",
    u: "CĐCS Công ty Dịch vụ Đô thị",
    r: "Tổ trưởng",
    c: "Giỏi việc nước, đảm việc nhà",
    y: "2025",
    a: "Tổ đạt danh hiệu tổ lao động xuất sắc 3 năm liền; chăm sóc mẹ già và ba con nhỏ.",
    aw: "Bằng khen Công đoàn TP",
  },
  {
    n: "Ngô Đức Tín",
    u: "CĐCS Bệnh viện Q.1",
    r: "Bác sĩ, Phó Chủ tịch CĐCS",
    c: "Cán bộ công đoàn tiêu biểu",
    y: "2025",
    a: "Tư vấn sức khỏe miễn phí cho hơn 600 đoàn viên trong Ngày hội sức khỏe.",
    aw: "Giấy khen Công đoàn phường",
  },
];

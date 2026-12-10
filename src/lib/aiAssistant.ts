import { COURSES, INITIAL_EVENTS, INITIAL_WELFARE, LAWS, LAW_QA } from "../data/portalData";

const STOP_WORDS = new Set([
  "công",
  "đoàn",
  "thế",
  "nào",
  "được",
  "không",
  "bao",
  "nhiêu",
  "của",
  "tôi",
  "cho",
  "và",
  "là",
  "khi",
  "có",
  "gì",
  "những",
  "làm",
  "sao",
  "này",
  "với",
  "các",
  "một",
]);

export function replyAiLocal(question: string): string {
  const t = question.toLowerCase();

  if (
    /đăng ký|gia nhập|kết nạp|vào công đoàn/.test(t) &&
    /công đoàn|đoàn viên/.test(t)
  ) {
    return (
      "Bạn vào mục **Đăng ký tham gia Công đoàn**, điền phiếu trực tuyến (họ tên, CCCD, nơi làm việc, CĐCS muốn sinh hoạt). Hồ sơ xử lý trong 7 – 15 ngày làm việc và tra cứu được bằng mã hồ sơ.\n" +
      "**Căn cứ:** Điều 5 Luật Công đoàn 2024: người lao động có hoặc không có quan hệ lao động, người nước ngoài có hợp đồng từ 12 tháng đều được gia nhập."
    );
  }

  if (/ốm đau|nằm viện|thăm hỏi|hiếu|hỉ|mái ấm|phúc lợi|hỗ trợ/.test(t)) {
    const items = INITIAL_WELFARE.map((w) => `• **${w.t}**: ${w.x} (${w.v})`).join("\n");
    return (
      `Các chế độ phúc lợi đoàn viên hiện có:\n${items}\n` +
      "Bạn vào mục **Phúc lợi**, chọn loại hỗ trợ, điền hoàn cảnh và đính kèm hồ sơ (giấy ra viện, giấy tờ liên quan) để gửi trực tuyến tới CĐCS."
    );
  }

  if (/tết|sum vầy|quà tết|vé xe/.test(t)) {
    return (
      'Dịp Tết 2027, Công đoàn phường tổ chức:\n' +
      '• **Tết sum vầy 2027**: tặng quà Tết và vé xe về quê cho đoàn viên (đăng ký trước **25/12**).\n' +
      '• **Hội chợ Tết đoàn viên 2027**: Thứ Bảy 09/01/2027 (8:00 – 20:00) tại Phố đi bộ Nguyễn Huệ, kèm **Sàn giao dịch việc làm Tết 2027** với hơn 30 doanh nghiệp.\n' +
      '• Mã ưu đãi **CDSG-TET15** giảm 15% vé xe khách Miền Tây Xanh tại mục **Quà tặng & ưu đãi**.'
    );
  }

  if (/khóa|học|chứng chỉ|giảm phí/.test(t)) {
    return (
      `Mục **Đăng ký học chứng chỉ** có ${COURSES.length} khóa: ` +
      COURSES.map(
        (c) => `${c.n}${c.fee ? ` (giảm ${c.off}%)` : " (miễn phí)"}`,
      ).join("; ") +
      ". Học phí đóng trực tiếp tại cơ sở đào tạo, không thanh toán trên web."
    );
  }

  if (/sự kiện|hiến máu|giải chạy|tập huấn/.test(t)) {
    return (
      "Các sự kiện sắp tới của Công đoàn phường:\n" +
      INITIAL_EVENTS.map(
        (e) =>
          `• **${e.t}** (${e.w} ${e.d}/${e.m === "Th12" ? "12/2026" : "01/2027"}, ${e.at})`,
      ).join("\n") +
      "\nBạn có thể bấm **Đăng ký** ngay tại mục **Sự kiện**."
    );
  }

  if (/sinh viên|đại học|tạm hoãn|nhập ngũ|quân sự/.test(t)) {
    if (/hoãn|sinh viên|đại học/.test(t)) {
      const qa = LAW_QA[4];
      return `${qa[2]}\n**Căn cứ:** ${qa[3]}, Luật Nghĩa vụ quân sự số 78/2015/QH13.`;
    }
  }

  if (/làm thêm|tăng ca|ngày lễ/.test(t)) {
    if (/lương|trả|ngày lễ|tiền/.test(t)) {
      const qa = LAW_QA[14];
      return `${qa[2]}\n**Căn cứ:** ${qa[3]}, Bộ luật Lao động số 45/2019/QH14.`;
    }
    const qa = LAW_QA[13];
    return `${qa[2]}\n**Căn cứ:** ${qa[3]}, Bộ luật Lao động số 45/2019/QH14.`;
  }

  const words = t
    .split(/[\s,?.!;:()]+/)
    .filter((x) => x.length > 1 && !STOP_WORDS.has(x));

  let best: (typeof LAW_QA)[number] | null = null;
  let score = 0;
  for (const a of LAW_QA) {
    const haystack = `${a[1]} ${a[2]}`.toLowerCase();
    const n = words.filter((w) => haystack.includes(w)).length;
    if (n > score) {
      score = n;
      best = a;
    }
  }

  if (best && score >= 2) {
    const law = LAWS.find((l) => l.k === best![0]);
    return `${best[2]}\n**Căn cứ:** ${best[3]}, ${law?.doc ?? ""}.`;
  }

  return "Câu này mình chưa có câu trả lời sẵn. Bạn gửi câu hỏi ở mục **Tư vấn pháp luật** để luật sư cộng tác viên trả lời trong 3 ngày làm việc nhé.";
}

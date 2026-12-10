import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Icon, PhotoBox } from "../components/Icon";
import { EventRow } from "../components/SharedCards";
import { usePortal } from "../context/PortalContext";
import {
  BCH_MEMBERS,
  CDCS_LIST,
  COURSES,
  HONOREES,
  INITIAL_DOCS,
  INITIAL_WELFARE,
  LAWS,
  LAW_QA,
  UNION_SERVICES,
  vnd,
} from "../data/portalData";

export function TinTucView() {
  const { news } = usePortal();
  const [chip, setChip] = useState("Tất cả");
  const list = news.filter((n) => chip === "Tất cả" || n.c === chip);

  return (
    <section className="sec">
      <div className="wrap">
        <div className="ph">
          <div>
            <h1>Tin tức &amp; thông báo</h1>
            <p className="mut">
              Thông báo chính thức được ghim lên đầu Bảng tin Cộng đồng.
            </p>
          </div>
        </div>
        <div className="chips">
          {["Tất cả", "Thông báo", "Hoạt động", "Chính sách"].map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${c === chip ? "on" : ""}`}
              onClick={() => setChip(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="g3">
          {list.map((n) => (
            <article className="card" key={n.t}>
              <PhotoBox hue={n.h} icon="img" im={n.im} />
              <div className="pad">
                <span className="tag">{n.c}</span>
                <h3 style={{ margin: "8px 0" }}>{n.t}</h3>
                <p className="mut sm">{n.x}</p>
                <span className="mut sm">{n.d}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GioiThieuView() {
  const { goTo } = usePortal();
  const [filter, setFilter] = useState("");
  const rows = CDCS_LIST.filter((c) =>
    c[0].toLowerCase().includes(filter.toLowerCase()),
  );

  return (
    <>
      <section className="sec">
        <div className="wrap g2">
          <div>
            <h1>Giới thiệu</h1>
            <p style={{ fontSize: 17, marginTop: 12 }}>
              Công đoàn phường Sài Gòn đại diện, chăm lo và bảo vệ quyền, lợi
              ích hợp pháp của người lao động tại các cơ quan, doanh nghiệp,
              trường học và chợ trên địa bàn phường.
            </p>
            <p className="mut">
              Nhiệm kỳ 2023 – 2028 · Trực thuộc Liên đoàn Lao động TP. Hồ Chí
              Minh
            </p>
          </div>
          <div className="card pad">
            <h3>Liên hệ văn phòng</h3>
            <p className="mut sm">
              45-47 Lê Duẩn, phường Sài Gòn, TP.HCM
              <br />
              congdoanphuongsaigon@gmail.com
              <br />
              Thứ Hai – Thứ Sáu, 7:30 – 17:00
            </p>
            <Link
              className="btn r"
              to="/phan-anh"
              onClick={(e) => {
                e.preventDefault();
                goTo("phan-anh");
              }}
            >
              Gửi câu hỏi
            </Link>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2>Ban Chấp hành</h2>
          <div className="g4">
            {BCH_MEMBERS.map((b, i) => (
              <div className="card pad row" key={b[0]}>
                <span
                  className="av"
                  style={{
                    width: 52,
                    height: 52,
                    background: `hsl(${350 + i * 25} 55% 40%)`,
                  }}
                >
                  {b[0].split(" ").slice(-1)[0]?.[0]}
                </span>
                <div>
                  <b>{b[0]}</b>
                  <div className="mut sm">{b[1]}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="ph">
            <h2 style={{ margin: 0 }}>Công đoàn cơ sở (48)</h2>
            <input
              type="text"
              placeholder="Tìm CĐCS…"
              style={{ maxWidth: 280 }}
              aria-label="Tìm CĐCS"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
          <table className="stack">
            <thead>
              <tr>
                <th>Công đoàn cơ sở</th>
                <th>Khu vực</th>
                <th style={{ textAlign: "right" }}>Đoàn viên</th>
                <th>Chủ tịch CĐCS</th>
              </tr>
            </thead>
            <tbody>
              {rows.length > 0 ? (
                rows.map((c) => (
                  <tr key={c[0]}>
                    <td data-l="Công đoàn cơ sở">
                      <b>{c[0]}</b>
                    </td>
                    <td data-l="Khu vực">{c[1]}</td>
                    <td data-l="Đoàn viên" className="n">
                      {c[2]}
                    </td>
                    <td data-l="Chủ tịch CĐCS">{c[3]}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="mut">
                    Không tìm thấy.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="mut sm">Đang hiện 6 trên 48 CĐCS.</p>
        </div>
      </section>
    </>
  );
}

export function VanBanView() {
  const { showToast } = usePortal();
  const [chip, setChip] = useState("Tất cả");
  const list = INITIAL_DOCS.filter((d) => chip === "Tất cả" || d.k === chip);

  return (
    <section className="sec">
      <div className="wrap">
        <h1>Văn bản &amp; biểu mẫu</h1>
        <p className="mut">
          Tra cứu văn bản chỉ đạo và tải biểu mẫu thủ tục.
        </p>
        <div className="chips" style={{ marginTop: 16 }}>
          {[
            "Tất cả",
            "Kế hoạch",
            "Hướng dẫn",
            "Quyết định",
            "Công văn",
            "Biểu mẫu",
          ].map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${c === chip ? "on" : ""}`}
              onClick={() => setChip(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <table className="stack">
          <thead>
            <tr>
              <th>Số hiệu</th>
              <th>Tên văn bản</th>
              <th>Loại</th>
              <th>Ngày ban hành</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((d) => (
              <tr key={d.s}>
                <td data-l="Số hiệu" style={{ whiteSpace: "nowrap" }}>
                  <b>{d.s}</b>
                </td>
                <td data-l="Tên văn bản">{d.t}</td>
                <td data-l="Loại">
                  <span className="tag b">{d.k}</span>
                </td>
                <td data-l="Ngày ban hành">{d.d}</td>
                <td data-l="">
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() =>
                      showToast("Bản demo: chưa có tệp đính kèm")
                    }
                  >
                    <Icon name="doc" size={16} /> Tải về
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function SuKienView() {
  const { events, goTo } = usePortal();
  const albumThumbs = [
    "cd-tongket",
    "cd-ketnap",
    "cd-trungthu",
    "cd-bhxh",
    "cd-camhoa1",
    "cd-camhoa2",
    "cd-hopmat2010",
    "cd-duongsach",
    "cd-trungthu",
  ];

  return (
    <section className="sec">
      <div className="wrap g2">
        <div>
          <h1>Sự kiện</h1>
          <p className="mut">
            Đăng ký tham gia trực tuyến, nhận nhắc lịch qua app.
          </p>
          {events.map((ev, i) => (
            <EventRow key={ev.t} event={ev} index={i} />
          ))}
        </div>
        <div>
          <div className="card pad" style={{ marginTop: 8 }}>
            <h3>Album sự kiện gần đây</h3>
            <div className="alb" style={{ marginTop: 12 }}>
              {albumThumbs.map((k, idx) => (
                <div key={`${k}-${idx}`}>
                  <img src={`/img/${k}.webp`} alt="" loading="lazy" />
                </div>
              ))}
            </div>
            <Link
              className="btn b"
              to="/bang-tin"
              style={{ marginTop: 12, width: "100%" }}
              onClick={(e) => {
                e.preventDefault();
                goTo("bang-tin");
              }}
            >
              Xem trên Bảng tin
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PhucLoiView() {
  const { myReq, setMyReq, showToast } = usePortal();
  const [type, setType] = useState(INITIAL_WELFARE[0].t);
  const [note, setNote] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMyReq((prev) => [
      {
        t: type,
        d: new Date().toLocaleDateString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        }),
        s: "Mới gửi",
        k: "b",
      },
      ...prev,
    ]);
    setNote("");
    e.currentTarget.reset();
    showToast("Đã gửi đề nghị tới CĐCS của bạn");
  };

  return (
    <>
      <section className="sec">
        <div className="wrap">
          <h1>Phúc lợi đoàn viên</h1>
          <p className="mut">
            Các chế độ hỗ trợ và đề nghị trực tuyến. Mức chi là mức mẫu để minh
            họa.
          </p>
          <div className="g3" style={{ marginTop: 20 }}>
            {INITIAL_WELFARE.map((w) => (
              <div className="card pad" key={w.t}>
                <div className="row sp">
                  <span className="tile cd" style={{ border: 0, padding: 0 }}>
                    <span className="ic">
                      <Icon name={w.n} size={22} />
                    </span>
                  </span>
                  <b className="price">{w.v}</b>
                </div>
                <h3 style={{ marginTop: 10 }}>{w.t}</h3>
                <p className="mut sm">{w.x}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap g2">
          <form className="card pad" onSubmit={handleSubmit}>
            <h2>Gửi đề nghị hỗ trợ</h2>
            <label htmlFor="wt">Loại hỗ trợ</label>
            <select
              id="wt"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              {INITIAL_WELFARE.map((w) => (
                <option key={w.t}>{w.t}</option>
              ))}
            </select>
            <label htmlFor="wn">Nội dung</label>
            <textarea
              id="wn"
              placeholder="Mô tả hoàn cảnh, thời gian…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <label htmlFor="wf">Hồ sơ kèm theo</label>
            <input type="file" id="wf" />
            <button
              className="btn r"
              style={{ marginTop: 16 }}
              type="submit"
            >
              Gửi đề nghị
            </button>
          </form>

          <div>
            <h2>Đề nghị của tôi</h2>
            <div>
              {myReq.map((r, idx) => (
                <div
                  className="card pad row sp"
                  style={{ marginBottom: 8 }}
                  key={`${r.t}-${idx}`}
                >
                  <div>
                    <b>{r.t}</b>
                    <div className="mut sm">Gửi ngày {r.d}</div>
                  </div>
                  <span className={`tag ${r.k}`}>{r.s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

const SURVEY_OPTIONS = [
  "Chuyến xe về quê",
  "Hội chợ Tết",
  "Quà Tết tận nơi",
  "Chương trình văn nghệ",
];

export function PhanAnhView() {
  const { showToast } = usePortal();
  const [content, setContent] = useState("");
  const [anon, setAnon] = useState(false);
  const [receipt, setReceipt] = useState<{ code: string; anon: boolean } | null>(
    null,
  );
  const [pick, setPick] = useState(0);
  const [surveyResults, setSurveyResults] = useState<number[] | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      showToast("Vui lòng nhập nội dung");
      return;
    }
    setReceipt({
      code: `PA-${Math.floor(10000 + Math.random() * 90000)}`,
      anon,
    });
    setContent("");
  };

  const handleVote = () => {
    const counts = [38, 27, 21, 14];
    counts[pick] += 1;
    setSurveyResults(counts);
  };

  const totalVotes = surveyResults
    ? surveyResults.reduce((a, b) => a + b, 0)
    : 0;

  return (
    <section className="sec">
      <div className="wrap g2">
        <form className="card pad" onSubmit={handleSubmit}>
          <h1 style={{ fontSize: "clamp(26px, 3vw, 36px)" }}>
            Phản ánh &amp; góp ý
          </h1>
          <p className="mut">
            Cán bộ phản hồi trong 3 ngày làm việc. Có thể gửi ẩn danh.
          </p>
          <label htmlFor="pk">Bạn cần</label>
          <select id="pk">
            <option>Phản ánh vi phạm quyền lợi</option>
            <option>Góp ý hoạt động công đoàn</option>
          </select>
          <label htmlFor="pn">Nội dung</label>
          <textarea
            id="pn"
            placeholder="Ví dụ: Công ty chậm trả lương tháng 11…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <label className="ck">
            <input
              type="checkbox"
              checked={anon}
              onChange={(e) => setAnon(e.target.checked)}
            />{" "}
            Gửi ẩn danh
          </label>
          <button className="btn r" type="submit">
            Gửi
          </button>
          {receipt && (
            <div className="banner b" style={{ margin: "16px 0 0" }}>
              <Icon name="check" size={20} />
              <div>
                Đã tiếp nhận. Mã tra cứu{" "}
                <span className="code">{receipt.code}</span>
                {receipt.anon ? " (ẩn danh)" : ""}. Phản hồi trong 3 ngày làm
                việc.
              </div>
            </div>
          )}
        </form>

        <div>
          <div className="card pad">
            {surveyResults ? (
              <>
                <h2>Kết quả khảo sát</h2>
                <p className="mut sm">
                  {totalVotes} người đã trả lời. Cảm ơn ý kiến của bạn.
                </p>
                <div className="bars res">
                  {SURVEY_OPTIONS.map((o, i) => (
                    <div
                      className="br"
                      key={o}
                      style={{
                        gridTemplateColumns:
                          "minmax(0, 9em) minmax(0, 1fr) 44px",
                      }}
                    >
                      <span>{o}</span>
                      <span className="t">
                        <i
                          style={{
                            width: `${(surveyResults[i] / totalVotes) * 100}%`,
                          }}
                        />
                      </span>
                      <b className="n" style={{ textAlign: "right" }}>
                        {Math.round((surveyResults[i] / totalVotes) * 100)}%
                      </b>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2>Khảo sát đang mở</h2>
                <p>
                  <b>
                    Bạn muốn công đoàn tổ chức hoạt động nào dịp Tết 2027?
                  </b>
                </p>
                {SURVEY_OPTIONS.map((o, i) => (
                  <label className="ck" key={o}>
                    <input
                      type="radio"
                      name="sv"
                      checked={pick === i}
                      onChange={() => setPick(i)}
                    />{" "}
                    {o}
                  </label>
                ))}
                <button
                  type="button"
                  className="btn b"
                  onClick={handleVote}
                >
                  Gửi ý kiến
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function TuVanLuatView() {
  const { myQ, setModal, setMyQ, showToast } = usePortal();
  const [lawF, setLawF] = useState("all");
  const [lawQ, setLawQ] = useState("");
  const [questionText, setQuestionText] = useState("");

  const visibleLaws = LAWS.filter((l) => lawF === "all" || l.k === lawF);
  const t = lawQ.toLowerCase().trim();
  const visibleQa = LAW_QA.filter(
    (q) =>
      (lawF === "all" || q[0] === lawF) &&
      (!t || `${q[1]} ${q[2]}`.toLowerCase().includes(t)),
  );

  const handleAskSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = questionText.trim();
    if (!trimmed) {
      showToast("Vui lòng nhập câu hỏi");
      return;
    }
    setMyQ((prev) => [
      { q: trimmed, s: "Đang chờ trả lời", k: "w" },
      ...prev,
    ]);
    setQuestionText("");
    showToast("Đã gửi câu hỏi tới luật sư cộng tác viên");
  };

  return (
    <>
      <section className="sec lawhero">
        <div className="wrap">
          <div className="ph" style={{ margin: 0 }}>
            <div>
              <h1>Tư vấn pháp luật</h1>
              <p>
                Tra cứu nhanh quy định hiện hành về nghĩa vụ quân sự, công đoàn,
                lao động, bảo hiểm xã hội. Không tìm thấy câu trả lời thì gửi
                câu hỏi cho luật sư cộng tác viên.
              </p>
            </div>
          </div>
          <label className="srch big" htmlFor="lq">
            <Icon name="search" size={20} />
            <input
              id="lq"
              type="text"
              placeholder="Gõ câu hỏi, ví dụ: tạm hoãn nhập ngũ, làm thêm giờ, phép năm…"
              value={lawQ}
              onChange={(e) => setLawQ(e.target.value)}
            />
          </label>
          <div className="chips" style={{ margin: "14px 0 0" }}>
            {[["all", "Tất cả"], ...LAWS.map((l) => [l.k, l.n])].map(
              ([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={`chip ${lawF === val ? "on" : ""}`}
                  onClick={() => setLawF(val)}
                >
                  {label}
                </button>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap g2">
          <div>
            <div className="lawdocs">
              {visibleLaws.map((l) => (
                <div className="ldoc" key={l.k}>
                  <span className="tag">{l.n}</span>
                  <b>{l.doc}</b>
                  <span className="mut sm">{l.st}</span>
                </div>
              ))}
            </div>
            <h2 style={{ marginTop: 20 }}>Hỏi đáp</h2>
            <div>
              {visibleQa.length > 0 ? (
                visibleQa.map((q, i) => {
                  const law = LAWS.find((l) => l.k === q[0]);
                  return (
                    <details
                      className="card qa"
                      key={q[1]}
                      open={i === 0}
                    >
                      <summary>
                        <span className="tag b">{law?.n}</span>
                        <b>{q[1]}</b>
                      </summary>
                      <p>{q[2]}</p>
                      <p className="cite">
                        <Icon name="doc" size={14} /> {q[3]} ·{" "}
                        {law?.doc.split(" số ")[0]}
                      </p>
                    </details>
                  );
                })
              ) : (
                <div className="card pad">
                  <p>
                    <b>Chưa có câu trả lời sẵn cho &ldquo;{lawQ}&rdquo;.</b>
                  </p>
                  <p className="mut">
                    Gửi câu hỏi ở khung bên cạnh, luật sư sẽ trả lời trong 3
                    ngày làm việc.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="side">
            <div className="card pad aicta">
              <img src="/img/ai-bot.webp" alt="Linh vật trợ lý AI" />
              <div>
                <h3>Hỏi nhanh trợ lý AI</h3>
                <p className="sm mut">
                  Trả lời ngay, có dẫn điều luật. Cần chắc chắn thì gửi câu hỏi
                  cho luật sư bên dưới.
                </p>
                <button
                  type="button"
                  className="btn b sm"
                  onClick={() => setModal({ type: "ai" })}
                >
                  Trò chuyện với AI
                </button>
              </div>
            </div>

            <form className="card pad" onSubmit={handleAskSubmit}>
              <h2>Gửi câu hỏi</h2>
              <p className="mut sm">
                Luật sư cộng tác viên trả lời trong 3 ngày làm việc. Câu hỏi hay
                được đăng ẩn danh vào mục Hỏi đáp.
              </p>
              <label htmlFor="lk">Lĩnh vực</label>
              <select id="lk">
                {LAWS.map((l) => (
                  <option key={l.k}>{l.n}</option>
                ))}
                <option>Khác</option>
              </select>
              <label htmlFor="lt">Câu hỏi của bạn</label>
              <textarea
                id="lt"
                placeholder="Ví dụ: Tôi nhận lệnh gọi nhập ngũ tháng 2, công ty có phải giữ chỗ làm cho tôi không?"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
              />
              <label className="ck">
                <input type="checkbox" /> Không hiện tên khi đăng công khai
              </label>
              <button className="btn r" style={{ width: "100%" }} type="submit">
                Gửi câu hỏi
              </button>
            </form>

            <div className="card pad">
              <h3>Câu hỏi của tôi</h3>
              <div>
                {myQ.map((q, idx) => (
                  <div
                    className="row sp"
                    key={`${q.q}-${idx}`}
                    style={{
                      padding: "8px 0",
                      borderBottom: "1px solid var(--line)",
                      flexWrap: "nowrap",
                    }}
                  >
                    <span className="sm">{q.q}</span>
                    <span className={`tag ${q.k}`}>{q.s}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card pad">
              <h3>Tư vấn trực tiếp</h3>
              <p className="sm">
                Thứ Năm hằng tuần, 14:00 – 16:30 tại Văn phòng Công đoàn phường.
                Miễn phí cho đoàn viên.
              </p>
              <button
                type="button"
                className="btn b sm"
                onClick={() => setModal({ type: "book", serviceId: "c0" })}
              >
                Đặt lịch tư vấn
              </button>
            </div>
          </div>
        </div>
        <div className="wrap">
          <p className="mut sm">
            Nội dung tóm tắt để tham khảo, không thay thế văn bản gốc. Văn bản
            cập nhật đến tháng 12/2026.
          </p>
        </div>
      </section>
    </>
  );
}

const REG_STEPS = [
  "Đã nộp hồ sơ",
  "CĐCS tiếp nhận",
  "Xét kết nạp",
  "Trao quyết định, thẻ",
];

export function DangKyView() {
  const { reg, setReg, showToast } = usePortal();
  const [phone, setPhone] = useState("");
  const [lookupInput, setLookupInput] = useState("");
  const [lookupResult, setLookupResult] = useState<{
    code: string;
    s: number;
    isOwn: boolean;
  } | null>(null);

  const handleRegSubmit = (e: FormEvent) => {
    e.preventDefault();
    setReg({
      code: `HS-${Math.floor(100000 + Math.random() * 900000)}`,
      p: phone,
      s: 0,
    });
    window.scrollTo(0, 0);
    showToast("Đã nộp hồ sơ gia nhập Công đoàn");
  };

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    const v = lookupInput.trim();
    if (!v) return;
    if (
      reg &&
      (v === reg.code || v.replace(/\s/g, "") === reg.p.replace(/\s/g, ""))
    ) {
      setLookupResult({ code: reg.code, s: reg.s, isOwn: true });
    } else {
      setLookupResult({ code: "HS-482193", s: 2, isOwn: false });
    }
  };

  return (
    <>
      <section className="sec lawhero">
        <div className="wrap">
          <h1>Đăng ký tham gia Công đoàn</h1>
          <p>
            Nộp hồ sơ kết nạp đoàn viên trực tuyến, theo dõi trạng thái ngay
            trên web. Miễn phí, không cần đến trụ sở.
          </p>
        </div>
      </section>

      <section className="sec">
        <div className="wrap g2">
          <div>
            {reg ? (
              <div className="card pad">
                <div className="ok">
                  <Icon name="check" size={36} />
                </div>
                <h2>Đã nộp hồ sơ thành công</h2>
                <p>
                  Mã hồ sơ <span className="code">{reg.code}</span>. Lưu mã để
                  tra cứu. Cán bộ sẽ gọi số <b>{reg.p}</b> để xác minh.
                </p>
                <div className="track">
                  {REG_STEPS.map((t, i) => (
                    <div className={`tr ${i <= reg.s ? "on" : ""}`} key={t}>
                      <i />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn"
                  style={{ marginTop: 12 }}
                  onClick={() => setReg(null)}
                >
                  Nộp hồ sơ khác
                </button>
              </div>
            ) : (
              <form className="card pad" onSubmit={handleRegSubmit}>
                <h2>Phiếu đăng ký gia nhập</h2>
                <div className="f2">
                  <div>
                    <label htmlFor="r_n">Họ và tên *</label>
                    <input type="text" id="r_n" required />
                  </div>
                  <div>
                    <label htmlFor="r_b">Ngày sinh *</label>
                    <input
                      type="text"
                      id="r_b"
                      required
                      placeholder="dd/mm/yyyy"
                    />
                  </div>
                </div>
                <div className="f2">
                  <div>
                    <label htmlFor="r_g">Giới tính</label>
                    <select id="r_g">
                      <option>Nữ</option>
                      <option>Nam</option>
                      <option>Khác</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="r_id">Số CCCD *</label>
                    <input
                      type="text"
                      id="r_id"
                      required
                      inputMode="numeric"
                    />
                  </div>
                </div>
                <div className="f2">
                  <div>
                    <label htmlFor="r_p">Điện thoại *</label>
                    <input
                      type="tel"
                      id="r_p"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="r_e">Email</label>
                    <input type="text" id="r_e" />
                  </div>
                </div>
                <label htmlFor="r_t">Bạn là *</label>
                <select id="r_t">
                  <option>Người lao động có hợp đồng lao động</option>
                  <option>
                    Người lao động tự do, không có quan hệ lao động (tiểu
                    thương, xe ôm, giúp việc…)
                  </option>
                  <option>
                    Người nước ngoài, hợp đồng lao động từ 12 tháng
                  </option>
                </select>
                <div className="f2">
                  <div>
                    <label htmlFor="r_w">Nơi làm việc *</label>
                    <input
                      type="text"
                      id="r_w"
                      required
                      placeholder="Tên cơ quan, doanh nghiệp, sạp chợ…"
                    />
                  </div>
                  <div>
                    <label htmlFor="r_j">Nghề nghiệp</label>
                    <input type="text" id="r_j" />
                  </div>
                </div>
                <label htmlFor="r_c">Công đoàn cơ sở muốn sinh hoạt</label>
                <select id="r_c">
                  <option>Để Công đoàn phường bố trí</option>
                  {CDCS_LIST.map((c) => (
                    <option key={c[0]}>{c[0]}</option>
                  ))}
                </select>
                <label htmlFor="r_f">Ảnh CCCD hai mặt</label>
                <input type="file" id="r_f" accept="image/*" multiple />
                <label className="ck">
                  <input type="checkbox" required /> Tôi tự nguyện gia nhập Công
                  đoàn Việt Nam, tán thành Điều lệ và đóng đoàn phí theo quy
                  định
                </label>
                <button className="btn r" style={{ width: "100%" }} type="submit">
                  Nộp hồ sơ
                </button>
              </form>
            )}

            <form
              className="card pad"
              style={{ marginTop: 16 }}
              onSubmit={handleLookup}
            >
              <h3>Tra cứu hồ sơ đã nộp</h3>
              <div
                className="row"
                style={{ flexWrap: "nowrap", marginTop: 8 }}
              >
                <input
                  type="text"
                  placeholder="Mã hồ sơ hoặc số điện thoại"
                  aria-label="Mã hồ sơ"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                />
                <button className="btn b" type="submit">
                  Tra cứu
                </button>
              </div>
              {lookupResult && (
                <>
                  <div className="track" style={{ marginTop: 12 }}>
                    {REG_STEPS.map((t, i) => (
                      <div
                        className={`tr ${i <= lookupResult.s ? "on" : ""}`}
                        key={t}
                      >
                        <i />
                        <span>{t}</span>
                      </div>
                    ))}
                  </div>
                  <p className="sm mut">
                    Hồ sơ {lookupResult.code}
                    {lookupResult.isOwn ? "" : " (ví dụ mẫu)"}
                  </p>
                </>
              )}
            </form>
          </div>

          <div className="side">
            <div className="card pad">
              <h3>Ai được gia nhập?</h3>
              <ul className="ul">
                <li>Người lao động Việt Nam có hợp đồng lao động.</li>
                <li>Người lao động tự do, không có quan hệ lao động.</li>
                <li>Người nước ngoài làm việc theo hợp đồng từ 12 tháng trở lên.</li>
              </ul>
              <p
                className="sm"
                style={{
                  color: "var(--redT)",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Icon name="doc" size={14} /> Điều 5, Luật Công đoàn 2024
              </p>
            </div>

            <div className="card pad">
              <h3>Quy trình 4 bước</h3>
              {[
                "Nộp phiếu trực tuyến",
                "CĐCS tiếp nhận, liên hệ xác minh",
                "Ban Chấp hành xét kết nạp",
                "Nhận quyết định và thẻ đoàn viên điện tử",
              ].map((t, i) => (
                <div className="stp" key={t}>
                  <b>{i + 1}</b>
                  <span>{t}</span>
                </div>
              ))}
              <p className="mut sm">Thường trong 7 – 15 ngày làm việc.</p>
            </div>

            <div className="card pad">
              <h3>Quyền lợi đoàn viên</h3>
              <ul className="ul">
                <li>Được tư vấn, bảo vệ quyền lợi hợp pháp miễn phí</li>
                <li>Thăm hỏi ốm đau, hiếu hỉ, hỗ trợ khó khăn</li>
                <li>Ưu đãi từ 126 đối tác, Chợ Công đoàn</li>
                <li>Tham gia sự kiện, du lịch có hỗ trợ</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function NemGuongView() {
  const { setModal } = usePortal();
  const [year, setYear] = useState("2026");
  const [cat, setCat] = useState("Tất cả");

  const list = HONOREES.filter(
    (x) => x.y === year && (cat === "Tất cả" || x.c === cat),
  );

  return (
    <section className="sec">
      <div className="wrap">
        <div className="ph">
          <div>
            <h1>Đoàn viên nêu gương</h1>
            <p className="mut">
              Những đoàn viên tiêu biểu được Công đoàn phường biểu dương. Danh
              sách mẫu minh họa.
            </p>
          </div>
          <div className="chips" style={{ margin: 0 }}>
            {["2026", "2025"].map((y) => (
              <button
                key={y}
                type="button"
                className={`chip ${year === y ? "on" : ""}`}
                onClick={() => setYear(y)}
              >
                Năm {y}
              </button>
            ))}
          </div>
        </div>

        <div className="chips">
          {[
            "Tất cả",
            "Lao động giỏi",
            "Người tốt việc tốt",
            "Giỏi việc nước, đảm việc nhà",
            "Cán bộ công đoàn tiêu biểu",
          ].map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${cat === c ? "on" : ""}`}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="g3">
          {list.length > 0 ? (
            list.map((x, i) => (
              <article className="card ngc" key={x.n}>
                <div className="ngh">
                  <span
                    className="av"
                    style={{
                      width: 64,
                      height: 64,
                      fontSize: 24,
                      background: `hsl(${350 + i * 35} 60% 38%)`,
                    }}
                  >
                    {x.n.split(" ").slice(-1)[0]?.[0]}
                  </span>
                  <div>
                    <h3>{x.n}</h3>
                    <div className="mut sm">
                      {x.r} · {x.u}
                    </div>
                    <span className="tag" style={{ marginTop: 6 }}>
                      {x.c}
                    </span>
                  </div>
                </div>
                <p>{x.a}</p>
                <div className="aw2">
                  <Icon name="star" size={16} /> {x.aw} · {x.y}
                </div>
              </article>
            ))
          ) : (
            <p className="mut">Chưa có đoàn viên ở nhóm này.</p>
          )}
        </div>

        <div className="banner r" style={{ marginTop: 20 }}>
          <Icon name="heart" size={22} />
          <div style={{ flex: 1 }}>
            <b>Bạn biết một đoàn viên đáng nêu gương?</b> Giới thiệu để Công
            đoàn phường ghi nhận và biểu dương.
          </div>
          <button
            type="button"
            className="btn r"
            onClick={() => setModal({ type: "nominate" })}
          >
            Giới thiệu đoàn viên
          </button>
        </div>
      </div>
    </section>
  );
}

export function HocChungChiView() {
  const { myCr, needAuth, setModal } = usePortal();
  const [cat, setCat] = useState("Tất cả");
  const list = COURSES.filter((c) => cat === "Tất cả" || c.c === cat);

  return (
    <>
      <section className="sec lawhero">
        <div className="wrap">
          <h1>Đăng ký học chứng chỉ</h1>
          <p>
            Lớp bồi dưỡng, chứng chỉ do Công đoàn phường phối hợp với cơ sở đào
            tạo tổ chức. Đoàn viên được giảm học phí, học buổi tối và cuối tuần.
            Học phí đóng trực tiếp tại cơ sở đào tạo, không thanh toán trên web.
          </p>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="ph">
            <div className="chips" style={{ margin: 0 }}>
              {["Tất cả", "Nghiệp vụ", "Ngoại ngữ", "Tin học", "Kỹ năng mềm"].map(
                (c) => (
                  <button
                    key={c}
                    type="button"
                    className={`chip ${cat === c ? "on" : ""}`}
                    onClick={() => setCat(c)}
                  >
                    {c}
                  </button>
                ),
              )}
            </div>
            {myCr.length > 0 && (
              <span className="tag ok">
                Bạn đã đăng ký {myCr.length} khóa
              </span>
            )}
          </div>

          <div className="g3">
            {list.map((c) => {
              const fee = (c.fee * (100 - c.off)) / 100;
              const mine = myCr.find((m) => m.k === c.k);
              return (
                <article className="card crs" key={c.k}>
                  <PhotoBox hue={c.hue} icon={c.ico} />
                  <div className="pad">
                    <span className="tag b">{c.c}</span>
                    <h3 style={{ margin: "8px 0 4px" }}>{c.n}</h3>
                    <p
                      className="sm"
                      style={{
                        color: "var(--redT)",
                        fontWeight: 600,
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Icon name="star" size={14} /> {c.cert}
                    </p>
                    <ul className="crm">
                      <li>
                        <Icon name="cal" size={16} /> Khai giảng {c.st} ·{" "}
                        {c.dur}
                      </li>
                      <li>
                        <Icon name="users" size={16} /> Còn {c.seat} chỗ
                      </li>
                      <li>
                        <Icon name="info" size={16} /> {c.sch.join(" hoặc ")}
                      </li>
                    </ul>
                    <div
                      className="row sp"
                      style={{ marginTop: 10, alignItems: "end" }}
                    >
                      <div>
                        {c.fee ? (
                          <>
                            <s className="mut sm">{vnd(c.fee)}</s>
                            <div className="price">
                              {fee ? vnd(fee) : "Miễn phí"}
                            </div>
                            <span className="sm ok">
                              Đoàn viên giảm {c.off}%
                            </span>
                          </>
                        ) : (
                          <>
                            <div className="price">Miễn phí</div>
                            <span className="sm mut">
                              Dành cho cán bộ CĐCS
                            </span>
                          </>
                        )}
                      </div>
                      {mine ? (
                        <span className="tag ok">
                          <Icon name="check" size={14} /> Đã đăng ký
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="btn r"
                          onClick={() => {
                            if (needAuth()) return;
                            setModal({ type: "courseReg", courseKey: c.k });
                          }}
                        >
                          Đăng ký
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {myCr.length > 0 && (
            <>
              <h2 style={{ marginTop: 28 }}>Khóa học của tôi</h2>
              <table className="stack">
                <thead>
                  <tr>
                    <th>Khóa học</th>
                    <th>Lớp</th>
                    <th>Mã đăng ký</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {myCr.map((m) => {
                    const course = COURSES.find((c) => c.k === m.k);
                    return (
                      <tr key={m.code}>
                        <td data-l="Khóa học">
                          <b>{course?.n}</b>
                        </td>
                        <td data-l="Lớp">{m.sch}</td>
                        <td data-l="Mã đăng ký">
                          <span className="code">{m.code}</span>
                        </td>
                        <td data-l="Trạng thái">
                          <span className="tag w">Chờ xác nhận</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </>
          )}

          <p className="mut sm" style={{ marginTop: 16 }}>
            Danh sách khóa học, lịch và học phí là mẫu minh họa.
          </p>
        </div>
      </section>
    </>
  );
}

export function DvCongDoanView() {
  const { setModal } = usePortal();

  return (
    <section className="sec">
      <div className="wrap">
        <h1>Đặt dịch vụ công đoàn</h1>
        <p className="mut">
          Phòng họp, hội trường, khám sức khỏe và tour do công đoàn tổ chức.
        </p>
        <div className="g4" style={{ marginTop: 20 }}>
          {UNION_SERVICES.map((s, i) => (
            <div className="card" key={s.n}>
              <PhotoBox hue={s.h} icon={s.i} im={s.im} />
              <div className="pad">
                <h3>{s.n}</h3>
                <p className="mut sm">{s.x}</p>
                <button
                  type="button"
                  className="btn r"
                  style={{ width: "100%", marginTop: 8 }}
                  onClick={() => setModal({ type: "book", serviceId: `c${i}` })}
                >
                  Đặt lịch
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

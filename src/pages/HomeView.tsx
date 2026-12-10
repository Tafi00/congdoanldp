import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../components/Icon";
import { AiMessageList, EventRow } from "../components/SharedCards";
import { usePortal } from "../context/PortalContext";
import {
  ACTIVITIES,
  FB_URL,
  GOV_LINKS,
  SPONSORS,
  type IconName,
  type PageId,
} from "../data/portalData";

const HIGHLIGHTS: [string, string, string][] = [
  ["3.240", "đoàn viên", "+412 so với 2025"],
  ["48", "công đoàn cơ sở", "6 CĐCS thành lập mới"],
  ["1.860", "lượt thăm hỏi, trợ cấp", "ốm đau, hiếu hỉ, khó khăn"],
  ["12", "Mái ấm Công đoàn", "trao tặng trong năm"],
  ["5.100", "suất quà Tết 2026", "và 320 vé xe về quê"],
  ["126", "đối tác ưu đãi", "giảm 10 – 30% cho đoàn viên"],
];

const AWARDS: [IconName, string, string][] = [
  ["star", 'Cờ "Đơn vị xuất sắc"', "Phong trào CNVCLĐ và hoạt động Công đoàn 2026"],
  ["users", "Thỏa ước lao động tập thể", "31 doanh nghiệp đã ký"],
  ["law", "Tư vấn pháp luật", "640 lượt, 96% hài lòng"],
];

const QUICK_TILES: ["cd" | "cg", IconName, string, PageId][] = [
  ["cd", "users", "Đăng ký tham gia Công đoàn", "dang-ky"],
  ["cd", "law", "Tư vấn pháp luật", "tu-van-luat"],
  ["cd", "star", "Đoàn viên nêu gương", "nem-guong"],
  ["cd", "doc", "Đăng ký học chứng chỉ", "hoc-chung-chi"],
  ["cd", "gift", "Phúc lợi & hỗ trợ", "phuc-loi"],
  ["cd", "home", "Đặt phòng họp, khám SK, tour", "dv-congdoan"],
  ["cg", "shop", "Chợ Công đoàn", "cho"],
  ["cg", "tool", "Đặt dịch vụ", "dich-vu"],
  ["cd", "chat", "Phản ánh & khảo sát", "phan-anh"],
];

export function HomeView() {
  const { askAi, events, goTo, pins, setModal } = usePortal();
  const [aiInput, setAiInput] = useState("");
  const [actFilter, setActFilter] = useState("Tất cả");
  const stripRef = useRef<HTMLDivElement | null>(null);

  const filteredActivities = ACTIVITIES.filter(
    (a) => actFilter === "Tất cả" || a.c === actFilter,
  ).slice(0, 6);

  const handleAiSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;
    askAi(aiInput);
    setAiInput("");
  };

  const scrollStrip = (dir: -1 | 1) => {
    if (!stripRef.current) return;
    stripRef.current.scrollBy({
      left: stripRef.current.clientWidth * 0.8 * dir,
      behavior: "smooth",
    });
  };

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="hl">
            <h1>Công đoàn phường Sài Gòn</h1>
            <p>
              Hoạt động, quyền lợi và đời sống cộng đồng của đoàn viên trong
              phường, ở một nơi. Hỏi trợ lý AI bất cứ lúc nào.
            </p>
            <div className="sky">
              <img
                src="/img/cd-tongket.webp"
                alt="Hội nghị tổng kết hoạt động Công đoàn phường Sài Gòn năm 2026"
              />
              {pins[0] && (
                <Link
                  className="skypin"
                  to="/tin-tuc"
                  onClick={(e) => {
                    e.preventDefault();
                    goTo("tin-tuc");
                  }}
                >
                  <Icon name="pin" size={16} /> {pins[0].t}
                </Link>
              )}
            </div>
          </div>

          <div className="ai card" id="ai">
            <img className="aibot" src="/img/ai-bot.webp" alt="" />
            <div className="aih">
              <img
                className="aio"
                src="/img/ai-bust.webp"
                alt="Linh vật trợ lý AI"
              />
              <div>
                <b>Trợ lý AI Công đoàn</b>
                <div className="sm mut">
                  Hỏi về quyền lợi, thủ tục, luật lao động, nghĩa vụ quân sự
                </div>
              </div>
            </div>
            <AiMessageList />
            <div className="aisug">
              {[
                "Làm thêm giờ tối đa bao nhiêu?",
                "Thủ tục xin hỗ trợ ốm đau?",
                "Sinh viên có được hoãn nhập ngũ?",
                "Tết này công đoàn có chương trình gì?",
              ].map((q) => (
                <button key={q} type="button" onClick={() => askAi(q)}>
                  {q}
                </button>
              ))}
            </div>
            <form className="aiin" onSubmit={handleAiSubmit}>
              <input
                type="text"
                id="aiq"
                placeholder="Nhập câu hỏi của bạn…"
                aria-label="Câu hỏi cho trợ lý AI"
                autoComplete="off"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
              />
              <button className="btn r" id="aisend" type="submit">
                Gửi
              </button>
            </form>
            <p className="sm mut" style={{ margin: "6px 0 0" }}>
              AI có thể nhầm. Việc quan trọng hãy hỏi cán bộ hoặc mục Tư vấn
              pháp luật.
            </p>
          </div>
        </div>
      </section>

      <div className="ticker">
        <div className="wrap">
          <b>
            <Icon name="bell" size={16} /> Thông báo
          </b>
          <div className="tk">
            {pins.map((p, idx) => (
              <Link
                key={`${p.t}-${idx}`}
                to="/tin-tuc"
                onClick={(e) => {
                  e.preventDefault();
                  goTo("tin-tuc");
                }}
              >
                {p.t} <span>{p.d}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <section className="sec">
        <div className="wrap">
          <div className="ph">
            <div>
              <h2 style={{ margin: 0 }}>Điểm nổi bật năm 2026</h2>
              <p className="mut">
                Số liệu mẫu minh họa, cập nhật đến tháng 12/2026.
              </p>
            </div>
            <Link
              className="btn"
              to="/gioi-thieu"
              onClick={(e) => {
                e.preventDefault();
                goTo("gioi-thieu");
              }}
            >
              Về Công đoàn phường
            </Link>
          </div>
          <div className="hlg">
            {HIGHLIGHTS.map(([val, label, sub], i) => (
              <div className={`hlt ${i === 0 ? "big" : ""}`} key={label}>
                <b>{val}</b>
                <span>{label}</span>
                <small>{sub}</small>
              </div>
            ))}
          </div>
          <div className="awards">
            {AWARDS.map(([icon, title, sub]) => (
              <div className="aw" key={title}>
                <span className="ic">
                  <Icon name={icon} size={22} />
                </span>
                <div>
                  <b>{title}</b>
                  <div className="sm mut">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec soft">
        <div className="wrap">
          <div className="ph">
            <div>
              <h2 style={{ margin: 0 }}>Hoạt động công đoàn</h2>
              <p className="mut">
                Ảnh thật từ các chương trình của Công đoàn phường Sài Gòn.
              </p>
            </div>
            <div className="chips" style={{ margin: 0 }}>
              {["Tất cả", "Chăm lo", "Phong trào", "Văn hóa – thể thao"].map(
                (c) => (
                  <button
                    key={c}
                    type="button"
                    className={`chip ${c === actFilter ? "on" : ""}`}
                    onClick={() => setActFilter(c)}
                  >
                    {c}
                  </button>
                ),
              )}
            </div>
          </div>
          <div className="mosaic">
            {filteredActivities.map((a, i) => {
              const realIdx = ACTIVITIES.findIndex((x) => x.im === a.im);
              return (
                <figure
                  key={a.im}
                  className={`act ${i === 0 ? "lead" : ""}`}
                  onClick={() =>
                    setModal({
                      type: "albumLightbox",
                      albumIndex: realIdx >= 0 ? realIdx : 0,
                    })
                  }
                >
                  <img src={`/img/${a.im}.webp`} alt="" loading="lazy" />
                  <figcaption>
                    <span className="tag">{a.c}</span>
                    <b>{a.t}</b>
                    {a.d ? <span className="sm">{a.d}</span> : null}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="ph">
            <div>
              <h2 style={{ margin: 0 }}>Tư liệu hoạt động</h2>
              <p className="mut">
                Album ảnh các chương trình, bấm để xem lớn. Đoàn viên đăng thêm
                video, ảnh ở Cộng đồng.
              </p>
            </div>
            <Link
              className="btn b"
              to="/bang-tin"
              onClick={(e) => {
                e.preventDefault();
                goTo("bang-tin");
              }}
            >
              Xem tất cả trong Cộng đồng
            </Link>
          </div>
          <div className="docs-strip" id="strip" ref={stripRef}>
            {ACTIVITIES.map((a, idx) => (
              <button
                key={a.im}
                type="button"
                className="vthumb"
                onClick={() =>
                  setModal({ type: "albumLightbox", albumIndex: idx })
                }
              >
                <img src={`/img/${a.im}.webp`} alt="" loading="lazy" />
                <span className="vtag">Ảnh</span>
                <span className="vcap">{a.t}</span>
              </button>
            ))}
          </div>
          <div
            className="row"
            style={{ justifyContent: "flex-end", marginTop: 10 }}
          >
            <button
              type="button"
              className="btn sm"
              aria-label="Trước"
              onClick={() => scrollStrip(-1)}
            >
              ←
            </button>
            <button
              type="button"
              className="btn sm"
              aria-label="Sau"
              onClick={() => scrollStrip(1)}
            >
              →
            </button>
          </div>
        </div>
      </section>

      <section className="sec gov">
        <div className="wrap">
          <h2>Liên kết chính thống</h2>
          <div className="govs">
            {GOV_LINKS.map((g) => (
              <a
                key={g.u}
                className="govb"
                href={g.u}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="gm">{g.m}</span>
                <span>
                  <b>{g.n}</b>
                  <small>{g.u.replace("https://", "")}</small>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap g2">
          <div>
            <h2>Sự kiện sắp tới</h2>
            {events.slice(0, 3).map((ev, i) => (
              <EventRow key={ev.t} event={ev} index={i} />
            ))}
          </div>
          <div>
            <h2>Làm nhanh</h2>
            <div className="tiles">
              {QUICK_TILES.map(([zone, icon, label, target]) => (
                <Link
                  key={target}
                  className={`tile ${zone}`}
                  to={`/${target}`}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(target);
                  }}
                >
                  <span className="ic">
                    <Icon name={icon} size={22} />
                  </span>
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="fbband">
            <span className="fbi">
              <Icon name="fb" size={30} />
            </span>
            <div style={{ flex: 1, minWidth: 220 }}>
              <b style={{ fontSize: 20 }}>
                Công đoàn phường Sài Gòn - Tp. Hồ Chí Minh
              </b>
              <p style={{ margin: "4px 0 0" }}>
                Trang Facebook chính thức. Theo dõi để cập nhật hoạt động, hình
                ảnh và thông báo mới nhất.
              </p>
            </div>
            <a
              className="btn"
              style={{
                background: "#fff",
                color: "#1877f2",
                borderColor: "#fff",
              }}
              href={FB_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Theo dõi trên Facebook
            </a>
          </div>
        </div>
      </section>

      <section className="sec spons">
        <div className="wrap">
          <div className="ph">
            <div>
              <h2 style={{ margin: 0 }}>Đơn vị tài trợ và đồng hành</h2>
              <p className="mut">
                Cảm ơn các đơn vị đã đồng hành chăm lo cho đoàn viên. Tên đơn vị
                là mẫu minh họa.
              </p>
            </div>
            <button
              type="button"
              className="btn"
              onClick={() => setModal({ type: "sponsor" })}
            >
              Trở thành nhà tài trợ
            </button>
          </div>
          {(
            [
              ["Nhà tài trợ vàng", "gold"],
              ["Đơn vị đồng hành", ""],
            ] as const
          ).map(([tier, cls]) => (
            <div className="sptier" key={tier}>
              <span className="sm mut">{tier}</span>
              <div className={`splogos ${cls}`}>
                {SPONSORS.filter((x) => x.t === tier).map((x) => (
                  <div className="splogo" title={x.n} key={x.n}>
                    <span className="sp-i" style={{ background: x.c }}>
                      {x.n
                        .split(" ")
                        .map((w) => w[0])
                        .slice(-2)
                        .join("")}
                    </span>
                    <span>
                      <b>{x.n}</b>
                      <small>{x.s}</small>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

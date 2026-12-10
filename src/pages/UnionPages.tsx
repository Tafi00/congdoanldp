import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Icon, PhotoBox } from "../components/Icon";
import { EventRow } from "../components/SharedCards";
import { usePortal } from "../context/PortalContext";
import {
  COURSE_CATS,
  DOC_KINDS,
  HONOREE_CATS,
  NEWS_CATS,
  REG_STEPS,
  vnd,
} from "../data/portalData";
import {
  api,
  uploadMediaFile,
  type CourseDto,
  type DocDto,
  type HonoreeDto,
  type LawDocDto,
  type LawQaDto,
  type MembershipAppDto,
  type MyCourseDto,
  type MyLawQuestionDto,
  type NewsDto,
  type ServiceDto,
  type SurveyDto,
  type WelfareProgramDto,
  type WelfareRequestDto,
} from "../lib/api";

export function TinTucView() {
  const { setModal } = usePortal();
  const [items, setItems] = useState<NewsDto[]>([]);
  const [chip, setChip] = useState("Tất cả");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void api
      .getNews(chip)
      .then((res) => setItems(res.items))
      .finally(() => setLoading(false));
  }, [chip]);

  return (
    <section className="sec">
      <div className="wrap">
        <div className="ph">
          <div>
            <h1>Tin tức &amp; thông báo</h1>
            <p className="mut">
              Thông báo chính thức được ghim lên đầu Bảng tin Cộng đồng. Bấm vào
              bài viết để xem chi tiết.
            </p>
          </div>
        </div>
        <div className="chips">
          {NEWS_CATS.map((c) => (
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
        {loading ? (
          <div className="loading-box">Đang tải tin tức…</div>
        ) : (
          <div className="g3">
            {items.map((n) => (
              <article
                className="card"
                key={n.id}
                style={{ cursor: "pointer" }}
                onClick={() => setModal({ type: "newsDetail", item: n })}
              >
                <PhotoBox hue={n.h} icon="img" imageUrl={n.imageUrl} />
                <div className="pad">
                  <span className="tag">{n.c}</span>
                  <h3 style={{ margin: "8px 0" }}>{n.t}</h3>
                  <p className="mut sm">{n.x}</p>
                  <span className="mut sm">{n.d}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function GioiThieuView() {
  const { bch, goTo, unionUnits } = usePortal();
  const [filter, setFilter] = useState("");
  const rows = unionUnits.filter((c) =>
    c.name.toLowerCase().includes(filter.toLowerCase()),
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
            {bch.map((b, i) => (
              <div className="card pad row" key={b.id}>
                <span
                  className="av"
                  style={{
                    width: 52,
                    height: 52,
                    background: `hsl(${350 + i * 25} 55% 40%)`,
                  }}
                >
                  {b.fullName.split(" ").slice(-1)[0]?.[0]}
                </span>
                <div>
                  <b>{b.fullName}</b>
                  <div className="mut sm">{b.position}</div>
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
                  <tr key={c.id}>
                    <td data-l="Công đoàn cơ sở">
                      <b>{c.name}</b>
                    </td>
                    <td data-l="Khu vực">{c.area}</td>
                    <td data-l="Đoàn viên" className="n">
                      {c.memberCount}
                    </td>
                    <td data-l="Chủ tịch CĐCS">{c.chairName}</td>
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
          <p className="mut sm">
            Đang hiện {rows.length} trên 48 CĐCS tiêu biểu.
          </p>
        </div>
      </section>
    </>
  );
}

export function VanBanView() {
  const [docs, setDocs] = useState<DocDto[]>([]);
  const [chip, setChip] = useState("Tất cả");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    void api
      .getDocuments(chip)
      .then((res) => setDocs(res.items))
      .finally(() => setLoading(false));
  }, [chip]);

  return (
    <section className="sec">
      <div className="wrap">
        <h1>Văn bản &amp; biểu mẫu</h1>
        <p className="mut">
          Tra cứu văn bản chỉ đạo và tải biểu mẫu thủ tục từ hệ thống.
        </p>
        <div className="chips" style={{ marginTop: 16 }}>
          {DOC_KINDS.map((c) => (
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
        {loading ? (
          <div className="loading-box">Đang tải văn bản…</div>
        ) : (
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
              {docs.map((d) => (
                <tr key={d.id}>
                  <td data-l="Số hiệu" style={{ whiteSpace: "nowrap" }}>
                    <b>{d.s}</b>
                  </td>
                  <td data-l="Tên văn bản">{d.t}</td>
                  <td data-l="Loại">
                    <span className="tag b">{d.k}</span>
                  </td>
                  <td data-l="Ngày ban hành">{d.d}</td>
                  <td data-l="">
                    <a
                      className="btn sm"
                      href={d.fileUrl || api.documentDownloadUrl(d.id)}
                      download
                    >
                      <Icon name="doc" size={16} /> Tải về
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

export function SuKienView() {
  const { activities, events, goTo } = usePortal();

  return (
    <section className="sec">
      <div className="wrap g2">
        <div>
          <h1>Sự kiện</h1>
          <p className="mut">
            Đăng ký tham gia trực tuyến, lưu lịch sử đăng ký vào Hồ sơ của bạn.
          </p>
          {events.map((ev) => (
            <EventRow key={ev.id} event={ev} />
          ))}
        </div>
        <div>
          <div className="card pad" style={{ marginTop: 8 }}>
            <h3>Album sự kiện gần đây</h3>
            <div className="alb" style={{ marginTop: 12 }}>
              {activities.slice(0, 9).map((a) => (
                <div key={a.id}>
                  <img src={a.imageUrl} alt="" loading="lazy" />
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
  const { requireLogin, showToast, user } = usePortal();
  const [programs, setPrograms] = useState<WelfareProgramDto[]>([]);
  const [myReq, setMyReq] = useState<WelfareRequestDto[]>([]);
  const [selectedProgram, setSelectedProgram] = useState("");
  const [content, setContent] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const res = await api.getWelfare();
    setPrograms(res.programs);
    setMyReq(res.myRequests);
    setSelectedProgram((cur) => cur || res.programs[0]?.t || "");
  }, []);

  useEffect(() => {
    void load();
  }, [load, user?.id]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (requireLogin("Đăng nhập để gửi đề nghị hỗ trợ phúc lợi")) return;
    setSubmitting(true);
    try {
      const created = await api.createWelfareRequest({
        programTitle: selectedProgram,
        content,
        attachmentUrl,
      });
      setMyReq((prev) => [created, ...prev]);
      setContent("");
      setAttachmentUrl("");
      e.currentTarget.reset();
      showToast("Đã gửi đề nghị hỗ trợ tới CĐCS và Văn phòng Công đoàn");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể gửi đề nghị");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="sec">
        <div className="wrap">
          <h1>Phúc lợi đoàn viên</h1>
          <p className="mut">
            Các chế độ hỗ trợ và đề nghị trực tuyến lưu trực tiếp trên hệ thống.
          </p>
          <div className="g3" style={{ marginTop: 20 }}>
            {programs.map((w) => (
              <div className="card pad" key={w.id}>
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
              value={selectedProgram}
              onChange={(e) => setSelectedProgram(e.target.value)}
            >
              {programs.map((w) => (
                <option key={w.id}>{w.t}</option>
              ))}
            </select>
            <label htmlFor="wn">Nội dung *</label>
            <textarea
              id="wn"
              required
              placeholder="Mô tả hoàn cảnh, thời gian…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <label htmlFor="wf">Hồ sơ kèm theo (ảnh / PDF)</label>
            <input
              type="file"
              id="wf"
              accept="image/*,.pdf"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setUploading(true);
                try {
                  const up = await uploadMediaFile(f);
                  setAttachmentUrl(up.url);
                  showToast("Đã đính kèm tệp hồ sơ");
                } catch (err) {
                  showToast(
                    err instanceof Error ? err.message : "Lỗi tải tệp",
                  );
                } finally {
                  setUploading(false);
                }
              }}
            />
            {attachmentUrl && <p className="sm ok">✓ Đã tải hồ sơ đính kèm</p>}
            <button
              className="btn r"
              style={{ marginTop: 16 }}
              type="submit"
              disabled={submitting || uploading}
            >
              {uploading
                ? "Đang tải tệp…"
                : submitting
                  ? "Đang gửi…"
                  : "Gửi đề nghị"}
            </button>
          </form>

          <div>
            <h2>Đề nghị của tôi</h2>
            {!user ? (
              <div className="card pad mut sm">
                Đăng nhập để theo dõi trạng thái các đề nghị phúc lợi của bạn.
              </div>
            ) : myReq.length > 0 ? (
              myReq.map((r) => (
                <div
                  className="card pad row sp"
                  style={{ marginBottom: 8 }}
                  key={r.id}
                >
                  <div>
                    <b>{r.t}</b>
                    <div className="mut sm">Gửi ngày {r.d}</div>
                  </div>
                  <span className={`tag ${r.k}`}>{r.s}</span>
                </div>
              ))
            ) : (
              <div className="card pad mut sm">
                Bạn chưa gửi đề nghị hỗ trợ nào.
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export function PhanAnhView() {
  const { showToast } = usePortal();
  const [kind, setKind] = useState("Phản ánh vi phạm quyền lợi");
  const [content, setContent] = useState("");
  const [anon, setAnon] = useState(false);
  const [receipt, setReceipt] = useState<{ code: string; anon: boolean } | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);

  const [survey, setSurvey] = useState<SurveyDto | null>(null);
  const [pick, setPick] = useState(0);
  const [voted, setVoted] = useState(false);

  useEffect(() => {
    void api.getActiveSurvey().then((res) => {
      setSurvey(res.survey);
      if (res.survey && res.survey.userVote !== null) {
        setVoted(true);
      }
    });
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      showToast("Vui lòng nhập nội dung");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitFeedback({
        kind,
        content: content.trim(),
        anonymous: anon,
      });
      setReceipt({ code: res.code, anon: res.anonymous });
      setContent("");
      showToast(`Đã tiếp nhận phản ánh, mã ${res.code}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể gửi phản ánh");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async () => {
    if (!survey) return;
    let key = localStorage.getItem("cdsg.voter");
    if (!key) {
      key = crypto.randomUUID();
      localStorage.setItem("cdsg.voter", key);
    }
    try {
      const updated = await api.voteSurvey(survey.id, pick, key);
      setSurvey(updated);
      setVoted(true);
      showToast("Đã ghi nhận ý kiến khảo sát");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể gửi ý kiến");
    }
  };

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
          <select
            id="pk"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <option>Phản ánh vi phạm quyền lợi</option>
            <option>Góp ý hoạt động công đoàn</option>
          </select>
          <label htmlFor="pn">Nội dung *</label>
          <textarea
            id="pn"
            required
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
          <button className="btn r" type="submit" disabled={submitting}>
            {submitting ? "Đang gửi…" : "Gửi"}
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
          {survey && (
            <div className="card pad">
              {voted ? (
                <>
                  <h2>Kết quả khảo sát</h2>
                  <p className="mut sm">
                    {survey.total} người đã trả lời. Cảm ơn ý kiến của bạn.
                  </p>
                  <div className="bars res">
                    {survey.options.map((o, i) => {
                      const pct = survey.total
                        ? Math.round(((survey.counts[i] ?? 0) / survey.total) * 100)
                        : 0;
                      return (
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
                            <i style={{ width: `${pct}%` }} />
                          </span>
                          <b className="n" style={{ textAlign: "right" }}>
                            {pct}%
                          </b>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  <h2>Khảo sát đang mở</h2>
                  <p>
                    <b>{survey.question}</b>
                  </p>
                  {survey.options.map((o, i) => (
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
                    onClick={() => void handleVote()}
                  >
                    Gửi ý kiến
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function TuVanLuatView() {
  const { setModal, showToast, user } = usePortal();
  const [laws, setLaws] = useState<LawDocDto[]>([]);
  const [qas, setQas] = useState<LawQaDto[]>([]);
  const [myQ, setMyQ] = useState<MyLawQuestionDto[]>([]);
  const [unionServices, setUnionServices] = useState<ServiceDto[]>([]);
  const [lawF, setLawF] = useState("all");
  const [lawQ, setLawQ] = useState("");
  const [category, setCategory] = useState("Nghĩa vụ quân sự");
  const [questionText, setQuestionText] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void Promise.all([api.getLaws(), api.getServices("union")]).then(
      ([lawRes, svcRes]) => {
        setLaws(lawRes.laws);
        setQas(lawRes.qas);
        setMyQ(lawRes.myQuestions);
        setUnionServices(svcRes.items);
        if (lawRes.laws[0]) setCategory(lawRes.laws[0].n);
      },
    );
  }, [user?.id]);

  const visibleLaws = laws.filter((l) => lawF === "all" || l.k === lawF);
  const t = lawQ.toLowerCase().trim();
  const visibleQa = qas.filter(
    (q) =>
      (lawF === "all" || q.k === lawF) &&
      (!t || `${q.q} ${q.a}`.toLowerCase().includes(t)),
  );

  const handleAskSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = questionText.trim();
    if (!trimmed) {
      showToast("Vui lòng nhập câu hỏi");
      return;
    }
    setSubmitting(true);
    try {
      const created = await api.createLawQuestion({
        category,
        question: trimmed,
        anonymous,
      });
      setMyQ((prev) => [created, ...prev]);
      setQuestionText("");
      showToast("Đã gửi câu hỏi tới luật sư cộng tác viên");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể gửi câu hỏi");
    } finally {
      setSubmitting(false);
    }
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
            {[["all", "Tất cả"], ...laws.map((l) => [l.k, l.n])].map(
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
                  const law = laws.find((l) => l.k === q.k);
                  return (
                    <details className="card qa" key={q.id} open={i === 0}>
                      <summary>
                        <span className="tag b">{law?.n}</span>
                        <b>{q.q}</b>
                      </summary>
                      <p>{q.a}</p>
                      <p className="cite">
                        <Icon name="doc" size={14} /> {q.cite} ·{" "}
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
              <select
                id="lk"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {laws.map((l) => (
                  <option key={l.k}>{l.n}</option>
                ))}
                <option>Khác</option>
              </select>
              <label htmlFor="lt">Câu hỏi của bạn *</label>
              <textarea
                id="lt"
                required
                placeholder="Ví dụ: Tôi nhận lệnh gọi nhập ngũ tháng 2, công ty có phải giữ chỗ làm cho tôi không?"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
              />
              <label className="ck">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => setAnonymous(e.target.checked)}
                />{" "}
                Không hiện tên khi đăng công khai
              </label>
              <button
                className="btn r"
                style={{ width: "100%" }}
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Đang gửi…" : "Gửi câu hỏi"}
              </button>
            </form>

            <div className="card pad">
              <h3>Câu hỏi của tôi</h3>
              <div>
                {myQ.map((q) => (
                  <div
                    className="row sp"
                    key={q.id}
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
              {unionServices[0] && (
                <button
                  type="button"
                  className="btn b sm"
                  onClick={() =>
                    setModal({ type: "book", service: unionServices[0] })
                  }
                >
                  Đặt lịch tư vấn
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function DangKyView() {
  const { showToast, unionUnits, user } = usePortal();
  const [reg, setReg] = useState<MembershipAppDto | null>(null);
  const [cccdUrls, setCccdUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lookupInput, setLookupInput] = useState("");
  const [lookupResult, setLookupResult] = useState<MembershipAppDto | null>(
    null,
  );
  const [lookupErr, setLookupErr] = useState("");

  useEffect(() => {
    if (!user) return;
    void api.getMyMembership().then((res) => setReg(res.application));
  }, [user]);

  const handleRegSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setSubmitting(true);
    try {
      const created = await api.submitMembership({
        fullName: String(fd.get("fullName") ?? ""),
        birthDate: String(fd.get("birthDate") ?? ""),
        gender: String(fd.get("gender") ?? "Nữ"),
        cccd: String(fd.get("cccd") ?? ""),
        phone: String(fd.get("phone") ?? ""),
        email: String(fd.get("email") ?? ""),
        workerType: String(fd.get("workerType") ?? ""),
        workplace: String(fd.get("workplace") ?? ""),
        occupation: String(fd.get("occupation") ?? ""),
        unionUnit: String(fd.get("unionUnit") ?? "Để Công đoàn phường bố trí"),
        cccdUrls,
      });
      setReg(created);
      window.scrollTo(0, 0);
      showToast(`Đã nộp hồ sơ gia nhập Công đoàn (${created.code})`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể nộp hồ sơ");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    const q = lookupInput.trim();
    if (!q) return;
    setLookupErr("");
    try {
      const found = await api.lookupMembership(q);
      setLookupResult(found);
    } catch (err) {
      setLookupResult(null);
      setLookupErr(
        err instanceof Error ? err.message : "Không tìm thấy hồ sơ",
      );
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
                    <input
                      type="text"
                      id="r_n"
                      name="fullName"
                      required
                      defaultValue={user?.fullName ?? ""}
                    />
                  </div>
                  <div>
                    <label htmlFor="r_b">Ngày sinh *</label>
                    <input
                      type="text"
                      id="r_b"
                      name="birthDate"
                      required
                      placeholder="dd/mm/yyyy"
                    />
                  </div>
                </div>
                <div className="f2">
                  <div>
                    <label htmlFor="r_g">Giới tính</label>
                    <select id="r_g" name="gender">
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
                      name="cccd"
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
                      name="phone"
                      required
                      defaultValue={user?.phone ?? ""}
                    />
                  </div>
                  <div>
                    <label htmlFor="r_e">Email</label>
                    <input
                      type="text"
                      id="r_e"
                      name="email"
                      defaultValue={user?.email ?? ""}
                    />
                  </div>
                </div>
                <label htmlFor="r_t">Bạn là *</label>
                <select id="r_t" name="workerType">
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
                      name="workplace"
                      required
                      placeholder="Tên cơ quan, doanh nghiệp, sạp chợ…"
                    />
                  </div>
                  <div>
                    <label htmlFor="r_j">Nghề nghiệp</label>
                    <input type="text" id="r_j" name="occupation" />
                  </div>
                </div>
                <label htmlFor="r_c">Công đoàn cơ sở muốn sinh hoạt</label>
                <select id="r_c" name="unionUnit">
                  <option>Để Công đoàn phường bố trí</option>
                  {unionUnits.map((c) => (
                    <option key={c.id}>{c.name}</option>
                  ))}
                </select>
                <label htmlFor="r_f">Ảnh CCCD hai mặt</label>
                <input
                  type="file"
                  id="r_f"
                  accept="image/*"
                  multiple
                  onChange={async (e) => {
                    const files = Array.from(e.target.files ?? []);
                    if (!files.length) return;
                    setUploading(true);
                    try {
                      const ups = await Promise.all(
                        files.map((f) => uploadMediaFile(f)),
                      );
                      setCccdUrls(ups.map((u) => u.url));
                      showToast(`Đã tải lên ${ups.length} ảnh CCCD`);
                    } catch (err) {
                      showToast(
                        err instanceof Error ? err.message : "Lỗi tải ảnh",
                      );
                    } finally {
                      setUploading(false);
                    }
                  }}
                />
                {cccdUrls.length > 0 && (
                  <p className="sm ok">
                    ✓ Đã đính kèm {cccdUrls.length} ảnh CCCD
                  </p>
                )}
                <label className="ck">
                  <input type="checkbox" required /> Tôi tự nguyện gia nhập Công
                  đoàn Việt Nam, tán thành Điều lệ và đóng đoàn phí theo quy
                  định
                </label>
                <button
                  className="btn r"
                  style={{ width: "100%" }}
                  type="submit"
                  disabled={submitting || uploading}
                >
                  {uploading
                    ? "Đang tải ảnh…"
                    : submitting
                      ? "Đang nộp…"
                      : "Nộp hồ sơ"}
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
                  placeholder="Mã hồ sơ (HS-...) hoặc số điện thoại"
                  aria-label="Mã hồ sơ"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                />
                <button className="btn b" type="submit">
                  Tra cứu
                </button>
              </div>
              {lookupErr && <div className="err">{lookupErr}</div>}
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
                    Hồ sơ <b>{lookupResult.code}</b> · {lookupResult.fullName} (
                    {lookupResult.unionUnit})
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
                <li>
                  Người nước ngoài làm việc theo hợp đồng từ 12 tháng trở lên.
                </li>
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
  const [honorees, setHonorees] = useState<HonoreeDto[]>([]);
  const [year, setYear] = useState("2026");
  const [cat, setCat] = useState("Tất cả");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void api
      .getHonorees()
      .then((res) => setHonorees(res.items))
      .finally(() => setLoading(false));
  }, []);

  const list = honorees.filter(
    (x) => x.y === year && (cat === "Tất cả" || x.c === cat),
  );

  return (
    <section className="sec">
      <div className="wrap">
        <div className="ph">
          <div>
            <h1>Đoàn viên nêu gương</h1>
            <p className="mut">
              Những đoàn viên tiêu biểu được Công đoàn phường biểu dương.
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
          {HONOREE_CATS.map((c) => (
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

        {loading ? (
          <div className="loading-box">Đang tải danh sách biểu dương…</div>
        ) : (
          <div className="g3">
            {list.length > 0 ? (
              list.map((x, i) => (
                <article className="card ngc" key={x.id}>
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
        )}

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
  const { requireLogin, setModal, user } = usePortal();
  const [courses, setCourses] = useState<CourseDto[]>([]);
  const [myCr, setMyCr] = useState<MyCourseDto[]>([]);
  const [cat, setCat] = useState("Tất cả");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getCourses();
      setCourses(res.courses);
      setMyCr(res.myCourses);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, user?.id]);

  const list = courses.filter((c) => cat === "Tất cả" || c.c === cat);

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
              {COURSE_CATS.map((c) => (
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
            {myCr.length > 0 && (
              <span className="tag ok">Bạn đã đăng ký {myCr.length} khóa</span>
            )}
          </div>

          {loading ? (
            <div className="loading-box">Đang tải danh sách khóa học…</div>
          ) : (
            <div className="g3">
              {list.map((c) => {
                const fee = (c.fee * (100 - c.off)) / 100;
                const mine = myCr.find((m) => m.k === c.k);
                return (
                  <article className="card crs" key={c.id}>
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
                              if (requireLogin("Đăng nhập để đăng ký khóa học"))
                                return;
                              setModal({
                                type: "courseReg",
                                course: c,
                                onRegistered: () => void load(),
                              });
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
          )}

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
                  {myCr.map((m) => (
                    <tr key={m.id}>
                      <td data-l="Khóa học">
                        <b>{m.courseName}</b>
                      </td>
                      <td data-l="Lớp">{m.sch}</td>
                      <td data-l="Mã đăng ký">
                        <span className="code">{m.code}</span>
                      </td>
                      <td data-l="Trạng thái">
                        <span className="tag w">{m.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </section>
    </>
  );
}

export function DvCongDoanView() {
  const { setModal } = usePortal();
  const [services, setServices] = useState<ServiceDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void api
      .getServices("union")
      .then((res) => setServices(res.items))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="sec">
      <div className="wrap">
        <h1>Đặt dịch vụ công đoàn</h1>
        <p className="mut">
          Phòng họp, hội trường, khám sức khỏe và tour do công đoàn tổ chức.
        </p>
        {loading ? (
          <div className="loading-box">Đang tải dịch vụ công đoàn…</div>
        ) : (
          <div className="g4" style={{ marginTop: 20 }}>
            {services.map((s) => (
              <div className="card" key={s.id}>
                <PhotoBox hue={s.h} icon={s.i} imageUrl={s.imageUrl} />
                <div className="pad">
                  <h3>{s.n}</h3>
                  <p className="mut sm">{s.x}</p>
                  <button
                    type="button"
                    className="btn r"
                    style={{ width: "100%", marginTop: 8 }}
                    onClick={() => setModal({ type: "book", service: s })}
                  >
                    Đặt lịch
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

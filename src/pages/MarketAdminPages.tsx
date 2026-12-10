import { useState } from "react";
import { Icon, PhotoBox } from "../components/Icon";
import { usePortal } from "../context/PortalContext";
import {
  MARKET_CATS,
  MEMBERS_LIST,
  PARTNER_SERVICES,
  VOUCHERS,
} from "../data/portalData";

export function ChoView() {
  const { items, needAuth, setModal } = usePortal();
  const [cat, setCat] = useState("Tất cả");
  const list = items.filter((i) => cat === "Tất cả" || i.c === cat);

  return (
    <section className="sec">
      <div className="wrap">
        <div className="ph">
          <div>
            <h1>Chợ Công đoàn</h1>
            <p className="mut">
              Đoàn viên đăng bán đồ nhà làm, đồ cũ, sản phẩm của gia đình.
            </p>
          </div>
          <button
            type="button"
            className="btn b"
            onClick={() => {
              if (needAuth()) return;
              setModal({ type: "newItem" });
            }}
          >
            <Icon name="plus" size={18} /> Đăng tin bán
          </button>
        </div>

        <div className="banner b">
          <Icon name="info" size={22} />
          <div>
            <b>Miễn phí hoàn toàn.</b> Ứng dụng không thu phí và không thanh
            toán trong app. Người mua và người bán tự liên hệ, tự giao dịch.
          </div>
        </div>

        <div className="chips">
          {MARKET_CATS.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${c === cat ? "on" : ""}`}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="g4">
          {list.length > 0 ? (
            list.map((it, idx) => (
              <div className="card item" key={`${it.t}-${idx}`}>
                <PhotoBox hue={it.h} icon="tag" im={it.im} />
                <div className="pad">
                  <div className="price">{it.p}</div>
                  <h3 style={{ margin: "4px 0 6px" }}>{it.t}</h3>
                  <div className="mut sm">
                    {it.s} · {it.u}
                  </div>
                  <button
                    type="button"
                    className="btn sm b"
                    style={{ marginTop: 12, width: "100%" }}
                    onClick={() =>
                      setModal({ type: "contactSeller", seller: it.s })
                    }
                  >
                    <Icon name="chat" size={16} /> Liên hệ người bán
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="mut">Chưa có tin trong danh mục này.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export function ViecLamView() {
  const { appliedJobs, jobs, needAuth, setModal } = usePortal();
  const [cat, setCat] = useState("Tất cả");
  const list = jobs.filter((j) => cat === "Tất cả" || j.c === cat);

  return (
    <section className="sec">
      <div className="wrap">
        <div className="ph">
          <div>
            <h1>Việc làm</h1>
            <p className="mut">
              Tin tuyển dụng từ doanh nghiệp trong phường, CĐCS và đoàn viên.
              Công đoàn giới thiệu việc làm miễn phí, không thu phí người lao
              động.
            </p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => setModal({ type: "postJob" })}
          >
            <Icon name="plus" size={18} /> Đăng tin tuyển dụng
          </button>
        </div>

        <div className="banner b">
          <Icon name="info" size={22} />
          <div>
            <b>Sàn giao dịch việc làm Tết 2027</b> · Thứ Bảy 09/01/2027 tại Hội
            chợ Tết đoàn viên, phố đi bộ Nguyễn Huệ. Hơn 30 doanh nghiệp tham
            gia.
          </div>
        </div>

        <div className="chips">
          {[
            "Tất cả",
            "Dịch vụ",
            "Văn phòng",
            "Lao động phổ thông",
            "Y tế",
            "Giáo dục",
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
          {list.map((j) => (
            <article className="card pad job" key={j.k}>
              <div className="row sp">
                <span className="tag b">{j.c}</span>
                <span className="sm mut">{j.d}</span>
              </div>
              <h3 style={{ margin: "8px 0 4px" }}>{j.t}</h3>
              <div className="mut sm">{j.co}</div>
              <ul className="crm">
                <li>
                  <Icon name="home" size={16} /> {j.a}
                </li>
                <li>
                  <Icon name="tag" size={16} /> {j.ty}
                </li>
              </ul>
              <div className="row sp" style={{ marginTop: 10 }}>
                <b className="price">{j.sal}</b>
                {appliedJobs[j.k] ? (
                  <span className="tag ok">
                    <Icon name="check" size={14} /> Đã ứng tuyển
                  </span>
                ) : (
                  <button
                    type="button"
                    className="btn r sm"
                    onClick={() => {
                      if (needAuth()) return;
                      setModal({ type: "jobApply", jobKey: j.k });
                    }}
                  >
                    Ứng tuyển
                  </button>
                )}
              </div>
              {j.tag ? (
                <span className="tag w" style={{ marginTop: 8, alignSelf: "start" }}>
                  {j.tag}
                </span>
              ) : null}
            </article>
          ))}
        </div>

        <p className="mut sm" style={{ marginTop: 16 }}>
          Tin tuyển dụng là dữ liệu mẫu minh họa.
        </p>
      </div>
    </section>
  );
}

export function DichVuView() {
  const { setModal } = usePortal();
  const [cat, setCat] = useState("Tất cả");
  const visible = PARTNER_SERVICES.map((s, idx) => ({ s, idx })).filter(
    ({ s }) => cat === "Tất cả" || s.c === cat,
  );

  return (
    <section className="sec">
      <div className="wrap">
        <div className="ph">
          <div>
            <h1>Đặt dịch vụ</h1>
            <p className="mut">
              Dịch vụ từ đối tác của công đoàn và từ chính đoàn viên. Chọn giờ
              trống, thanh toán tại chỗ.
            </p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => setModal({ type: "regService" })}
          >
            <Icon name="plus" size={18} /> Đăng ký cung cấp dịch vụ
          </button>
        </div>

        <div className="chips">
          {[
            "Tất cả",
            "Làm đẹp",
            "Sức khỏe",
            "Sửa chữa",
            "Gia đình",
            "Giáo dục",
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
          {visible.length > 0 ? (
            visible.map(({ s, idx }) => (
              <div className="card" key={s.n}>
                <PhotoBox hue={s.h} icon="tool" im={s.im} />
                <div className="pad">
                  <div className="row sp">
                    <span className={`tag ${s.k === "Đối tác" ? "b" : "w"}`}>
                      {s.k}
                    </span>
                    <span
                      className="sm"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Icon name="star" size={14} /> {s.r.toFixed(1)}
                    </span>
                  </div>
                  <h3 style={{ margin: "8px 0 4px" }}>{s.n}</h3>
                  <div className="mut sm">
                    {s.c} · {s.f}
                  </div>
                  <div className="row sp" style={{ marginTop: 12 }}>
                    <b className="ok">{s.g}</b>
                    <button
                      type="button"
                      className="btn sm b"
                      onClick={() =>
                        setModal({ type: "book", serviceId: `s${idx}` })
                      }
                    >
                      Đặt lịch
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="mut">Chưa có dịch vụ trong nhóm này.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export function UuDaiView() {
  const { showToast } = usePortal();

  const copyCode = (code: string) => {
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(code)
        .then(
          () => showToast(`Đã sao chép mã ${code}`),
          () => showToast(`Mã: ${code}`),
        );
    } else {
      showToast(`Mã: ${code}`);
    }
  };

  return (
    <section className="sec">
      <div className="wrap">
        <h1>Ưu đãi đoàn viên</h1>
        <p className="mut">
          Xuất trình mã hoặc thẻ đoàn viên điện tử tại quầy.
        </p>
        <div
          className="g2"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            marginTop: 20,
          }}
        >
          {VOUCHERS.map((v) => (
            <div className="vou" key={v.c}>
              <div className="l">
                {v.g}
                <small>ưu đãi</small>
              </div>
              <div className="pad">
                <h3>{v.t}</h3>
                <p className="mut sm">{v.x}</p>
                <div className="row sp">
                  <span className="code">{v.c}</span>
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() => copyCode(v.c)}
                  >
                    Sao chép
                  </button>
                </div>
                <p className="mut sm" style={{ marginTop: 6 }}>
                  Hạn dùng {v.e}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const MONTHLY_STATS: [string, number, number][] = [
  ["Th7", 14, 120],
  ["Th8", 18, 165],
  ["Th9", 16, 210],
  ["Th10", 22, 260],
  ["Th11", 19, 318],
  ["Th12", 12, 240],
];

export function QuanTriView() {
  const { queue, setModal, setPosts, setQueue, showToast } = usePortal();
  const [memFilter, setMemFilter] = useState("");

  const filteredMembers = MEMBERS_LIST.filter((m) =>
    `${m[0]} ${m[2]}`.toLowerCase().includes(memFilter.toLowerCase()),
  );

  const handleModeration = (index: number, approve: boolean) => {
    const item = queue[index];
    if (!item) return;
    setQueue((prev) => prev.filter((_, i) => i !== index));
    if (approve && item.k === "Bài viết") {
      setPosts((prev) => [
        {
          a: item.a,
          c: `CĐCS ${item.c}`,
          t: "Vừa xong",
          x: item.x,
          h: 20,
          l: 0,
          cm: [],
        },
        ...prev,
      ]);
    }
    showToast(
      approve
        ? `Đã duyệt: ${item.k}`
        : "Đã từ chối và báo lại cho người gửi",
    );
  };

  return (
    <section className="sec">
      <div className="wrap">
        <div className="ph">
          <div>
            <h1>Quản trị</h1>
            <p className="mut">
              Đăng nhập với vai trò Cán bộ Văn phòng Công đoàn phường.
            </p>
          </div>
          <button
            type="button"
            className="btn r"
            onClick={() => setModal({ type: "sendNotify" })}
          >
            <Icon name="bell" size={18} /> Gửi thông báo
          </button>
        </div>

        <div className="kpi">
          <div className="card">
            <span className="mut sm">Đoàn viên</span>
            <b>3.240</b>
            <span className="up">+56 trong tháng</span>
          </div>
          <div className="card">
            <span className="mut sm">Chờ kiểm duyệt</span>
            <b id="kq">{queue.length}</b>
            <span className="mut sm">bài viết, tin Chợ, phản ánh</span>
          </div>
          <div className="card">
            <span className="mut sm">Phản ánh chưa xử lý</span>
            <b>12</b>
            <span className="mut sm">3 quá hạn</span>
          </div>
          <div className="card">
            <span className="mut sm">Lượt đặt dịch vụ</span>
            <b>184</b>
            <span className="up">+22% so với tháng 11</span>
          </div>
        </div>

        <div className="g2">
          <div className="card pad">
            <h2>Hoạt động 6 tháng</h2>
            <div className="legend">
              <span>
                <i style={{ background: "var(--red)" }} />
                Bài Công đoàn
              </span>
              <span>
                <i style={{ background: "var(--blue)" }} />
                Bài Cộng đồng
              </span>
            </div>
            <div className="bars">
              {MONTHLY_STATS.map(([month, cd, cg]) => (
                <div className="br" key={month}>
                  <span>{month}</span>
                  <span className="t">
                    <i
                      style={{
                        width: `${(cd / 340) * 100}%`,
                        background: "var(--red)",
                      }}
                    />
                    <i
                      style={{
                        width: `${(cg / 340) * 100}%`,
                        background: "var(--blue)",
                      }}
                    />
                  </span>
                  <b className="n" style={{ textAlign: "right" }}>
                    {cd + cg}
                  </b>
                </div>
              ))}
            </div>
            <p className="mut sm" style={{ marginTop: 12 }}>
              Bài đăng của đoàn viên tăng gần gấp ba từ tháng 7. Tháng 12 tính
              đến ngày 10.
            </p>
          </div>

          <div className="card pad">
            <h2>Hàng chờ kiểm duyệt</h2>
            <div id="queue">
              {queue.length > 0 ? (
                queue.map((q, i) => (
                  <div className="q" key={`${q.a}-${q.x}`}>
                    <div>
                      <span
                        className={`tag ${q.k === "Phản ánh" ? "" : "b"}`}
                      >
                        {q.k}
                      </span>{" "}
                      <b>{q.a}</b> <span className="mut sm">· {q.c}</span>
                      <div>{q.x}</div>
                    </div>
                    <div className="row">
                      <button
                        type="button"
                        className="btn sm b"
                        onClick={() => handleModeration(i, true)}
                      >
                        Duyệt
                      </button>
                      <button
                        type="button"
                        className="btn sm"
                        onClick={() => handleModeration(i, false)}
                      >
                        Từ chối
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="ok">Đã xử lý hết hàng chờ.</p>
              )}
            </div>
          </div>
        </div>

        <div className="card pad" style={{ marginTop: 24 }}>
          <div className="ph" style={{ marginBottom: 8 }}>
            <h2 style={{ margin: 0 }}>Quản lý đoàn viên</h2>
            <div className="row">
              <input
                type="text"
                placeholder="Tìm tên, số điện thoại…"
                style={{ width: 240 }}
                aria-label="Tìm đoàn viên"
                value={memFilter}
                onChange={(e) => setMemFilter(e.target.value)}
              />
              <button
                type="button"
                className="btn"
                onClick={() => showToast("Bản demo: chưa có tệp đính kèm")}
              >
                Xuất Excel
              </button>
            </div>
          </div>

          <table className="stack">
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>CĐCS</th>
                <th>Điện thoại</th>
                <th>Trạng thái</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filteredMembers.length > 0 ? (
                filteredMembers.map((m) => (
                  <tr key={m[2]}>
                    <td data-l="Họ tên">
                      <b>{m[0]}</b>
                    </td>
                    <td data-l="CĐCS">{m[1]}</td>
                    <td data-l="Điện thoại" style={{ whiteSpace: "nowrap" }}>
                      {m[2]}
                    </td>
                    <td data-l="Trạng thái">
                      <span
                        className={`tag ${
                          m[3] === "Hoạt động"
                            ? "ok"
                            : m[3] === "Chờ duyệt"
                              ? "w"
                              : ""
                        }`}
                      >
                        {m[3]}
                      </span>
                    </td>
                    <td data-l="">
                      <button
                        type="button"
                        className="btn sm"
                        onClick={() =>
                          showToast(`Hồ sơ đoàn viên: ${m[0]} (${m[1]})`)
                        }
                      >
                        Xem
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="mut">
                    Không tìm thấy.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

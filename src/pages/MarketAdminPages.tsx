import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Icon, PhotoBox } from "../components/Icon";
import { usePortal } from "../context/PortalContext";
import { JOB_CATS, MARKET_CATS, SERVICE_CATS } from "../data/portalData";
import {
  api,
  type AdminMemberDto,
  type AdminOverviewDto,
  type JobDto,
  type MarketItemDto,
  type ServiceDto,
  type VoucherDto,
} from "../lib/api";

export function ChoView() {
  const { requireLogin, setModal, showToast, user } = usePortal();
  const [items, setItems] = useState<MarketItemDto[]>([]);
  const [cat, setCat] = useState("Tất cả");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getMarketItems();
      setItems(res.items);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, user?.id]);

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
              if (requireLogin("Đăng nhập để đăng tin bán trên Chợ")) return;
              setModal({ type: "newItem", onCreated: () => void load() });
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

        {loading ? (
          <div className="loading-box">Đang tải danh sách tin Chợ…</div>
        ) : (
          <div className="g4">
            {list.length > 0 ? (
              list.map((it) => (
                <div className="card item" key={it.id}>
                  <PhotoBox hue={it.h} icon="tag" imageUrl={it.imageUrl} />
                  <div className="pad">
                    <div className="row sp">
                      <div className="price">{it.p}</div>
                      {it.status === "pending" && (
                        <span className="tag w">Chờ duyệt</span>
                      )}
                    </div>
                    <h3 style={{ margin: "4px 0 6px" }}>{it.t}</h3>
                    <div className="mut sm">
                      {it.s} · {it.u}
                    </div>
                    <div className="row" style={{ marginTop: 12 }}>
                      <button
                        type="button"
                        className="btn sm b"
                        style={{ flex: 1 }}
                        onClick={() =>
                          setModal({
                            type: "contactSeller",
                            seller: it.s,
                            phone: it.phone,
                          })
                        }
                      >
                        <Icon name="chat" size={16} /> Liên hệ
                      </button>
                      {user && it.userId === user.id && (
                        <button
                          type="button"
                          className="btn sm"
                          onClick={async () => {
                            await api.deleteMarketItem(it.id);
                            showToast("Đã xóa tin đăng");
                            void load();
                          }}
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="mut">Chưa có tin trong danh mục này.</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export function ViecLamView() {
  const { requireLogin, setModal, user } = usePortal();
  const [jobs, setJobs] = useState<JobDto[]>([]);
  const [cat, setCat] = useState("Tất cả");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getJobs();
      setJobs(res.items);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, user?.id]);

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
            onClick={() =>
              setModal({ type: "postJob", onCreated: () => void load() })
            }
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
          {JOB_CATS.map((c) => (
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
          <div className="loading-box">Đang tải danh sách việc làm…</div>
        ) : (
          <div className="g3">
            {list.map((j) => (
              <article className="card pad job" key={j.id}>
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
                  {j.applied ? (
                    <span className="tag ok">
                      <Icon name="check" size={14} /> Đã ứng tuyển
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="btn r sm"
                      onClick={() => {
                        if (requireLogin("Đăng nhập để gửi hồ sơ ứng tuyển"))
                          return;
                        setModal({
                          type: "jobApply",
                          job: j,
                          onApplied: () => void load(),
                        });
                      }}
                    >
                      Ứng tuyển
                    </button>
                  )}
                </div>
                {j.tag ? (
                  <span
                    className="tag w"
                    style={{ marginTop: 8, alignSelf: "start" }}
                  >
                    {j.tag}
                  </span>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function DichVuView() {
  const { setModal } = usePortal();
  const [services, setServices] = useState<ServiceDto[]>([]);
  const [cat, setCat] = useState("Tất cả");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void api
      .getServices("partner")
      .then((res) => setServices(res.items))
      .finally(() => setLoading(false));
  }, []);

  const visible = services.filter((s) => cat === "Tất cả" || s.c === cat);

  return (
    <section className="sec">
      <div className="wrap">
        <div className="ph">
          <div>
            <h1>Đặt dịch vụ</h1>
            <p className="mut">
              Dịch vụ từ đối tác của công đoàn và từ chính đoàn viên. Chọn giờ
              trống trực tiếp từ hệ thống, thanh toán tại chỗ.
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
          {SERVICE_CATS.map((c) => (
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
          <div className="loading-box">Đang tải danh sách dịch vụ…</div>
        ) : (
          <div className="g3">
            {visible.length > 0 ? (
              visible.map((s) => (
                <div className="card" key={s.id}>
                  <PhotoBox hue={s.h} icon="tool" imageUrl={s.imageUrl} />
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
                        onClick={() => setModal({ type: "book", service: s })}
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
        )}
      </div>
    </section>
  );
}

export function UuDaiView() {
  const { showToast } = usePortal();
  const [vouchers, setVouchers] = useState<VoucherDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void api
      .getVouchers()
      .then((res) => setVouchers(res.items))
      .finally(() => setLoading(false));
  }, []);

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
        {loading ? (
          <div className="loading-box">Đang tải ưu đãi…</div>
        ) : (
          <div
            className="g2"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              marginTop: 20,
            }}
          >
            {vouchers.map((v) => (
              <div className="vou" key={v.id}>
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
        )}
      </div>
    </section>
  );
}

export function QuanTriView() {
  const { setAuthSession, setModal, showToast, user } = usePortal();
  const isOfficer = user?.role === "admin" || user?.role === "officer";

  const [overview, setOverview] = useState<AdminOverviewDto | null>(null);
  const [members, setMembers] = useState<AdminMemberDto[]>([]);
  const [memFilter, setMemFilter] = useState("");
  const [loading, setLoading] = useState(false);

  // Officer login gate state
  const [loginId, setLoginId] = useState("admin");
  const [loginPw, setLoginPw] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const loadAdminData = useCallback(async () => {
    if (!isOfficer) return;
    setLoading(true);
    try {
      const [ov, mems] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminMembers(),
      ]);
      setOverview(ov);
      setMembers(mems.items);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Không thể tải dữ liệu quản trị",
      );
    } finally {
      setLoading(false);
    }
  }, [isOfficer, showToast]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleOfficerLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginErr("");
    try {
      const res = await api.login({ identifier: loginId, password: loginPw });
      if (res.user.role !== "admin" && res.user.role !== "officer") {
        setLoginErr("Tài khoản này không có quyền Cán bộ quản trị");
        return;
      }
      setAuthSession(res.token, res.user);
      showToast(`Đăng nhập quản trị: ${res.user.fullName}`);
    } catch (err) {
      setLoginErr(err instanceof Error ? err.message : "Đăng nhập thất bại");
    } finally {
      setLoggingIn(false);
    }
  };

  if (!isOfficer) {
    return (
      <section className="sec">
        <div className="wrap" style={{ maxWidth: 480 }}>
          <form className="card pad" onSubmit={handleOfficerLogin}>
            <div className="row" style={{ gap: 10, marginBottom: 8 }}>
              <span className="logo">CĐ</span>
              <div>
                <h1 style={{ fontSize: 24 }}>Quản trị Cán bộ</h1>
                <div className="mut sm">
                  Khu vực dành cho Ban Thường vụ &amp; Cán bộ Văn phòng
                </div>
              </div>
            </div>
            {user && (
              <div className="banner r" style={{ margin: "12px 0" }}>
                <Icon name="info" size={18} />
                <span className="sm">
                  Bạn đang đăng nhập tài khoản đoàn viên ({user.fullName}). Vui
                  lòng đăng nhập tài khoản cán bộ quản trị.
                </span>
              </div>
            )}
            <label htmlFor="adm-u">Tên đăng nhập / Email / SĐT *</label>
            <input
              id="adm-u"
              type="text"
              required
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
            />
            <label htmlFor="adm-p">Mật khẩu *</label>
            <input
              id="adm-p"
              type="password"
              required
              value={loginPw}
              onChange={(e) => setLoginPw(e.target.value)}
            />
            {loginErr && <div className="err">{loginErr}</div>}
            <button
              className="btn r"
              type="submit"
              style={{ width: "100%", marginTop: 14 }}
              disabled={loggingIn}
            >
              {loggingIn ? "Đang xác thực…" : "Đăng nhập Quản trị"}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const handleDecision = async (
    entity: string,
    id: string,
    decision: "approve" | "reject",
    kindLabel: string,
  ) => {
    try {
      await api.decideQueueItem(entity, id, decision);
      showToast(
        decision === "approve"
          ? `Đã duyệt: ${kindLabel}`
          : "Đã từ chối và thông báo cho người gửi",
      );
      void loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể xử lý");
    }
  };

  const handleUpdateMember = async (
    m: AdminMemberDto,
    patch: { status?: "active" | "pending" | "suspended"; verified?: boolean },
  ) => {
    try {
      await api.updateAdminMember(m.id, patch);
      showToast(`Đã cập nhật đoàn viên ${m.fullName}`);
      void loadAdminData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể cập nhật");
    }
  };

  const filteredMembers = members.filter((m) =>
    `${m.fullName} ${m.phone} ${m.unionUnit}`
      .toLowerCase()
      .includes(memFilter.toLowerCase()),
  );

  return (
    <section className="sec">
      <div className="wrap">
        <div className="ph">
          <div>
            <h1>Quản trị</h1>
            <p className="mut">
              Đang đăng nhập: <b>{user.fullName}</b> ({user.unionUnit}) · Dữ
              liệu trực tiếp PostgreSQL.
            </p>
          </div>
          <div className="row">
            <button
              type="button"
              className="btn sm"
              onClick={() =>
                setModal({
                  type: "createNews",
                  onCreated: () => void loadAdminData(),
                })
              }
            >
              <Icon name="plus" size={16} /> Đăng tin tức
            </button>
            <button
              type="button"
              className="btn sm"
              onClick={() =>
                setModal({
                  type: "createEvent",
                  onCreated: () => void loadAdminData(),
                })
              }
            >
              <Icon name="cal" size={16} /> Tạo sự kiện
            </button>
            <button
              type="button"
              className="btn r sm"
              onClick={() =>
                setModal({
                  type: "sendNotify",
                  onSent: () => void loadAdminData(),
                })
              }
            >
              <Icon name="bell" size={16} /> Gửi thông báo
            </button>
          </div>
        </div>

        {loading && !overview ? (
          <div className="loading-box">Đang tải bảng điều khiển…</div>
        ) : overview ? (
          <>
            <div className="kpi">
              <div className="card">
                <span className="mut sm">Đoàn viên</span>
                <b>{overview.kpis.totalMembers.toLocaleString("vi-VN")}</b>
                <span className="up">+56 trong tháng</span>
              </div>
              <div className="card">
                <span className="mut sm">Chờ kiểm duyệt</span>
                <b id="kq">{overview.kpis.pendingQueue}</b>
                <span className="mut sm">
                  bài viết, tin Chợ, phúc lợi, phản ánh
                </span>
              </div>
              <div className="card">
                <span className="mut sm">Phản ánh chưa xử lý</span>
                <b>{overview.kpis.unresolvedFeedback}</b>
                <span className="mut sm">cần theo dõi</span>
              </div>
              <div className="card">
                <span className="mut sm">Lượt đặt dịch vụ</span>
                <b>{overview.kpis.totalBookings}</b>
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
                  {overview.monthlyStats.map(([month, cd, cg]) => (
                    <div className="br" key={month}>
                      <span>{month}</span>
                      <span className="t">
                        <i
                          style={{
                            width: `${Math.min(100, (cd / 340) * 100)}%`,
                            background: "var(--red)",
                          }}
                        />
                        <i
                          style={{
                            width: `${Math.min(100, (cg / 340) * 100)}%`,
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
                  Thống kê tự động cộng dồn từ bài đăng mới trong PostgreSQL.
                </p>
              </div>

              <div className="card pad">
                <h2>Hàng chờ kiểm duyệt ({overview.queue.length})</h2>
                <div id="queue">
                  {overview.queue.length > 0 ? (
                    overview.queue.map((q) => (
                      <div className="q" key={`${q.entity}-${q.id}`}>
                        <div>
                          <span
                            className={`tag ${q.entity === "feedback" || q.entity === "welfare" ? "" : "b"}`}
                          >
                            {q.kindLabel}
                          </span>{" "}
                          <b>{q.author}</b>{" "}
                          <span className="mut sm">· {q.unit}</span>
                          <div>{q.summary}</div>
                        </div>
                        <div className="row">
                          <button
                            type="button"
                            className="btn sm b"
                            onClick={() =>
                              void handleDecision(
                                q.entity,
                                q.id,
                                "approve",
                                q.kindLabel,
                              )
                            }
                          >
                            Duyệt
                          </button>
                          <button
                            type="button"
                            className="btn sm"
                            onClick={() =>
                              void handleDecision(
                                q.entity,
                                q.id,
                                "reject",
                                q.kindLabel,
                              )
                            }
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
                <h2 style={{ margin: 0 }}>
                  Quản lý đoàn viên ({members.length})
                </h2>
                <div className="row">
                  <input
                    type="text"
                    placeholder="Tìm tên, số điện thoại, CĐCS…"
                    style={{ width: 250 }}
                    aria-label="Tìm đoàn viên"
                    value={memFilter}
                    onChange={(e) => setMemFilter(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      void api.downloadMembersCsv().catch(() => {
                        showToast("Không thể xuất tệp CSV");
                      });
                    }}
                  >
                    Xuất Excel (CSV)
                  </button>
                </div>
              </div>

              <table className="stack">
                <thead>
                  <tr>
                    <th>Họ tên</th>
                    <th>CĐCS</th>
                    <th>Liên hệ</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.length > 0 ? (
                    filteredMembers.map((m) => (
                      <tr key={m.id}>
                        <td data-l="Họ tên">
                          <b>{m.fullName}</b>
                          {m.verified && (
                            <span
                              className="tag ok"
                              style={{ marginLeft: 6, fontSize: 11 }}
                            >
                              Đã xác thực
                            </span>
                          )}
                        </td>
                        <td data-l="CĐCS">{m.unionUnit}</td>
                        <td data-l="Liên hệ" style={{ whiteSpace: "nowrap" }}>
                          {m.phone}
                        </td>
                        <td data-l="Trạng thái">
                          <span
                            className={`tag ${
                              m.status === "active"
                                ? "ok"
                                : m.status === "pending"
                                  ? "w"
                                  : ""
                            }`}
                          >
                            {m.status === "active"
                              ? "Hoạt động"
                              : m.status === "pending"
                                ? "Chờ duyệt"
                                : "Tạm dừng"}
                          </span>
                        </td>
                        <td data-l="Thao tác">
                          <div className="row">
                            {!m.verified && (
                              <button
                                type="button"
                                className="btn sm b"
                                onClick={() =>
                                  void handleUpdateMember(m, {
                                    verified: true,
                                    status: "active",
                                  })
                                }
                              >
                                Xác thực
                              </button>
                            )}
                            {m.role !== "admin" && (
                              <button
                                type="button"
                                className="btn sm"
                                onClick={() =>
                                  void handleUpdateMember(m, {
                                    status:
                                      m.status === "suspended"
                                        ? "active"
                                        : "suspended",
                                  })
                                }
                              >
                                {m.status === "suspended"
                                  ? "Mở lại"
                                  : "Tạm dừng"}
                              </button>
                            )}
                          </div>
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
          </>
        ) : null}
      </div>
    </section>
  );
}

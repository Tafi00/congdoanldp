import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Avatar, Icon } from "../components/Icon";
import { usePortal } from "../context/PortalContext";
import { REG_STEPS } from "../data/portalData";
import {
  api,
  uploadMediaFile,
  type ProfileActivityDto,
} from "../lib/api";

type ProfileTab = "info" | "content" | "union" | "market" | "security";

export function ProfileView() {
  const { goTo, logout, setModal, setUser, showToast, unionUnits, user } =
    usePortal();
  const [tab, setTab] = useState<ProfileTab>("info");
  const [activity, setActivity] = useState<ProfileActivityDto | null>(null);
  const [loadingAct, setLoadingAct] = useState(false);

  // Edit info form state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [unionUnit, setUnionUnit] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [memberCardNo, setMemberCardNo] = useState("");
  const [bio, setBio] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [pwError, setPwError] = useState("");

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setPhone(user.phone ?? "");
    setEmail(user.email ?? "");
    setUnionUnit(user.unionUnit);
    setJobTitle(user.jobTitle);
    setMemberCardNo(user.memberCardNo);
    setBio(user.bio);
  }, [user]);

  const loadActivity = useCallback(async () => {
    if (!user) return;
    setLoadingAct(true);
    try {
      const data = await api.getProfileActivity();
      setActivity(data);
    } catch {
      // ignore
    } finally {
      setLoadingAct(false);
    }
  }, [user]);

  useEffect(() => {
    void loadActivity();
  }, [loadActivity]);

  if (!user) {
    return (
      <section className="sec">
        <div className="wrap" style={{ maxWidth: 560 }}>
          <div className="card pad" style={{ textAlign: "center", padding: 32 }}>
            <Icon name="shield" size={42} />
            <h1 style={{ marginTop: 12, fontSize: 28 }}>Hồ sơ đoàn viên</h1>
            <p className="mut">
              Đăng nhập hoặc đăng ký tài khoản để xem thẻ đoàn viên điện tử,
              quản lý bài đăng, sự kiện, phúc lợi và lịch đặt dịch vụ của bạn.
            </p>
            <div className="row" style={{ justifyContent: "center", marginTop: 16 }}>
              <button
                type="button"
                className="btn r"
                onClick={() => setModal({ type: "auth", mode: "login" })}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setModal({ type: "auth", mode: "register" })}
              >
                Đăng ký tài khoản
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const handleAvatarUpload = async (file: File) => {
    setUploadingAvatar(true);
    try {
      const up = await uploadMediaFile(file);
      const updated = await api.updateProfile({
        fullName: user.fullName,
        avatarUrl: up.url,
      });
      setUser(updated.user);
      showToast("Đã cập nhật ảnh đại diện");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải ảnh");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.updateProfile({
        fullName,
        phone: phone || null,
        email: email || null,
        unionUnit,
        jobTitle,
        memberCardNo,
        bio,
      });
      setUser(res.user);
      showToast("Đã lưu thông tin hồ sơ cá nhân");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể lưu hồ sơ");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError("");
    if (newPassword !== confirmPassword) {
      setPwError("Mật khẩu mới nhập lại không khớp");
      return;
    }
    setSavingPw(true);
    try {
      await api.changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("Đổi mật khẩu thành công");
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "Không thể đổi mật khẩu");
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <section className="sec">
      <div className="wrap">
        <div className="ph">
          <div>
            <h1>Hồ sơ đoàn viên</h1>
            <p className="mut">
              Quản lý thẻ đoàn viên điện tử, thông tin cá nhân và toàn bộ hoạt
              động đã thực hiện trên cổng thông tin.
            </p>
          </div>
          <div className="row">
            <button
              type="button"
              className="btn b sm"
              onClick={() => goTo("bang-tin")}
            >
              <Icon name="plus" size={16} /> Đăng bài mới
            </button>
            <button type="button" className="btn sm" onClick={logout}>
              Đăng xuất
            </button>
          </div>
        </div>

        <div className="prof-grid">
          <aside className="side">
            <div className="ecard">
              <div className="ecard-top">
                <span>Thẻ đoàn viên điện tử</span>
                <span className="ecard-badge">
                  {user.verified
                    ? "Đã xác thực"
                    : user.status === "pending"
                      ? "Chờ duyệt"
                      : "Chưa xác thực"}
                </span>
              </div>

              <div className="ecard-body">
                <div className="prof-av-box">
                  <Avatar
                    name={user.fullName}
                    src={user.avatarUrl}
                    bg="#0b3d91"
                    size={72}
                  />
                  <label
                    className="prof-av-btn"
                    title="Đổi ảnh đại diện"
                    aria-label="Đổi ảnh đại diện"
                  >
                    <Icon name="img" size={14} />
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      disabled={uploadingAvatar}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleAvatarUpload(f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                <div>
                  <b style={{ fontSize: 19, display: "block", lineHeight: 1.2 }}>
                    {user.fullName}
                  </b>
                  <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>
                    {user.jobTitle || "Đoàn viên Công đoàn"}
                  </div>
                  <div style={{ fontSize: 13, opacity: 0.85 }}>
                    {user.unionUnit}
                  </div>
                </div>
              </div>

              <div className="ecard-meta">
                <div>
                  <small>Số thẻ đoàn viên</small>
                  <b>{user.memberCardNo || "Chưa cấp"}</b>
                </div>
                <div>
                  <small>Vai trò</small>
                  <b>
                    {user.role === "admin"
                      ? "Ban Thường vụ"
                      : user.role === "officer"
                        ? "Cán bộ CĐ"
                        : "Đoàn viên"}
                  </b>
                </div>
              </div>
            </div>

            <div className="stat-mini">
              <div>
                <b>
                  {(activity?.posts.length ?? 0) +
                    (activity?.reels.length ?? 0)}
                </b>
                <span>Bài đăng</span>
              </div>
              <div>
                <b>{activity?.events.length ?? 0}</b>
                <span>Sự kiện</span>
              </div>
              <div>
                <b>{activity?.courses.length ?? 0}</b>
                <span>Khóa học</span>
              </div>
              <div>
                <b>{activity?.bookings.length ?? 0}</b>
                <span>Lịch hẹn</span>
              </div>
            </div>

            {!user.verified && (
              <div className="card pad">
                <h3>Xác thực đoàn viên</h3>
                <p className="mut sm">
                  Đoàn viên đã xác thực được ưu tiên duyệt bài ngay, hưởng đầy
                  đủ ưu đãi và phúc lợi.
                </p>
                <button
                  type="button"
                  className="btn r sm"
                  style={{ width: "100%" }}
                  onClick={() => setModal({ type: "verify" })}
                >
                  {user.status === "pending"
                    ? "Cập nhật hồ sơ xác thực"
                    : "Gửi xác thực ngay"}
                </button>
              </div>
            )}
          </aside>

          <div>
            <div className="prof-tabs">
              {(
                [
                  ["info", "Thông tin cá nhân"],
                  ["content", "Bài viết & Video"],
                  ["union", "Sự kiện, Phúc lợi & Học tập"],
                  ["market", "Chợ, Việc làm & Lịch hẹn"],
                  ["security", "Đổi mật khẩu"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`chip ${tab === id ? "on" : ""}`}
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "info" && (
              <form className="card pad" onSubmit={handleSaveProfile}>
                <h2>Thông tin cá nhân</h2>
                <div className="f2">
                  <div>
                    <label htmlFor="p-name">Họ và tên *</label>
                    <input
                      id="p-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="p-job">Chức vụ / Nghề nghiệp</label>
                    <input
                      id="p-job"
                      type="text"
                      placeholder="Ví dụ: Điều dưỡng, Giáo viên…"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                    />
                  </div>
                </div>
                <div className="f2">
                  <div>
                    <label htmlFor="p-phone">Số điện thoại</label>
                    <input
                      id="p-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="p-email">Email</label>
                    <input
                      id="p-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="f2">
                  <div>
                    <label htmlFor="p-unit">Công đoàn cơ sở</label>
                    <select
                      id="p-unit"
                      value={unionUnit}
                      onChange={(e) => setUnionUnit(e.target.value)}
                    >
                      {unionUnits.map((u) => (
                        <option key={u.id} value={u.name}>
                          {u.name}
                        </option>
                      ))}
                      <option value="Chưa có CĐCS (đoàn viên tự do)">
                        Chưa có CĐCS (đoàn viên tự do)
                      </option>
                      <option value="Văn phòng Công đoàn phường">
                        Văn phòng Công đoàn phường
                      </option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="p-card">Số thẻ đoàn viên</label>
                    <input
                      id="p-card"
                      type="text"
                      value={memberCardNo}
                      onChange={(e) => setMemberCardNo(e.target.value)}
                    />
                  </div>
                </div>
                <label htmlFor="p-bio">Giới thiệu ngắn</label>
                <textarea
                  id="p-bio"
                  placeholder="Đôi nét về bản thân hoặc đơn vị công tác…"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
                <button
                  className="btn r"
                  type="submit"
                  style={{ marginTop: 14 }}
                  disabled={savingProfile}
                >
                  {savingProfile ? "Đang lưu…" : "Lưu thay đổi"}
                </button>
              </form>
            )}

            {tab === "content" && (
              <div className="card pad">
                <div className="row sp" style={{ marginBottom: 12 }}>
                  <h2 style={{ margin: 0 }}>Bài viết &amp; Video của tôi</h2>
                  <button
                    type="button"
                    className="btn sm b"
                    onClick={() => goTo("bang-tin")}
                  >
                    + Đăng bài mới
                  </button>
                </div>
                {loadingAct ? (
                  <p className="mut">Đang tải dữ liệu…</p>
                ) : (
                  <>
                    {(activity?.posts.length ?? 0) === 0 &&
                    (activity?.reels.length ?? 0) === 0 ? (
                      <p className="mut">
                        Bạn chưa đăng bài viết hay video nào trong Cộng đồng.
                      </p>
                    ) : (
                      <>
                        {activity?.posts.map((p) => (
                          <div className="q" key={p.id}>
                            <div>
                              <span
                                className={`tag ${p.status === "approved" ? "ok" : "w"}`}
                              >
                                {p.status === "approved"
                                  ? "Bài viết · Đã duyệt"
                                  : "Bài viết · Chờ duyệt"}
                              </span>{" "}
                              <span className="mut sm">
                                {p.groupName} · {p.timeLabel}
                              </span>
                              <div style={{ marginTop: 4 }}>{p.content}</div>
                            </div>
                            <button
                              type="button"
                              className="btn sm"
                              onClick={async () => {
                                await api.deletePost(p.id);
                                showToast("Đã xóa bài viết");
                                void loadActivity();
                              }}
                            >
                              Xóa
                            </button>
                          </div>
                        ))}
                        {activity?.reels.map((r) => (
                          <div className="q" key={r.id}>
                            <div>
                              <span
                                className={`tag ${r.status === "approved" ? "ok" : "w"}`}
                              >
                                {r.status === "approved"
                                  ? "Video/ảnh · Đã duyệt"
                                  : "Video/ảnh · Chờ duyệt"}
                              </span>{" "}
                              <span className="mut sm">{r.groupName}</span>
                              <div style={{ marginTop: 4 }}>
                                {r.caption} <b>{r.hashtag}</b>
                              </div>
                            </div>
                            <button
                              type="button"
                              className="btn sm"
                              onClick={async () => {
                                await api.deleteReel(r.id);
                                showToast("Đã xóa video/ảnh");
                                void loadActivity();
                              }}
                            >
                              Xóa
                            </button>
                          </div>
                        ))}
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            {tab === "union" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div className="card pad">
                  <h3>Sự kiện đã đăng ký ({activity?.events.length ?? 0})</h3>
                  {(activity?.events.length ?? 0) > 0 ? (
                    activity!.events.map((e) => (
                      <div className="q" key={e.id}>
                        <div>
                          <b>{e.title}</b>
                          <div className="mut sm">
                            {e.weekday} {e.day_num}/{e.month_label} ·{" "}
                            {e.location}
                          </div>
                        </div>
                        <span className="tag ok">Đã đăng ký</span>
                      </div>
                    ))
                  ) : (
                    <p className="mut sm">Chưa đăng ký sự kiện nào.</p>
                  )}
                </div>

                <div className="card pad">
                  <h3>
                    Khóa học chứng chỉ đã đăng ký (
                    {activity?.courses.length ?? 0})
                  </h3>
                  {(activity?.courses.length ?? 0) > 0 ? (
                    activity!.courses.map((c) => (
                      <div className="q" key={c.id}>
                        <div>
                          <b>{c.course_name}</b>
                          <div className="mut sm">
                            {c.schedule} · Khai giảng {c.start_date}
                          </div>
                        </div>
                        <span className="code">{c.code}</span>
                      </div>
                    ))
                  ) : (
                    <p className="mut sm">Chưa đăng ký khóa học nào.</p>
                  )}
                </div>

                <div className="card pad">
                  <h3>Đề nghị phúc lợi ({activity?.welfare.length ?? 0})</h3>
                  {(activity?.welfare.length ?? 0) > 0 ? (
                    activity!.welfare.map((w) => (
                      <div className="q" key={w.id}>
                        <div>
                          <b>{w.program_title}</b>
                          <div className="mut sm">
                            {w.content} · {w.display_date}
                          </div>
                        </div>
                        <span className={`tag ${w.status_tag}`}>{w.status}</span>
                      </div>
                    ))
                  ) : (
                    <p className="mut sm">Chưa có đề nghị phúc lợi.</p>
                  )}
                </div>

                <div className="card pad">
                  <h3>
                    Câu hỏi pháp luật ({activity?.lawQuestions.length ?? 0})
                  </h3>
                  {(activity?.lawQuestions.length ?? 0) > 0 ? (
                    activity!.lawQuestions.map((q) => (
                      <div className="q" key={q.id}>
                        <div>
                          <b>{q.question}</b>
                          {q.answer && (
                            <div className="sm" style={{ marginTop: 4 }}>
                              {q.answer}
                            </div>
                          )}
                        </div>
                        <span className={`tag ${q.status_tag}`}>{q.status}</span>
                      </div>
                    ))
                  ) : (
                    <p className="mut sm">Chưa gửi câu hỏi nào.</p>
                  )}
                </div>

                {(activity?.memberships.length ?? 0) > 0 && (
                  <div className="card pad">
                    <h3>Hồ sơ kết nạp Công đoàn</h3>
                    {activity!.memberships.map((m) => (
                      <div key={m.id} style={{ marginTop: 8 }}>
                        <div className="row sp">
                          <b>
                            {m.full_name} · {m.union_unit}
                          </b>
                          <span className="code">{m.code}</span>
                        </div>
                        <div className="track">
                          {REG_STEPS.map((st, idx) => (
                            <div
                              className={`tr ${idx <= m.step ? "on" : ""}`}
                              key={st}
                            >
                              <i />
                              <span>{st}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "market" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div className="card pad">
                  <h3>Lịch đặt dịch vụ ({activity?.bookings.length ?? 0})</h3>
                  {(activity?.bookings.length ?? 0) > 0 ? (
                    activity!.bookings.map((b) => (
                      <div className="q" key={b.id}>
                        <div>
                          <b>{b.service_name}</b>
                          <div className="mut sm">
                            {b.time_slot}, ngày {b.booking_date}
                            {b.note ? ` · ${b.note}` : ""}
                          </div>
                        </div>
                        <span className="code">{b.code}</span>
                      </div>
                    ))
                  ) : (
                    <p className="mut sm">Chưa có lịch hẹn dịch vụ nào.</p>
                  )}
                </div>

                <div className="card pad">
                  <h3>Tin bán Chợ Công đoàn ({activity?.market.length ?? 0})</h3>
                  {(activity?.market.length ?? 0) > 0 ? (
                    activity!.market.map((m) => (
                      <div className="q" key={m.id}>
                        <div>
                          <b>{m.title}</b>{" "}
                          <span className="price" style={{ fontSize: 15 }}>
                            {m.price_label}
                          </span>
                          <div className="mut sm">
                            {m.category} ·{" "}
                            {m.status === "approved"
                              ? "Đang hiển thị"
                              : "Chờ duyệt"}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn sm"
                          onClick={async () => {
                            await api.deleteMarketItem(m.id);
                            showToast("Đã xóa tin đăng");
                            void loadActivity();
                          }}
                        >
                          Xóa
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="mut sm">Chưa đăng tin nào trên Chợ.</p>
                  )}
                </div>

                <div className="card pad">
                  <h3>Việc làm đã ứng tuyển ({activity?.jobs.length ?? 0})</h3>
                  {(activity?.jobs.length ?? 0) > 0 ? (
                    activity!.jobs.map((j) => (
                      <div className="q" key={j.id}>
                        <div>
                          <b>{j.title}</b>
                          <div className="mut sm">
                            {j.company} · {j.salary}
                          </div>
                        </div>
                        <span className="tag ok">{j.status}</span>
                      </div>
                    ))
                  ) : (
                    <p className="mut sm">Chưa ứng tuyển công việc nào.</p>
                  )}
                </div>
              </div>
            )}

            {tab === "security" && (
              <form className="card pad" onSubmit={handleChangePassword}>
                <h2>Đổi mật khẩu</h2>
                <label htmlFor="pw-cur">Mật khẩu hiện tại *</label>
                <input
                  id="pw-cur"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <label htmlFor="pw-new">Mật khẩu mới *</label>
                <input
                  id="pw-new"
                  type="password"
                  required
                  minLength={6}
                  placeholder="Tối thiểu 6 ký tự"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <label htmlFor="pw-cf">Nhập lại mật khẩu mới *</label>
                <input
                  id="pw-cf"
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                {pwError && <div className="err">{pwError}</div>}
                <button
                  className="btn r"
                  type="submit"
                  style={{ marginTop: 14 }}
                  disabled={savingPw}
                >
                  {savingPw ? "Đang cập nhật…" : "Cập nhật mật khẩu"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

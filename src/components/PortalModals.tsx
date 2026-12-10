import { useEffect, useState, type FormEvent } from "react";
import { usePortal } from "../context/PortalContext";
import { MARKET_CATS, NEWS_CATS, vnd } from "../data/portalData";
import {
  api,
  uploadMediaFile,
  type CommunityReelDto,
  type CourseDto,
  type JobDto,
  type ServiceDto,
} from "../lib/api";
import { Avatar, Icon } from "./Icon";
import { AiMessageList } from "./SharedCards";

const TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "13:30",
  "14:30",
  "15:30",
  "16:30",
];

function getUpcomingDays() {
  const now = new Date();
  const wd = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i + 1);
    return {
      weekday: wd[d.getDay()],
      label: `${d.getDate()}/${d.getMonth() + 1}`,
    };
  });
}

function AiChatModalBody() {
  const { askAi } = usePortal();
  const [input, setInput] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    void askAi(input);
    setInput("");
  };

  return (
    <div className="aipanel">
      <div className="aih">
        <img className="aio" src="/img/ai-bust.webp" alt="" />
        <div>
          <b>Trợ lý AI Công đoàn</b>
          <div className="sm mut">
            Quyền lợi, thủ tục, pháp luật lao động, nghĩa vụ quân sự
          </div>
        </div>
      </div>
      <AiMessageList />
      <div className="aisug">
        {[
          "Đăng ký vào công đoàn thế nào?",
          "Lương làm thêm ngày lễ?",
          "Khóa học nào được giảm phí?",
        ].map((q) => (
          <button key={q} type="button" onClick={() => void askAi(q)}>
            {q}
          </button>
        ))}
      </div>
      <form className="aiin" onSubmit={handleSubmit}>
        <input
          type="text"
          id="aiq2"
          placeholder="Nhập câu hỏi…"
          aria-label="Câu hỏi cho trợ lý AI"
          autoComplete="off"
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn r" type="submit">
          Gửi
        </button>
      </form>
      <p className="sm mut" style={{ margin: "6px 0 0" }}>
        AI trả lời từ dữ liệu PostgreSQL hiện hành. Việc quan trọng hãy hỏi cán
        bộ.
      </p>
    </div>
  );
}

function AuthModalBody({ initialMode }: { initialMode: "login" | "register" }) {
  const { closeModal, setAuthSession, setModal, showToast, unionUnits } =
    usePortal();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [unionUnit, setUnionUnit] = useState("");
  const [memberCardNo, setMemberCardNo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMode(initialMode);
    setError("");
  }, [initialMode]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (mode === "register" && password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") {
        const res = await api.login({ identifier, password });
        setAuthSession(res.token, res.user);
        closeModal();
        showToast(`Chào mừng trở lại, ${res.user.fullName}!`);
      } else {
        const res = await api.register({
          fullName,
          identifier,
          password,
          unionUnit: unionUnit || undefined,
          memberCardNo: memberCardNo || undefined,
        });
        setAuthSession(res.token, res.user);
        showToast("Đăng ký tài khoản thành công!");
        setModal({ type: "verify" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Thao tác thất bại");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h2>
        {mode === "register" ? "Đăng ký tài khoản đoàn viên" : "Đăng nhập"}
      </h2>
      <p className="mut sm">
        {mode === "register"
          ? "Tài khoản lưu trực tiếp trên hệ thống PostgreSQL. Sau khi đăng ký bạn có thể cập nhật hồ sơ và xác thực đoàn viên."
          : "Đăng nhập bằng số điện thoại, email hoặc tên tài khoản cán bộ."}
      </p>

      <form onSubmit={handleSubmit}>
        {mode === "register" && (
          <>
            <label htmlFor="auth-name">Họ và tên *</label>
            <input
              id="auth-name"
              type="text"
              required
              placeholder="Ví dụ: Nguyễn Văn An"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </>
        )}

        <label htmlFor="auth-id">
          {mode === "register"
            ? "Số điện thoại hoặc email *"
            : "Số điện thoại, email hoặc tên đăng nhập *"}
        </label>
        <input
          id="auth-id"
          type="text"
          required
          autoComplete="username"
          placeholder="0901234567 hoặc email@domain.vn"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />

        <label htmlFor="auth-pw">Mật khẩu *</label>
        <input
          id="auth-pw"
          type="password"
          required
          minLength={6}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          placeholder="Tối thiểu 6 ký tự"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {mode === "register" && (
          <>
            <label htmlFor="auth-pw2">Nhập lại mật khẩu *</label>
            <input
              id="auth-pw2"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Nhập lại mật khẩu"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <div className="f2">
              <div>
                <label htmlFor="auth-unit">Công đoàn cơ sở</label>
                <select
                  id="auth-unit"
                  value={unionUnit}
                  onChange={(e) => setUnionUnit(e.target.value)}
                >
                  <option value="">Chọn CĐCS (không bắt buộc)</option>
                  {unionUnits.map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name}
                    </option>
                  ))}
                  <option value="Chưa có CĐCS (đoàn viên tự do)">
                    Chưa có CĐCS (đoàn viên tự do)
                  </option>
                </select>
              </div>
              <div>
                <label htmlFor="auth-card">Số thẻ đoàn viên</label>
                <input
                  id="auth-card"
                  type="text"
                  placeholder="CD-SG-..."
                  value={memberCardNo}
                  onChange={(e) => setMemberCardNo(e.target.value)}
                />
              </div>
            </div>
          </>
        )}

        {error && <div className="err">{error}</div>}

        <button
          className="btn r"
          style={{ width: "100%", marginTop: 14 }}
          type="submit"
          disabled={busy}
        >
          {busy
            ? "Đang xử lý…"
            : mode === "register"
              ? "Tạo tài khoản"
              : "Đăng nhập"}
        </button>
      </form>

      {mode === "login" && (
        <div className="hint-box">
          <b>Tài khoản đoàn viên mẫu (DB thật):</b>
          <div className="row">
            <button
              type="button"
              className="btn sm"
              onClick={() => {
                setIdentifier("0901234567");
                setPassword("CongDoan@2026");
              }}
            >
              Điền nhanh: Nguyễn Thị Lan (Đoàn viên)
            </button>
          </div>
        </div>
      )}

      <p className="sm" style={{ textAlign: "center", marginTop: 14 }}>
        {mode === "register" ? (
          <>
            Đã có tài khoản?{" "}
            <a
              href="#login"
              style={{ color: "var(--redT)", fontWeight: 600 }}
              onClick={(e) => {
                e.preventDefault();
                setMode("login");
                setError("");
              }}
            >
              Đăng nhập
            </a>
          </>
        ) : (
          <>
            Chưa có tài khoản?{" "}
            <a
              href="#register"
              style={{ color: "var(--redT)", fontWeight: 600 }}
              onClick={(e) => {
                e.preventDefault();
                setMode("register");
                setError("");
              }}
            >
              Đăng ký ngay
            </a>
          </>
        )}
      </p>
    </>
  );
}

function VerifyModalBody() {
  const { closeModal, setUser, showToast, unionUnits, user } = usePortal();
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [unionUnit, setUnionUnit] = useState(user?.unionUnit ?? "");
  const [memberCardNo, setMemberCardNo] = useState(user?.memberCardNo ?? "");
  const [docUrl, setDocUrl] = useState(user?.verificationDocUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await api.verifyMember({
        fullName,
        unionUnit,
        memberCardNo,
        verificationDocUrl: docUrl,
      });
      setUser(res.user);
      closeModal();
      showToast("Đã gửi hồ sơ xác thực đoàn viên tới cán bộ CĐCS");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể gửi xác thực");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h2>Xác thực đoàn viên</h2>
      <p className="mut sm">
        Gửi thông tin CĐCS và ảnh thẻ đoàn viên/CCCD để cán bộ xác thực chính
        thức. Bạn có thể bỏ qua và cập nhật sau trong trang Hồ sơ cá nhân.
      </p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="ver-name">Họ và tên *</label>
        <input
          id="ver-name"
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <label htmlFor="ver-unit">Công đoàn cơ sở *</label>
        <select
          id="ver-unit"
          required
          value={unionUnit}
          onChange={(e) => setUnionUnit(e.target.value)}
        >
          <option value="">Chọn CĐCS của bạn</option>
          {unionUnits.map((u) => (
            <option key={u.id} value={u.name}>
              {u.name}
            </option>
          ))}
          <option value="Chưa có CĐCS (đoàn viên tự do)">
            Chưa có CĐCS (đoàn viên tự do)
          </option>
        </select>
        <label htmlFor="ver-card">Số thẻ đoàn viên</label>
        <input
          id="ver-card"
          type="text"
          placeholder="Có thể bỏ trống nếu chưa có thẻ"
          value={memberCardNo}
          onChange={(e) => setMemberCardNo(e.target.value)}
        />
        <label htmlFor="ver-file">Ảnh thẻ đoàn viên hoặc CCCD</label>
        <input
          id="ver-file"
          type="file"
          accept="image/*,.pdf"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setUploading(true);
            try {
              const up = await uploadMediaFile(file);
              setDocUrl(up.url);
              showToast("Đã tải ảnh giấy tờ lên hệ thống");
            } catch (err) {
              setError(
                err instanceof Error ? err.message : "Không thể tải tệp",
              );
            } finally {
              setUploading(false);
            }
          }}
        />
        {docUrl && (
          <p className="sm ok" style={{ marginTop: 6 }}>
            ✓ Đã đính kèm tệp xác thực
          </p>
        )}
        {error && <div className="err">{error}</div>}
        <div className="row sp" style={{ marginTop: 14 }}>
          <button type="button" className="btn" onClick={closeModal}>
            Để sau
          </button>
          <button className="btn r" type="submit" disabled={busy || uploading}>
            {uploading ? "Đang tải tệp…" : busy ? "Đang gửi…" : "Gửi xác thực"}
          </button>
        </div>
      </form>
    </>
  );
}

function BookModalBody({ service }: { service: ServiceDto }) {
  const { closeModal, setModal, showToast } = usePortal();
  const days = getUpcomingDays();
  const [selectedDay, setSelectedDay] = useState(days[0].label);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSelectedSlot("");
    void api
      .getBookedSlots(service.id, selectedDay)
      .then((res) => setBookedSlots(res.bookedSlots))
      .catch(() => setBookedSlots([]));
  }, [service.id, selectedDay]);

  const handleConfirm = async () => {
    if (!selectedSlot) return;
    setBusy(true);
    try {
      const res = await api.bookService(service.id, {
        bookingDate: selectedDay,
        timeSlot: selectedSlot,
        note,
      });
      setModal({
        type: "bookDone",
        serviceName: res.serviceName,
        day: res.day,
        slot: res.slot,
        code: res.code,
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể đặt lịch");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h2>{service.n}</h2>
      <p className="mut sm">
        {service.x || `${service.c} · ${service.f}`}
      </p>
      <label>Chọn ngày</label>
      <div className="days">
        {days.map((d) => (
          <button
            key={d.label}
            type="button"
            className={selectedDay === d.label ? "on" : undefined}
            onClick={() => setSelectedDay(d.label)}
          >
            {d.weekday}
            <b>{d.label}</b>
          </button>
        ))}
      </div>
      <label>Chọn giờ (giờ gạch là đã có người đặt)</label>
      <div className="slots">
        {TIME_SLOTS.map((h) => {
          const isBooked = bookedSlots.includes(h);
          return (
            <button
              key={h}
              type="button"
              disabled={isBooked}
              className={selectedSlot === h ? "on" : undefined}
              onClick={() => setSelectedSlot(h)}
            >
              {h}
            </button>
          );
        })}
      </div>
      <label htmlFor="bn">Ghi chú</label>
      <input
        type="text"
        id="bn"
        placeholder="Ví dụ: 2 người, cần máy chiếu…"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div
        className="banner r"
        style={{ margin: "16px 0 0", padding: "12px 14px" }}
      >
        <Icon name="info" size={18} />
        <span className="sm">
          Thanh toán trực tiếp tại nơi cung cấp dịch vụ. Lịch đặt được lưu trên
          hệ thống.
        </span>
      </div>
      <div className="row sp" style={{ marginTop: 16 }}>
        <button type="button" className="btn" onClick={closeModal}>
          Hủy
        </button>
        <button
          type="button"
          className="btn b"
          disabled={!selectedSlot || busy}
          onClick={() => void handleConfirm()}
        >
          {busy ? "Đang đặt…" : "Xác nhận đặt lịch"}
        </button>
      </div>
    </>
  );
}

function NewReelModalBody({ onCreated }: { onCreated?: () => void }) {
  const { closeModal, currentPage, goTo, setFtab, showToast } = usePortal();
  const [mediaUrl, setMediaUrl] = useState("");
  const [isVideo, setIsVideo] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState("");
  const [hashtag, setHashtag] = useState("");
  const [groupName, setGroupName] = useState("Tất cả đoàn viên phường");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const up = await uploadMediaFile(file);
      setMediaUrl(up.url);
      setIsVideo(up.isVideo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải tệp lên");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!mediaUrl) {
      setError("Vui lòng chọn ảnh hoặc video trước");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const created = await api.createReel({
        caption: caption.trim() || "Hoạt động công đoàn mới",
        hashtag: hashtag.trim(),
        groupName,
        mediaUrl,
        isVideo,
      });
      setFtab("reel");
      closeModal();
      onCreated?.();
      if (currentPage !== "bang-tin") goTo("bang-tin");
      showToast(
        created.status === "approved"
          ? "Đã đăng video/ảnh lên Bảng tin!"
          : "Đã gửi video/ảnh. Bài hiện với bạn và chờ cán bộ duyệt.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể đăng bài");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Đăng video hoặc ảnh</h2>
      <p className="mut sm">
        Khung dọc 9:16 như TikTok. Hỗ trợ ảnh hoặc video MP4/WebM (tối đa 25MB).
      </p>
      <label htmlFor="rf">Chọn tệp *</label>
      <input
        type="file"
        id="rf"
        accept="image/*,video/mp4,video/webm,video/quicktime"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleFile(f);
        }}
      />
      <div className="rprev">
        {uploading ? (
          <span className="sm">Đang tải lên máy chủ…</span>
        ) : mediaUrl ? (
          isVideo ? (
            <video src={mediaUrl} autoPlay muted loop playsInline />
          ) : (
            <img src={mediaUrl} alt="" />
          )
        ) : (
          <>
            <Icon name="img" size={30} />
            <span className="sm">Xem trước khung 9:16</span>
          </>
        )}
      </div>
      <label htmlFor="rx">Mô tả *</label>
      <input
        type="text"
        id="rx"
        required
        placeholder="Ví dụ: Hội thao khoa Nội cuối tuần"
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
      />
      <div className="f2">
        <div>
          <label htmlFor="rtag">Hashtag</label>
          <input
            type="text"
            id="rtag"
            placeholder="#DoanVienKhoe"
            value={hashtag}
            onChange={(e) => setHashtag(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="rg">Đăng vào nhóm</label>
          <select
            id="rg"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          >
            <option>Tất cả đoàn viên phường</option>
            <option>CĐCS Bệnh viện Q.1</option>
            <option>Nữ công phường</option>
            <option>CLB Chạy bộ đoàn viên</option>
          </select>
        </div>
      </div>
      {error && <div className="err">{error}</div>}
      <div className="row sp" style={{ marginTop: 16 }}>
        <button type="button" className="btn" onClick={closeModal}>
          Hủy
        </button>
        <button className="btn b" type="submit" disabled={busy || uploading}>
          {busy ? "Đang đăng…" : "Đăng ngay"}
        </button>
      </div>
    </form>
  );
}

function ReelCommentsModalBody({
  reel: initialReel,
  onUpdated,
}: {
  reel: CommunityReelDto;
  onUpdated?: (next: CommunityReelDto) => void;
}) {
  const { closeModal, requireLogin, showToast } = usePortal();
  const [reel, setReel] = useState(initialReel);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (requireLogin("Đăng nhập để bình luận")) return;
    const text = comment.trim();
    if (!text) return;
    setBusy(true);
    try {
      const created = await api.addReelComment(reel.id, text);
      const next = { ...reel, comments: [...reel.comments, created] };
      setReel(next);
      onUpdated?.(next);
      setComment("");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể gửi bình luận");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h2>Bình luận ({reel.comments.length})</h2>
      <p className="mut sm">
        {reel.authorName}: {reel.caption}
      </p>
      {reel.comments.length > 0 ? (
        reel.comments.map((c) => (
          <div className="cmt" key={c.id}>
            <div className="row sp">
              <b>{c.authorName}</b>
              <span className="mut" style={{ fontSize: 12 }}>
                {c.timeLabel}
              </span>
            </div>
            <div>{c.content}</div>
          </div>
        ))
      ) : (
        <p className="mut">Chưa có bình luận. Hãy là người đầu tiên!</p>
      )}
      <form className="cbox" style={{ marginTop: 14 }} onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Viết bình luận…"
          aria-label="Bình luận"
          autoFocus
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <button className="btn sm b" type="submit" disabled={busy}>
          Gửi
        </button>
      </form>
      <button
        type="button"
        className="btn"
        style={{ marginTop: 12 }}
        onClick={closeModal}
      >
        Đóng
      </button>
    </>
  );
}

function CourseRegModalBody({
  course,
  onRegistered,
}: {
  course: CourseDto;
  onRegistered?: () => void;
}) {
  const { closeModal, showToast, user } = usePortal();
  const [schedule, setSchedule] = useState(course.sch[0] ?? "");
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const discounted = (course.fee * (100 - course.off)) / 100;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const created = await api.registerCourse(course.id, {
        schedule,
        fullName,
        phone,
        note,
      });
      closeModal();
      onRegistered?.();
      showToast(`Đã đăng ký khóa học, mã ${created.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể đăng ký");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Đăng ký khóa học</h2>
      <p>
        <b>{course.n}</b>
        <br />
        <span className="mut sm">
          Khai giảng {course.st} · {course.dur}
        </span>
      </p>
      <label>Chọn lớp</label>
      {course.sch.map((x) => (
        <label className="ck" key={x}>
          <input
            type="radio"
            name="crs"
            value={x}
            checked={schedule === x}
            onChange={() => setSchedule(x)}
          />{" "}
          {x}
        </label>
      ))}
      <label htmlFor="cr1">Họ và tên *</label>
      <input
        type="text"
        id="cr1"
        required
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
      />
      <label htmlFor="cr2">Điện thoại *</label>
      <input
        type="tel"
        id="cr2"
        required
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <label htmlFor="cr3">Ghi chú</label>
      <input
        type="text"
        id="cr3"
        placeholder="Ví dụ: cần xuất hóa đơn cho cơ quan"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div
        className="banner r"
        style={{ margin: "14px 0 0", padding: "10px 14px" }}
      >
        <Icon name="info" size={18} />
        <span className="sm">
          Học phí {course.fee && discounted ? vnd(discounted) : "miễn phí"},
          đóng trực tiếp tại cơ sở đào tạo vào buổi học đầu tiên.
        </span>
      </div>
      {error && <div className="err">{error}</div>}
      <div className="row sp" style={{ marginTop: 14 }}>
        <button type="button" className="btn" onClick={closeModal}>
          Hủy
        </button>
        <button className="btn r" type="submit" disabled={busy}>
          {busy ? "Đang gửi…" : "Gửi đăng ký"}
        </button>
      </div>
    </form>
  );
}

function JobApplyModalBody({
  job,
  onApplied,
}: {
  job: JobDto;
  onApplied?: () => void;
}) {
  const { closeModal, showToast, user } = usePortal();
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [cvUrl, setCvUrl] = useState("");
  const [intro, setIntro] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.applyJob(job.id, { fullName, phone, cvUrl, intro });
      closeModal();
      onApplied?.();
      showToast("Đã gửi hồ sơ ứng tuyển, đơn vị tuyển dụng sẽ liên hệ");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể gửi hồ sơ");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Ứng tuyển</h2>
      <p>
        <b>{job.t}</b>
        <br />
        <span className="mut sm">
          {job.co} · {job.sal}
        </span>
      </p>
      <label htmlFor="ap1">Họ và tên *</label>
      <input
        type="text"
        id="ap1"
        required
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
      />
      <label htmlFor="ap2">Điện thoại *</label>
      <input
        type="tel"
        id="ap2"
        required
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <label htmlFor="ap3">CV (ảnh hoặc PDF)</label>
      <input
        type="file"
        id="ap3"
        accept="image/*,.pdf"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setUploading(true);
          try {
            const up = await uploadMediaFile(f);
            setCvUrl(up.url);
            showToast("Đã tải CV lên hệ thống");
          } catch (err) {
            setError(err instanceof Error ? err.message : "Lỗi tải tệp");
          } finally {
            setUploading(false);
          }
        }}
      />
      {cvUrl && <p className="sm ok">✓ Đã đính kèm CV</p>}
      <label htmlFor="ap4">Giới thiệu ngắn</label>
      <textarea
        id="ap4"
        placeholder="Kinh nghiệm, thời gian có thể đi làm…"
        value={intro}
        onChange={(e) => setIntro(e.target.value)}
      />
      {error && <div className="err">{error}</div>}
      <div className="row sp" style={{ marginTop: 14 }}>
        <button type="button" className="btn" onClick={closeModal}>
          Hủy
        </button>
        <button className="btn r" type="submit" disabled={busy || uploading}>
          {uploading ? "Đang tải CV…" : busy ? "Đang gửi…" : "Gửi hồ sơ"}
        </button>
      </div>
    </form>
  );
}

function NewItemModalBody({ onCreated }: { onCreated?: () => void }) {
  const { closeModal, showToast, user } = usePortal();
  const [title, setTitle] = useState("");
  const [priceLabel, setPriceLabel] = useState("");
  const [category, setCategory] = useState(MARKET_CATS[1]);
  const [sellerPhone, setSellerPhone] = useState(user?.phone ?? "");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const created = await api.createMarketItem({
        title,
        priceLabel,
        category,
        sellerPhone,
        imageUrl,
      });
      closeModal();
      onCreated?.();
      showToast(
        created.status === "approved"
          ? "Đã đăng tin bán lên Chợ Công đoàn!"
          : "Đã đăng tin. Tin hiện với bạn và chờ cán bộ duyệt.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể đăng tin");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Đăng tin bán</h2>
      <label htmlFor="it1">Tên món hàng *</label>
      <input
        type="text"
        id="it1"
        required
        placeholder="Ví dụ: Bánh bông lan trứng muối"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <div className="f2">
        <div>
          <label htmlFor="it2">Giá *</label>
          <input
            type="text"
            id="it2"
            required
            placeholder="Ví dụ: 80.000đ"
            value={priceLabel}
            onChange={(e) => setPriceLabel(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="it3">Danh mục</label>
          <select
            id="it3"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {MARKET_CATS.slice(1).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
      <label htmlFor="it-phone">Số điện thoại liên hệ</label>
      <input
        type="tel"
        id="it-phone"
        placeholder="0901 234 567"
        value={sellerPhone}
        onChange={(e) => setSellerPhone(e.target.value)}
      />
      <label htmlFor="it4">Ảnh sản phẩm</label>
      <input
        type="file"
        id="it4"
        accept="image/*"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setUploading(true);
          try {
            const up = await uploadMediaFile(f);
            setImageUrl(up.url);
          } catch (err) {
            setError(err instanceof Error ? err.message : "Lỗi tải ảnh");
          } finally {
            setUploading(false);
          }
        }}
      />
      {imageUrl && (
        <div className="pv" style={{ maxHeight: 180 }}>
          <img
            src={imageUrl}
            alt=""
            style={{ width: "100%", maxHeight: 180, objectFit: "cover" }}
          />
        </div>
      )}
      <p className="mut sm">
        Đăng tin miễn phí. Không thu phí trung gian.
      </p>
      {error && <div className="err">{error}</div>}
      <div className="row sp">
        <button type="button" className="btn" onClick={closeModal}>
          Hủy
        </button>
        <button className="btn b" type="submit" disabled={busy || uploading}>
          {uploading ? "Đang tải ảnh…" : busy ? "Đang đăng…" : "Đăng tin"}
        </button>
      </div>
    </form>
  );
}

export function PortalModals() {
  const {
    activities,
    closeModal,
    goTo,
    logout,
    modal,
    refreshBootstrap,
    setModal,
    showToast,
    user,
  } = usePortal();

  const [formBusy, setFormBusy] = useState(false);

  if (!modal) {
    return (
      <div className="modal" id="modal">
        <div className="mbox" role="dialog" aria-modal="true" />
      </div>
    );
  }

  const isWide =
    modal.type === "photoLightbox" ||
    modal.type === "albumLightbox" ||
    modal.type === "newsDetail";

  return (
    <div
      className="modal on"
      id="modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        className={`mbox ${isWide ? "wide" : ""}`}
        id="mbox"
        role="dialog"
        aria-modal="true"
      >
        {modal.type === "ai" && <AiChatModalBody />}
        {modal.type === "auth" && <AuthModalBody initialMode={modal.mode} />}
        {modal.type === "verify" && <VerifyModalBody />}

        {modal.type === "umenu" && user && (
          <>
            <div className="row" style={{ gap: 14, marginBottom: 12 }}>
              <Avatar
                name={user.fullName}
                src={user.avatarUrl}
                bg={user.role === "admin" ? "#c8102e" : "#0b3d91"}
                size={56}
              />
              <div>
                <h2 style={{ margin: 0 }}>{user.fullName}</h2>
                <p className="mut sm" style={{ margin: "2px 0 0" }}>
                  {user.verified
                    ? `Đoàn viên đã xác thực · ${user.unionUnit}`
                    : `${user.unionUnit}`}
                </p>
                {user.role === "admin" || user.role === "officer" ? (
                  <span className="tag" style={{ marginTop: 4 }}>
                    Cán bộ quản trị
                  </span>
                ) : null}
              </div>
            </div>
            <button
              type="button"
              className="btn b"
              style={{ width: "100%", marginBottom: 8 }}
              onClick={() => {
                closeModal();
                goTo("ho-so");
              }}
            >
              Mở Hồ sơ cá nhân &amp; Thẻ đoàn viên
            </button>
            {!user.verified && (
              <button
                type="button"
                className="btn r"
                style={{ width: "100%", marginBottom: 8 }}
                onClick={() => setModal({ type: "verify" })}
              >
                Gửi xác thực đoàn viên
              </button>
            )}
            {(user.role === "admin" || user.role === "officer") && (
              <button
                type="button"
                className="btn"
                style={{ width: "100%", marginBottom: 8 }}
                onClick={() => {
                  closeModal();
                  goTo("quan-tri");
                }}
              >
                Trang Quản trị Cán bộ
              </button>
            )}
            <button
              type="button"
              className="btn"
              style={{ width: "100%" }}
              onClick={logout}
            >
              Đăng xuất
            </button>
          </>
        )}

        {modal.type === "book" && <BookModalBody service={modal.service} />}

        {modal.type === "bookDone" && (
          <div style={{ textAlign: "center" }}>
            <div className="ok">
              <Icon name="check" size={48} />
            </div>
            <h2>Đặt lịch thành công</h2>
            <p>
              <b>{modal.serviceName}</b>
              <br />
              {modal.slot}, ngày {modal.day}
            </p>
            <p>
              Mã đặt lịch <span className="code">{modal.code}</span>
            </p>
            <p className="mut sm">
              Thanh toán tại chỗ. Lịch hẹn đã được lưu vào Hồ sơ của bạn.
            </p>
            <button type="button" className="btn b" onClick={closeModal}>
              Xong
            </button>
          </div>
        )}

        {modal.type === "courseReg" && (
          <CourseRegModalBody
            course={modal.course}
            onRegistered={modal.onRegistered}
          />
        )}

        {modal.type === "jobApply" && (
          <JobApplyModalBody job={modal.job} onApplied={modal.onApplied} />
        )}

        {modal.type === "postJob" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              setFormBusy(true);
              try {
                await api.createJob({
                  title: String(fd.get("title") ?? ""),
                  company: String(fd.get("company") ?? ""),
                  salary: String(fd.get("salary") ?? ""),
                  category: String(fd.get("category") ?? "Dịch vụ"),
                });
                closeModal();
                modal.onCreated?.();
                showToast("Đã gửi tin tuyển dụng tới hàng chờ duyệt");
              } catch (err) {
                showToast(
                  err instanceof Error ? err.message : "Không thể gửi tin",
                );
              } finally {
                setFormBusy(false);
              }
            }}
          >
            <h2>Đăng tin tuyển dụng</h2>
            <p className="mut sm">
              Doanh nghiệp, CĐCS hoặc đoàn viên đăng miễn phí. Tin được cán bộ
              duyệt trước khi hiển thị.
            </p>
            <label htmlFor="pj1">Vị trí *</label>
            <input type="text" id="pj1" name="title" required />
            <label htmlFor="pj2">Đơn vị tuyển *</label>
            <input type="text" id="pj2" name="company" required />
            <div className="f2">
              <div>
                <label htmlFor="pj3">Mức lương *</label>
                <input
                  type="text"
                  id="pj3"
                  name="salary"
                  required
                  placeholder="9 – 12 triệu"
                />
              </div>
              <div>
                <label htmlFor="pj4">Nhóm ngành</label>
                <select id="pj4" name="category">
                  <option>Dịch vụ</option>
                  <option>Văn phòng</option>
                  <option>Lao động phổ thông</option>
                  <option>Y tế</option>
                  <option>Giáo dục</option>
                </select>
              </div>
            </div>
            <div className="row sp" style={{ marginTop: 14 }}>
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button className="btn r" type="submit" disabled={formBusy}>
                {formBusy ? "Đang gửi…" : "Gửi duyệt"}
              </button>
            </div>
          </form>
        )}

        {modal.type === "sponsor" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              setFormBusy(true);
              try {
                await api.submitSponsor({
                  orgName: String(fd.get("orgName") ?? ""),
                  contactInfo: String(fd.get("contactInfo") ?? ""),
                  supportType: String(fd.get("supportType") ?? ""),
                });
                closeModal();
                showToast("Đã ghi nhận đăng ký tài trợ, cán bộ sẽ liên hệ sớm");
              } catch (err) {
                showToast(
                  err instanceof Error ? err.message : "Không thể gửi đăng ký",
                );
              } finally {
                setFormBusy(false);
              }
            }}
          >
            <h2>Trở thành nhà tài trợ</h2>
            <p className="mut">
              Doanh nghiệp, cửa hàng muốn đồng hành chăm lo cho đoàn viên để lại
              thông tin, Văn phòng Công đoàn phường sẽ liên hệ.
            </p>
            <label htmlFor="sp1">Tên đơn vị *</label>
            <input type="text" id="sp1" name="orgName" required />
            <label htmlFor="sp2">Người liên hệ và số điện thoại *</label>
            <input type="text" id="sp2" name="contactInfo" required />
            <label htmlFor="sp3">Hình thức</label>
            <select id="sp3" name="supportType">
              <option>Tài trợ chương trình (Tết, Mái ấm…)</option>
              <option>Ưu đãi giảm giá cho đoàn viên</option>
              <option>Hiện vật, quà tặng</option>
            </select>
            <div className="row sp" style={{ marginTop: 16 }}>
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button className="btn r" type="submit" disabled={formBusy}>
                Gửi đăng ký
              </button>
            </div>
          </form>
        )}

        {modal.type === "nominate" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              setFormBusy(true);
              try {
                await api.submitNomination({
                  nomineeName: String(fd.get("nomineeName") ?? ""),
                  unionUnit: String(fd.get("unionUnit") ?? ""),
                  achievement: String(fd.get("achievement") ?? ""),
                });
                closeModal();
                showToast("Đã gửi đề cử đoàn viên nêu gương thành công");
              } catch (err) {
                showToast(
                  err instanceof Error ? err.message : "Không thể gửi đề cử",
                );
              } finally {
                setFormBusy(false);
              }
            }}
          >
            <h2>Giới thiệu đoàn viên nêu gương</h2>
            <label htmlFor="nm1">Họ tên đoàn viên *</label>
            <input type="text" id="nm1" name="nomineeName" required />
            <label htmlFor="nm2">Đơn vị *</label>
            <input type="text" id="nm2" name="unionUnit" required />
            <label htmlFor="nm3">Việc làm, thành tích *</label>
            <textarea id="nm3" name="achievement" required />
            <div className="row sp" style={{ marginTop: 14 }}>
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button className="btn r" type="submit" disabled={formBusy}>
                Gửi giới thiệu
              </button>
            </div>
          </form>
        )}

        {modal.type === "newReel" && (
          <NewReelModalBody onCreated={modal.onCreated} />
        )}

        {modal.type === "reelComments" && (
          <ReelCommentsModalBody
            reel={modal.reel}
            onUpdated={modal.onUpdated}
          />
        )}

        {modal.type === "newItem" && (
          <NewItemModalBody onCreated={modal.onCreated} />
        )}

        {modal.type === "contactSeller" && (
          <>
            <h2>Liên hệ {modal.seller}</h2>
            <p className="mut">
              Người mua và người bán tự trao đổi. Công đoàn không thu phí và
              không giữ tiền.
            </p>
            <div
              className="g2"
              style={{
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
                marginTop: 16,
              }}
            >
              <a
                className="btn b"
                href={`tel:${modal.phone.replace(/\s+/g, "")}`}
              >
                <Icon name="chat" size={18} /> Gọi {modal.phone}
              </a>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  void navigator.clipboard?.writeText(modal.phone);
                  showToast(`Đã sao chép số ${modal.phone}`);
                }}
              >
                Sao chép SĐT
              </button>
            </div>
            <p className="mut sm" style={{ marginTop: 14 }}>
              Lưu ý: kiểm tra hàng trước khi thanh toán. Báo cáo tin vi phạm cho
              cán bộ duyệt bài.
            </p>
            <button
              type="button"
              className="btn"
              style={{ marginTop: 8 }}
              onClick={closeModal}
            >
              Đóng
            </button>
          </>
        )}

        {modal.type === "regService" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              setFormBusy(true);
              try {
                await api.submitServiceProvider({
                  serviceName: String(fd.get("serviceName") ?? ""),
                  phone: String(fd.get("phone") ?? ""),
                });
                closeModal();
                showToast("Đã gửi đăng ký, cán bộ sẽ liên hệ trong 3 ngày");
              } catch (err) {
                showToast(
                  err instanceof Error ? err.message : "Không thể gửi đăng ký",
                );
              } finally {
                setFormBusy(false);
              }
            }}
          >
            <h2>Đăng ký cung cấp dịch vụ</h2>
            <p className="mut">
              Đoàn viên có cửa hàng, nghề tự do hoặc doanh nghiệp muốn làm đối
              tác ưu đãi có thể đăng ký. Cán bộ sẽ liên hệ xác minh.
            </p>
            <label htmlFor="r1">Tên dịch vụ *</label>
            <input type="text" id="r1" name="serviceName" required />
            <label htmlFor="r2">Số điện thoại *</label>
            <input type="tel" id="r2" name="phone" required />
            <div className="row sp" style={{ marginTop: 16 }}>
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button className="btn b" type="submit" disabled={formBusy}>
                Gửi đăng ký
              </button>
            </div>
          </form>
        )}

        {modal.type === "sendNotify" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              setFormBusy(true);
              try {
                await api.sendAdminAnnouncement({
                  title: String(fd.get("title") ?? ""),
                  content: String(fd.get("content") ?? ""),
                  audience: String(fd.get("audience") ?? "Tất cả đoàn viên"),
                  pinned: fd.get("pinned") === "on",
                });
                await refreshBootstrap();
                closeModal();
                modal.onSent?.();
                showToast("Đã phát hành thông báo tới đoàn viên");
              } catch (err) {
                showToast(
                  err instanceof Error ? err.message : "Không thể gửi thông báo",
                );
              } finally {
                setFormBusy(false);
              }
            }}
          >
            <h2>Gửi thông báo chính thức</h2>
            <label htmlFor="n1">Tiêu đề *</label>
            <input
              type="text"
              id="n1"
              name="title"
              required
              defaultValue="Lịch nghỉ Tết Dương lịch 2027 của Văn phòng"
            />
            <label htmlFor="n2">Nội dung</label>
            <textarea
              id="n2"
              name="content"
              defaultValue="Văn phòng Công đoàn phường nghỉ ngày 01/01/2027, làm việc lại từ 04/01/2027."
            />
            <label htmlFor="n3">Gửi đến</label>
            <select id="n3" name="audience">
              <option>Tất cả đoàn viên (3.240)</option>
              <option>Chủ tịch các CĐCS (48)</option>
              <option>CĐCS Khu 1</option>
            </select>
            <label className="ck">
              <input type="checkbox" name="pinned" defaultChecked /> Ghim lên
              Bảng tin Cộng đồng và Trang chủ
            </label>
            <div className="row sp" style={{ marginTop: 12 }}>
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button className="btn r" type="submit" disabled={formBusy}>
                {formBusy ? "Đang gửi…" : "Gửi thông báo"}
              </button>
            </div>
          </form>
        )}

        {modal.type === "createNews" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              setFormBusy(true);
              try {
                let imageUrl = "";
                const file = fd.get("image") as File | null;
                if (file && file.size > 0) {
                  const up = await uploadMediaFile(file);
                  imageUrl = up.url;
                }
                await api.createAdminNews({
                  category: String(fd.get("category") ?? "Thông báo"),
                  title: String(fd.get("title") ?? ""),
                  excerpt: String(fd.get("excerpt") ?? ""),
                  content: String(fd.get("content") ?? ""),
                  imageUrl,
                });
                closeModal();
                modal.onCreated?.();
                showToast("Đã xuất bản bài viết Tin tức");
              } catch (err) {
                showToast(
                  err instanceof Error ? err.message : "Không thể đăng tin tức",
                );
              } finally {
                setFormBusy(false);
              }
            }}
          >
            <h2>Đăng tin tức / thông báo mới</h2>
            <label htmlFor="nw-cat">Danh mục</label>
            <select id="nw-cat" name="category">
              {NEWS_CATS.slice(1).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <label htmlFor="nw-t">Tiêu đề *</label>
            <input type="text" id="nw-t" name="title" required />
            <label htmlFor="nw-x">Tóm tắt ngắn *</label>
            <input type="text" id="nw-x" name="excerpt" required />
            <label htmlFor="nw-c">Nội dung chi tiết</label>
            <textarea id="nw-c" name="content" />
            <label htmlFor="nw-img">Ảnh bìa</label>
            <input type="file" id="nw-img" name="image" accept="image/*" />
            <div className="row sp" style={{ marginTop: 14 }}>
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button className="btn r" type="submit" disabled={formBusy}>
                {formBusy ? "Đang lưu…" : "Xuất bản"}
              </button>
            </div>
          </form>
        )}

        {modal.type === "createEvent" && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              setFormBusy(true);
              try {
                await api.createAdminEvent({
                  title: String(fd.get("title") ?? ""),
                  weekday: String(fd.get("weekday") ?? "Thứ Bảy"),
                  dayNum: Number(fd.get("dayNum") ?? 15),
                  monthLabel: String(fd.get("monthLabel") ?? "Th1"),
                  location: String(fd.get("location") ?? ""),
                  capacity: Number(fd.get("capacity") ?? 200),
                });
                await refreshBootstrap();
                closeModal();
                modal.onCreated?.();
                showToast("Đã tạo sự kiện mới");
              } catch (err) {
                showToast(
                  err instanceof Error ? err.message : "Không thể tạo sự kiện",
                );
              } finally {
                setFormBusy(false);
              }
            }}
          >
            <h2>Tạo sự kiện mới</h2>
            <label htmlFor="ev-t">Tên sự kiện *</label>
            <input type="text" id="ev-t" name="title" required />
            <div className="f2">
              <div>
                <label htmlFor="ev-w">Thứ</label>
                <input
                  type="text"
                  id="ev-w"
                  name="weekday"
                  defaultValue="Thứ Bảy"
                  required
                />
              </div>
              <div>
                <label htmlFor="ev-d">Ngày (1–31)</label>
                <input
                  type="number"
                  id="ev-d"
                  name="dayNum"
                  min={1}
                  max={31}
                  defaultValue={18}
                  required
                />
              </div>
            </div>
            <div className="f2">
              <div>
                <label htmlFor="ev-m">Tháng</label>
                <input
                  type="text"
                  id="ev-m"
                  name="monthLabel"
                  defaultValue="Th1"
                  required
                />
              </div>
              <div>
                <label htmlFor="ev-cap">Số chỗ tối đa</label>
                <input
                  type="number"
                  id="ev-cap"
                  name="capacity"
                  min={10}
                  defaultValue={200}
                  required
                />
              </div>
            </div>
            <label htmlFor="ev-at">Thời gian &amp; địa điểm *</label>
            <input
              type="text"
              id="ev-at"
              name="location"
              required
              placeholder="8:00 · Hội trường UBND phường"
            />
            <div className="row sp" style={{ marginTop: 14 }}>
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button className="btn r" type="submit" disabled={formBusy}>
                {formBusy ? "Đang tạo…" : "Tạo sự kiện"}
              </button>
            </div>
          </form>
        )}

        {modal.type === "newsDetail" && (
          <div>
            <span className="tag">{modal.item.c}</span>
            <h2 style={{ marginTop: 8 }}>{modal.item.t}</h2>
            <p className="mut sm">Đăng ngày {modal.item.d}</p>
            {modal.item.imageUrl && (
              <img
                src={modal.item.imageUrl}
                alt={modal.item.t}
                style={{
                  width: "100%",
                  maxHeight: 360,
                  objectFit: "cover",
                  borderRadius: 12,
                  margin: "12px 0",
                }}
              />
            )}
            <p style={{ fontWeight: 600 }}>{modal.item.x}</p>
            <p style={{ whiteSpace: "pre-line" }}>
              {modal.item.content || modal.item.x}
            </p>
            <button
              type="button"
              className="btn"
              style={{ marginTop: 12 }}
              onClick={closeModal}
            >
              Đóng
            </button>
          </div>
        )}

        {modal.type === "photoLightbox" &&
          (() => {
            const imgs = modal.imgs;
            const n = imgs.length;
            if (!n) return null;
            const k = ((modal.index % n) + n) % n;
            return (
              <div className="lb">
                <img src={imgs[k]} alt="" />
                {modal.caption && (
                  <p style={{ margin: "10px 0 0" }}>{modal.caption}</p>
                )}
                <div className="row sp" style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    className="btn"
                    disabled={n < 2}
                    onClick={() =>
                      setModal({ ...modal, index: (k - 1 + n) % n })
                    }
                  >
                    ← Trước
                  </button>
                  <span className="sm mut">
                    {k + 1} / {n}
                  </span>
                  <button
                    type="button"
                    className="btn"
                    disabled={n < 2}
                    onClick={() => setModal({ ...modal, index: (k + 1) % n })}
                  >
                    Sau →
                  </button>
                </div>
                <button
                  type="button"
                  className="btn"
                  style={{ width: "100%", marginTop: 10 }}
                  onClick={closeModal}
                >
                  Đóng
                </button>
              </div>
            );
          })()}

        {modal.type === "albumLightbox" &&
          activities.length > 0 &&
          (() => {
            const n = activities.length;
            const k = ((modal.albumIndex % n) + n) % n;
            const act = activities[k];
            return (
              <div className="lb">
                <img src={act.imageUrl} alt="" />
                <p style={{ margin: "10px 0 0" }}>
                  <b>{act.t}</b>
                  {act.d ? (
                    <span className="mut sm"> · {act.d}</span>
                  ) : null}
                </p>
                <div className="row sp" style={{ marginTop: 10 }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      setModal({
                        type: "albumLightbox",
                        albumIndex: (k - 1 + n) % n,
                      })
                    }
                  >
                    ← Trước
                  </button>
                  <span className="sm mut">
                    {k + 1} / {n}
                  </span>
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      setModal({
                        type: "albumLightbox",
                        albumIndex: (k + 1) % n,
                      })
                    }
                  >
                    Sau →
                  </button>
                </div>
                <button
                  type="button"
                  className="btn"
                  style={{ width: "100%", marginTop: 10 }}
                  onClick={closeModal}
                >
                  Đóng
                </button>
              </div>
            );
          })()}
      </div>
    </div>
  );
}

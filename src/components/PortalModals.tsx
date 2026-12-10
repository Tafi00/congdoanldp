import { useEffect, useState, type FormEvent } from "react";
import { usePortal } from "../context/PortalContext";
import {
  ACTIVITIES,
  CDCS_LIST,
  COURSES,
  MARKET_CATS,
  PARTNER_SERVICES,
  UNION_SERVICES,
  vnd,
} from "../data/portalData";
import { AppleIcon, GoogleIcon, Icon } from "./Icon";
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
const DISABLED_SLOT_IDX = new Set([1, 4]);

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
    askAi(input);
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
          <button key={q} type="button" onClick={() => askAi(q)}>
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
        AI có thể nhầm. Việc quan trọng hãy hỏi cán bộ.
      </p>
    </div>
  );
}

function BookModalBody({ serviceId }: { serviceId: string }) {
  const { closeModal, setModal } = usePortal();
  const days = getUpcomingDays();
  const [selectedDay, setSelectedDay] = useState(days[0].label);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [note, setNote] = useState("");

  const isUnion = serviceId.startsWith("c");
  const idx = Number(serviceId.slice(1));
  const unionSvc = isUnion ? UNION_SERVICES[idx] : undefined;
  const partnerSvc = !isUnion ? PARTNER_SERVICES[idx] : undefined;
  const name = unionSvc?.n ?? partnerSvc?.n ?? "Dịch vụ";
  const subtitle = unionSvc
    ? unionSvc.x
    : partnerSvc
      ? `${partnerSvc.c} · ${partnerSvc.f}`
      : "";

  return (
    <>
      <h2>{name}</h2>
      <p className="mut sm">{subtitle}</p>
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
      <label>Chọn giờ (giờ gạch là đã kín)</label>
      <div className="slots">
        {TIME_SLOTS.map((h, i) => (
          <button
            key={h}
            type="button"
            disabled={DISABLED_SLOT_IDX.has(i)}
            className={selectedSlot === h ? "on" : undefined}
            onClick={() => setSelectedSlot(h)}
          >
            {h}
          </button>
        ))}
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
          Thanh toán trực tiếp tại nơi cung cấp dịch vụ. Ứng dụng không thu
          tiền.
        </span>
      </div>
      <div className="row sp" style={{ marginTop: 16 }}>
        <button type="button" className="btn" onClick={closeModal}>
          Hủy
        </button>
        <button
          type="button"
          className="btn b"
          disabled={!selectedSlot}
          onClick={() =>
            setModal({
              type: "bookDone",
              serviceName: name,
              day: selectedDay,
              slot: selectedSlot,
              code: `DV-${Math.floor(1000 + Math.random() * 9000)}`,
            })
          }
        >
          Xác nhận đặt lịch
        </button>
      </div>
    </>
  );
}

function NewReelModalBody() {
  const { closeModal, currentPage, goTo, setFtab, setReels, showToast, user } =
    usePortal();
  const [previewUrl, setPreviewUrl] = useState("");
  const [isVideo, setIsVideo] = useState(false);
  const [caption, setCaption] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      showToast("Chọn ảnh hoặc video trước");
      return;
    }
    setReels((prev) => [
      {
        a: user?.name ?? "Nguyễn Thị Lan",
        c: user?.cd ? `CĐCS ${user.cd}` : "CĐCS Bệnh viện Q.1",
        x: caption.trim() || "Hoạt động mới",
        src: previewUrl,
        isV: isVideo,
        l: 0,
        cm: [],
      },
      ...prev,
    ]);
    setFtab("reel");
    closeModal();
    if (currentPage !== "bang-tin") {
      goTo("bang-tin");
    }
    showToast("Đã đăng. Bài hiện với mọi người sau khi cán bộ duyệt.");
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Đăng video hoặc ảnh</h2>
      <p className="mut sm">Khung dọc 9:16 như TikTok. Video tối đa 60 giây.</p>
      <label htmlFor="rf">Chọn tệp</label>
      <input
        type="file"
        id="rf"
        accept="image/*,video/*"
        required
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setPreviewUrl(URL.createObjectURL(file));
          setIsVideo(file.type.startsWith("video"));
        }}
      />
      <div className="rprev">
        {previewUrl ? (
          isVideo ? (
            <video src={previewUrl} autoPlay muted loop playsInline />
          ) : (
            <img src={previewUrl} alt="" />
          )
        ) : (
          <>
            <Icon name="img" size={30} />
            <span className="sm">Xem trước khung 9:16</span>
          </>
        )}
      </div>
      <label htmlFor="rx">Mô tả</label>
      <input
        type="text"
        id="rx"
        placeholder="Ví dụ: Hội thao khoa Nội #DoanVienKhoe"
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
      />
      <label htmlFor="rg">Đăng vào nhóm</label>
      <select id="rg">
        <option>Tất cả đoàn viên phường</option>
        <option>CĐCS Bệnh viện Q.1</option>
        <option>Nữ công phường</option>
      </select>
      <div className="row sp" style={{ marginTop: 16 }}>
        <button type="button" className="btn" onClick={closeModal}>
          Hủy
        </button>
        <button className="btn b" type="submit">
          Đăng
        </button>
      </div>
    </form>
  );
}

function ReelCommentsModalBody({ reelIndex }: { reelIndex: number }) {
  const { closeModal, reels, setReels, user } = usePortal();
  const [comment, setComment] = useState("");
  const reel = reels[reelIndex];

  if (!reel) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = comment.trim();
    if (!text) return;
    setReels((prev) =>
      prev.map((item, idx) =>
        idx === reelIndex
          ? { ...item, cm: [...item.cm, [user?.name ?? "Nguyễn Thị Lan", text]] }
          : item,
      ),
    );
    setComment("");
  };

  return (
    <>
      <h2>Bình luận ({reel.cm.length})</h2>
      <p className="mut sm">
        {reel.a}: {reel.x}
      </p>
      {reel.cm.length > 0 ? (
        reel.cm.map((c, idx) => (
          <div className="cmt" key={idx}>
            <b>{c[0]}</b>
            <br />
            {c[1]}
          </div>
        ))
      ) : (
        <p className="mut">Chưa có bình luận. Hãy là người đầu tiên!</p>
      )}
      <form
        className="cbox"
        style={{ marginTop: 14 }}
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          placeholder="Viết bình luận…"
          aria-label="Bình luận"
          autoFocus
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <button className="btn sm b" type="submit">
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

export function PortalModals() {
  const {
    closeModal,
    jobs,
    modal,
    posts,
    setAppliedJobs,
    setItems,
    setModal,
    setMyCr,
    setPins,
    setUser,
    showToast,
    user,
  } = usePortal();

  const [authId, setAuthId] = useState("");
  const [otpVal, setOtpVal] = useState("");
  const [verName, setVerName] = useState("");
  const [verCd, setVerCd] = useState("");
  const [courseSch, setCourseSch] = useState("");
  const [itemTitle, setItemTitle] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemCat, setItemCat] = useState(MARKET_CATS[1]);
  const [notiTitle, setNotiTitle] = useState(
    "Lịch nghỉ Tết Dương lịch 2027 của Văn phòng",
  );
  const [notiBody, setNotiBody] = useState(
    "Văn phòng Công đoàn phường nghỉ ngày 01/01/2027, làm việc lại từ 04/01/2027.",
  );
  const [notiPin, setNotiPin] = useState(true);

  useEffect(() => {
    if (modal?.type === "auth" && modal.step === "verify") {
      setVerName(modal.prefillName ?? user?.name ?? "");
      setVerCd("");
    }
    if (modal?.type === "auth" && modal.step === "otp") {
      setOtpVal("");
    }
    if (modal?.type === "courseReg") {
      const c = COURSES.find((x) => x.k === modal.courseKey);
      setCourseSch(c?.sch[0] ?? "");
    }
    if (modal?.type === "newItem") {
      setItemTitle("");
      setItemPrice("");
      setItemCat(MARKET_CATS[1]);
    }
  }, [modal, user?.name]);

  if (!modal) {
    return (
      <div className="modal" id="modal">
        <div className="mbox" role="dialog" aria-modal="true" />
      </div>
    );
  }

  const isWide =
    modal.type === "postLightbox" || modal.type === "albumLightbox";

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

        {modal.type === "auth" && modal.step === "start" && (
          <>
            <h2>
              {modal.mode === "register"
                ? "Đăng ký tài khoản đoàn viên"
                : "Đăng nhập"}
            </h2>
            <p className="mut sm">
              {modal.mode === "register"
                ? "Tạo tài khoản rồi xác thực đoàn viên để đăng bài, đặt dịch vụ và nhận phúc lợi."
                : "Chào mừng trở lại Công đoàn phường Sài Gòn."}
            </p>
            <div className="sso">
              <button
                type="button"
                className="btn apple"
                onClick={() =>
                  setModal({
                    ...modal,
                    step: "sso",
                    provider: "Apple",
                  })
                }
              >
                <AppleIcon /> Tiếp tục với Apple
              </button>
              <button
                type="button"
                className="btn goog"
                onClick={() =>
                  setModal({
                    ...modal,
                    step: "sso",
                    provider: "Google",
                  })
                }
              >
                <GoogleIcon /> Tiếp tục với Google
              </button>
            </div>
            <div className="or">
              <span>hoặc</span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setModal({
                  ...modal,
                  step: "otp",
                  identifier: authId.trim(),
                });
              }}
            >
              <label htmlFor="au1">Số điện thoại hoặc email</label>
              <input
                type="text"
                id="au1"
                required
                placeholder="Ví dụ: 0901 234 567"
                autoComplete="username"
                value={authId}
                onChange={(e) => setAuthId(e.target.value)}
              />
              <button
                className="btn r"
                style={{ width: "100%", marginTop: 12 }}
                type="submit"
              >
                Nhận mã xác nhận
              </button>
            </form>
            <p className="sm" style={{ textAlign: "center", marginTop: 14 }}>
              {modal.mode === "register" ? (
                <>
                  Đã có tài khoản?{" "}
                  <a
                    href="#login"
                    style={{ color: "var(--redT)", fontWeight: 600 }}
                    onClick={(e) => {
                      e.preventDefault();
                      setModal({ type: "auth", mode: "login", step: "start" });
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
                      setModal({
                        type: "auth",
                        mode: "register",
                        step: "start",
                      });
                    }}
                  >
                    Đăng ký
                  </a>
                </>
              )}
            </p>
          </>
        )}

        {modal.type === "auth" && modal.step === "sso" && (
          <>
            <h2>Tiếp tục với {modal.provider}</h2>
            <p className="mut sm">
              Bản demo mô phỏng cửa sổ chọn tài khoản của {modal.provider}.
            </p>
            <button
              type="button"
              className="acct"
              onClick={() => {
                if (modal.mode === "login") {
                  setUser({
                    name: "Nguyễn Thị Lan",
                    cd: "Bệnh viện Q.1",
                    verified: true,
                  });
                  closeModal();
                  showToast(`Đã đăng nhập bằng ${modal.provider}`);
                } else {
                  setModal({
                    type: "auth",
                    mode: "register",
                    step: "verify",
                    prefillName: "Nguyễn Thị Lan",
                  });
                }
              }}
            >
              <span className="av" style={{ background: "#0b3d91" }}>
                L
              </span>
              <span>
                <b>Nguyễn Thị Lan</b>
                <br />
                <span className="sm mut">
                  lan.nguyen@
                  {modal.provider === "Apple" ? "icloud.com" : "gmail.com"}
                </span>
              </span>
            </button>
            <button
              type="button"
              className="btn"
              style={{ width: "100%", marginTop: 10 }}
              onClick={() =>
                setModal({ type: "auth", mode: modal.mode, step: "start" })
              }
            >
              Quay lại
            </button>
          </>
        )}

        {modal.type === "auth" && modal.step === "otp" && (
          <>
            <h2>Nhập mã xác nhận</h2>
            <p className="mut sm">
              Mã 6 số đã gửi tới <b>{modal.identifier}</b>. Bản demo: nhập 6 số
              bất kỳ.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (modal.mode === "login") {
                  setUser({
                    name: "Nguyễn Thị Lan",
                    cd: "Bệnh viện Q.1",
                    verified: true,
                  });
                  closeModal();
                  showToast("Đăng nhập thành công");
                } else {
                  setModal({
                    type: "auth",
                    mode: "register",
                    step: "verify",
                    prefillName: "",
                  });
                }
              }}
            >
              <input
                type="text"
                id="otp"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="______"
                value={otpVal}
                onChange={(e) => setOtpVal(e.target.value)}
                style={{
                  fontSize: 24,
                  letterSpacing: "0.4em",
                  textAlign: "center",
                }}
              />
              <button
                className="btn r"
                style={{ width: "100%", marginTop: 12 }}
                type="submit"
              >
                Xác nhận
              </button>
            </form>
          </>
        )}

        {modal.type === "auth" && modal.step === "verify" && (
          <>
            <h2>Xác thực đoàn viên</h2>
            <p className="mut sm">
              Chỉ đoàn viên đã xác thực mới đăng bài, đăng tin Chợ và gửi đề
              nghị phúc lợi. Cán bộ CĐCS sẽ đối chiếu thông tin.
            </p>
            <div className="steps">
              <span className="on">1. Tài khoản</span>
              <span className="on">2. Đoàn viên</span>
              <span>3. Hoàn tất</span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setUser({
                  name: verName.trim() || "Đoàn viên",
                  cd: verCd || "Bệnh viện Q.1",
                  verified: true,
                });
                setModal({ type: "auth", mode: "register", step: "done" });
              }}
            >
              <label htmlFor="v1">Họ và tên</label>
              <input
                type="text"
                id="v1"
                required
                value={verName}
                onChange={(e) => setVerName(e.target.value)}
              />
              <label htmlFor="v2">Công đoàn cơ sở</label>
              <select
                id="v2"
                required
                value={verCd}
                onChange={(e) => setVerCd(e.target.value)}
              >
                <option value="">Chọn CĐCS của bạn</option>
                {CDCS_LIST.map((c) => (
                  <option key={c[0]} value={c[0]}>
                    {c[0]}
                  </option>
                ))}
                <option value="Chưa có CĐCS (đoàn viên tự do)">
                  Chưa có CĐCS (đoàn viên tự do)
                </option>
              </select>
              <label htmlFor="v3">Số thẻ đoàn viên</label>
              <input
                type="text"
                id="v3"
                placeholder="Có thể bỏ trống nếu chưa có thẻ"
              />
              <label htmlFor="v4">
                Ảnh thẻ đoàn viên hoặc CCCD (không bắt buộc)
              </label>
              <input type="file" id="v4" accept="image/*" />
              <label className="ck">
                <input type="checkbox" required /> Tôi đồng ý với quy định sử
                dụng và chính sách bảo vệ dữ liệu cá nhân
              </label>
              <button className="btn r" style={{ width: "100%" }} type="submit">
                Gửi xác thực
              </button>
            </form>
          </>
        )}

        {modal.type === "auth" && modal.step === "done" && user && (
          <div style={{ textAlign: "center" }}>
            <div className="ok">
              <Icon name="check" size={48} />
            </div>
            <h2>Xác thực thành công</h2>
            <p>
              Chào <b>{user.name}</b>, bạn đã là đoàn viên đã xác thực của{" "}
              <b>{user.cd}</b>.
            </p>
            <p className="mut sm">
              Bản demo duyệt ngay. Thực tế cán bộ CĐCS duyệt trong 1–2 ngày làm
              việc.
            </p>
            <button type="button" className="btn r" onClick={closeModal}>
              Bắt đầu
            </button>
          </div>
        )}

        {modal.type === "umenu" && user && (
          <>
            <h2>{user.name}</h2>
            <p className="mut">
              {user.verified
                ? `Đoàn viên đã xác thực · ${user.cd}`
                : "Chưa xác thực đoàn viên"}
            </p>
            {!user.verified && (
              <button
                type="button"
                className="btn r"
                style={{ width: "100%", marginBottom: 8 }}
                onClick={() =>
                  setModal({ type: "auth", mode: "register", step: "verify" })
                }
              >
                Xác thực đoàn viên
              </button>
            )}
            <button
              type="button"
              className="btn"
              style={{ width: "100%" }}
              onClick={() => {
                setUser(null);
                closeModal();
                showToast("Đã đăng xuất");
              }}
            >
              Đăng xuất
            </button>
          </>
        )}

        {modal.type === "book" && (
          <BookModalBody serviceId={modal.serviceId} />
        )}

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
              Thanh toán tại chỗ. Bạn sẽ nhận nhắc lịch qua app trước 2 giờ.
            </p>
            <button type="button" className="btn b" onClick={closeModal}>
              Xong
            </button>
          </div>
        )}

        {modal.type === "courseReg" &&
          (() => {
            const c = COURSES.find((x) => x.k === modal.courseKey);
            if (!c) return null;
            const discounted = (c.fee * (100 - c.off)) / 100;
            return (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const code = `KH-${Math.floor(1000 + Math.random() * 9000)}`;
                  setMyCr((prev) => [
                    ...prev,
                    { k: c.k, sch: courseSch || c.sch[0], code },
                  ]);
                  closeModal();
                  showToast(`Đã đăng ký khóa học, mã ${code}`);
                }}
              >
                <h2>Đăng ký khóa học</h2>
                <p>
                  <b>{c.n}</b>
                  <br />
                  <span className="mut sm">
                    Khai giảng {c.st} · {c.dur}
                  </span>
                </p>
                <label>Chọn lớp</label>
                {c.sch.map((x) => (
                  <label className="ck" key={x}>
                    <input
                      type="radio"
                      name="crs"
                      value={x}
                      checked={(courseSch || c.sch[0]) === x}
                      onChange={() => setCourseSch(x)}
                    />{" "}
                    {x}
                  </label>
                ))}
                <label htmlFor="cr1">Họ và tên</label>
                <input
                  type="text"
                  id="cr1"
                  required
                  defaultValue={user?.name ?? ""}
                />
                <label htmlFor="cr2">Điện thoại</label>
                <input type="tel" id="cr2" required />
                <label htmlFor="cr3">Ghi chú</label>
                <input
                  type="text"
                  id="cr3"
                  placeholder="Ví dụ: cần xuất hóa đơn cho cơ quan"
                />
                <div
                  className="banner r"
                  style={{ margin: "14px 0 0", padding: "10px 14px" }}
                >
                  <Icon name="info" size={18} />
                  <span className="sm">
                    Học phí {c.fee && discounted ? vnd(discounted) : "miễn phí"}
                    , đóng trực tiếp tại cơ sở đào tạo vào buổi học đầu tiên.
                  </span>
                </div>
                <div className="row sp" style={{ marginTop: 14 }}>
                  <button type="button" className="btn" onClick={closeModal}>
                    Hủy
                  </button>
                  <button className="btn r" type="submit">
                    Gửi đăng ký
                  </button>
                </div>
              </form>
            );
          })()}

        {modal.type === "jobApply" &&
          (() => {
            const j = jobs.find((x) => x.k === modal.jobKey);
            if (!j) return null;
            return (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setAppliedJobs((prev) => ({ ...prev, [j.k]: true }));
                  closeModal();
                  showToast("Đã gửi hồ sơ, đơn vị tuyển dụng sẽ liên hệ");
                }}
              >
                <h2>Ứng tuyển</h2>
                <p>
                  <b>{j.t}</b>
                  <br />
                  <span className="mut sm">
                    {j.co} · {j.sal}
                  </span>
                </p>
                <label htmlFor="ap1">Họ và tên</label>
                <input
                  type="text"
                  id="ap1"
                  required
                  defaultValue={user?.name ?? ""}
                />
                <label htmlFor="ap2">Điện thoại</label>
                <input type="tel" id="ap2" required />
                <label htmlFor="ap3">CV (ảnh hoặc PDF)</label>
                <input type="file" id="ap3" />
                <label htmlFor="ap4">Giới thiệu ngắn</label>
                <textarea
                  id="ap4"
                  placeholder="Kinh nghiệm, thời gian có thể đi làm…"
                />
                <div className="row sp" style={{ marginTop: 14 }}>
                  <button type="button" className="btn" onClick={closeModal}>
                    Hủy
                  </button>
                  <button className="btn r" type="submit">
                    Gửi hồ sơ
                  </button>
                </div>
              </form>
            );
          })()}

        {modal.type === "postJob" && (
          <>
            <h2>Đăng tin tuyển dụng</h2>
            <p className="mut sm">
              Doanh nghiệp, CĐCS hoặc đoàn viên đăng miễn phí. Tin được cán bộ
              duyệt trước khi hiển thị.
            </p>
            <label htmlFor="pj1">Vị trí</label>
            <input type="text" id="pj1" />
            <label htmlFor="pj2">Đơn vị tuyển</label>
            <input type="text" id="pj2" />
            <label htmlFor="pj3">Mức lương</label>
            <input type="text" id="pj3" />
            <div className="row sp" style={{ marginTop: 14 }}>
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button
                type="button"
                className="btn r"
                onClick={() => {
                  closeModal();
                  showToast("Đã gửi đăng ký, cán bộ sẽ liên hệ trong 3 ngày");
                }}
              >
                Gửi duyệt
              </button>
            </div>
          </>
        )}

        {modal.type === "sponsor" && (
          <>
            <h2>Trở thành nhà tài trợ</h2>
            <p className="mut">
              Doanh nghiệp, cửa hàng muốn đồng hành chăm lo cho đoàn viên để lại
              thông tin, Văn phòng Công đoàn phường sẽ liên hệ.
            </p>
            <label htmlFor="sp1">Tên đơn vị</label>
            <input type="text" id="sp1" />
            <label htmlFor="sp2">Người liên hệ và số điện thoại</label>
            <input type="text" id="sp2" />
            <label htmlFor="sp3">Hình thức</label>
            <select id="sp3">
              <option>Tài trợ chương trình (Tết, Mái ấm…)</option>
              <option>Ưu đãi giảm giá cho đoàn viên</option>
              <option>Hiện vật, quà tặng</option>
            </select>
            <div className="row sp" style={{ marginTop: 16 }}>
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button
                type="button"
                className="btn r"
                onClick={() => {
                  closeModal();
                  showToast("Đã gửi đăng ký, cán bộ sẽ liên hệ trong 3 ngày");
                }}
              >
                Gửi đăng ký
              </button>
            </div>
          </>
        )}

        {modal.type === "nominate" && (
          <>
            <h2>Giới thiệu đoàn viên nêu gương</h2>
            <label htmlFor="nm1">Họ tên đoàn viên</label>
            <input type="text" id="nm1" />
            <label htmlFor="nm2">Đơn vị</label>
            <input type="text" id="nm2" />
            <label htmlFor="nm3">Việc làm, thành tích</label>
            <textarea id="nm3" />
            <div className="row sp" style={{ marginTop: 14 }}>
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button
                type="button"
                className="btn r"
                onClick={() => {
                  closeModal();
                  showToast("Đã gửi đăng ký, cán bộ sẽ liên hệ trong 3 ngày");
                }}
              >
                Gửi giới thiệu
              </button>
            </div>
          </>
        )}

        {modal.type === "newReel" && <NewReelModalBody />}

        {modal.type === "reelComments" && (
          <ReelCommentsModalBody reelIndex={modal.reelIndex} />
        )}

        {modal.type === "newItem" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setItems((prev) => [
                {
                  t: itemTitle,
                  p: itemPrice,
                  c: itemCat,
                  s: user?.name ?? "Nguyễn Thị Lan",
                  u: user?.cd ?? "Bệnh viện Q.1",
                  h: 100,
                },
                ...prev,
              ]);
              closeModal();
              showToast("Đã đăng tin. Tin sẽ hiện công khai sau khi được duyệt.");
            }}
          >
            <h2>Đăng tin bán</h2>
            <label htmlFor="it1">Tên món hàng</label>
            <input
              type="text"
              id="it1"
              required
              placeholder="Ví dụ: Bánh bông lan trứng muối"
              value={itemTitle}
              onChange={(e) => setItemTitle(e.target.value)}
            />
            <label htmlFor="it2">Giá</label>
            <input
              type="text"
              id="it2"
              required
              placeholder="Ví dụ: 80.000đ"
              value={itemPrice}
              onChange={(e) => setItemPrice(e.target.value)}
            />
            <label htmlFor="it3">Danh mục</label>
            <select
              id="it3"
              value={itemCat}
              onChange={(e) => setItemCat(e.target.value)}
            >
              {MARKET_CATS.slice(1).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <label htmlFor="it4">Ảnh</label>
            <input type="file" id="it4" accept="image/*" />
            <p className="mut sm">
              Đăng tin miễn phí. Tin được cán bộ duyệt trước khi hiện công khai.
            </p>
            <div className="row sp">
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button className="btn b" type="submit">
                Đăng tin
              </button>
            </div>
          </form>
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
              <button
                type="button"
                className="btn b"
                onClick={() => {
                  closeModal();
                  showToast("Đã mở cuộc trò chuyện với người bán");
                }}
              >
                <Icon name="chat" size={18} /> Nhắn tin trong app
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  closeModal();
                  showToast("Đã mở liên kết Zalo (bản demo)");
                }}
              >
                Mở Zalo
              </button>
            </div>
            <p className="sm" style={{ marginTop: 14 }}>
              Điện thoại: <b>0909 000 111</b> (số mẫu)
            </p>
            <p className="mut sm">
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
          <>
            <h2>Đăng ký cung cấp dịch vụ</h2>
            <p className="mut">
              Đoàn viên có cửa hàng, nghề tự do hoặc doanh nghiệp muốn làm đối
              tác ưu đãi có thể đăng ký. Cán bộ sẽ liên hệ xác minh.
            </p>
            <label htmlFor="r1">Tên dịch vụ</label>
            <input type="text" id="r1" />
            <label htmlFor="r2">Số điện thoại</label>
            <input type="tel" id="r2" />
            <div className="row sp" style={{ marginTop: 16 }}>
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button
                type="button"
                className="btn b"
                onClick={() => {
                  closeModal();
                  showToast("Đã gửi đăng ký, cán bộ sẽ liên hệ trong 3 ngày");
                }}
              >
                Gửi đăng ký
              </button>
            </div>
          </>
        )}

        {modal.type === "sendNotify" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const title = notiTitle.trim();
              if (notiPin && title) {
                setPins((prev) => [
                  {
                    t: title,
                    d: new Date().toLocaleDateString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    }),
                    by: "Văn phòng",
                  },
                  ...prev,
                ]);
              }
              closeModal();
              showToast(
                `Đã gửi thông báo${notiPin ? " và ghim lên Bảng tin" : ""}`,
              );
            }}
          >
            <h2>Gửi thông báo</h2>
            <label htmlFor="n1">Tiêu đề</label>
            <input
              type="text"
              id="n1"
              required
              value={notiTitle}
              onChange={(e) => setNotiTitle(e.target.value)}
            />
            <label htmlFor="n2">Nội dung</label>
            <textarea
              id="n2"
              value={notiBody}
              onChange={(e) => setNotiBody(e.target.value)}
            />
            <label htmlFor="n3">Gửi đến</label>
            <select id="n3">
              <option>Tất cả đoàn viên (3.240)</option>
              <option>Chủ tịch các CĐCS (48)</option>
              <option>CĐCS Khu 1</option>
            </select>
            <label className="ck">
              <input type="checkbox" defaultChecked /> Thông báo đẩy trên app
            </label>
            <label className="ck">
              <input
                type="checkbox"
                checked={notiPin}
                onChange={(e) => setNotiPin(e.target.checked)}
              />{" "}
              Ghim lên Bảng tin Cộng đồng và Trang chủ
            </label>
            <label className="ck">
              <input type="checkbox" /> Gửi qua Zalo OA
            </label>
            <div className="row sp" style={{ marginTop: 12 }}>
              <button type="button" className="btn" onClick={closeModal}>
                Hủy
              </button>
              <button className="btn r" type="submit">
                Gửi thông báo
              </button>
            </div>
          </form>
        )}

        {modal.type === "postLightbox" &&
          (() => {
            const imgs = posts[modal.postIndex]?.imgs ?? [];
            const n = imgs.length;
            if (!n) return null;
            const k = ((modal.photoIndex % n) + n) % n;
            return (
              <div className="lb">
                <img src={imgs[k]} alt="" />
                <div className="row sp" style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    className="btn"
                    disabled={n < 2}
                    onClick={() =>
                      setModal({
                        type: "postLightbox",
                        postIndex: modal.postIndex,
                        photoIndex: (k - 1 + n) % n,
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
                    disabled={n < 2}
                    onClick={() =>
                      setModal({
                        type: "postLightbox",
                        postIndex: modal.postIndex,
                        photoIndex: (k + 1) % n,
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

        {modal.type === "albumLightbox" &&
          (() => {
            const n = ACTIVITIES.length;
            const k = ((modal.albumIndex % n) + n) % n;
            const act = ACTIVITIES[k];
            return (
              <div className="lb">
                <img src={`/img/${act.im}.webp`} alt="" />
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

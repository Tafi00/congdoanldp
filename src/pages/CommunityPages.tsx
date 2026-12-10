import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../components/Icon";
import { FbPhotoGrid } from "../components/SharedCards";
import { usePortal } from "../context/PortalContext";
import { RANKING } from "../data/portalData";

const MY_GROUPS = [
  "Tất cả hoạt động",
  "CĐCS Bệnh viện Q.1",
  "Nữ công phường",
  "CLB Chạy bộ đoàn viên",
  "Phụ huynh có con lớp 6–9",
];

const ALBUM_2026 = [
  "cd-trungthu",
  "cd-camhoa1",
  "cd-tongket",
  "cd-hopmat2010",
  "cd-ketnap",
  "cd-duongsach",
];

export function BangTinView() {
  const {
    ftab,
    goTo,
    liked,
    modal,
    needAuth,
    pins,
    posts,
    reels,
    setFtab,
    setModal,
    setPosts,
    showToast,
    toggleLike,
    user,
  } = usePortal();

  const [activeGroup, setActiveGroup] = useState(0);
  const [playingReel, setPlayingReel] = useState<Record<number, boolean>>({});
  const [openComments, setOpenComments] = useState<Record<number, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  const [postText, setPostText] = useState("");
  const [postImgs, setPostImgs] = useState<string[]>([]);
  const reelsRef = useRef<HTMLDivElement | null>(null);

  const scrollReels = (dir: -1 | 1) => {
    const el = reelsRef.current;
    if (!el || !el.firstElementChild) return;
    const h = (el.firstElementChild as HTMLElement).offsetHeight;
    el.scrollBy({ top: (h + 16) * dir, behavior: "smooth" });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (ftab !== "reel" || modal) return;
      const tag = document.activeElement?.tagName ?? "";
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        scrollReels(e.key === "ArrowDown" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [ftab, modal]);

  const handleNewPost = (e: FormEvent) => {
    e.preventDefault();
    if (needAuth()) return;
    const txt = postText.trim();
    if (!txt && postImgs.length === 0) return;
    setPosts((prev) => [
      {
        a: user?.name ?? "Nguyễn Thị Lan",
        c: user?.cd ? `CĐCS ${user.cd}` : "CĐCS Bệnh viện Q.1",
        t: "Vừa xong",
        x: txt,
        h: 220,
        imgs: postImgs,
        l: 0,
        cm: [],
      },
      ...prev,
    ]);
    setPostText("");
    setPostImgs([]);
    showToast(
      "Đã đăng. Bài hiện với bạn, chờ cán bộ duyệt để hiện với mọi người.",
    );
  };

  const handleAddComment = (e: FormEvent, postIdx: number) => {
    e.preventDefault();
    const txt = (commentInputs[postIdx] ?? "").trim();
    if (!txt) return;
    setPosts((prev) =>
      prev.map((p, idx) =>
        idx === postIdx
          ? { ...p, cm: [...p.cm, [user?.name ?? "Nguyễn Thị Lan", txt]] }
          : p,
      ),
    );
    setCommentInputs((prev) => ({ ...prev, [postIdx]: "" }));
  };

  return (
    <section className="sec">
      <div className="wrap feed">
        <aside className="side lside">
          <div className="card pad">
            <h3 style={{ marginBottom: 8 }}>Nhóm của tôi</h3>
            {MY_GROUPS.map((g, i) => (
              <button
                type="button"
                key={g}
                className={`grp ${i === activeGroup ? "on" : ""}`}
                onClick={() => setActiveGroup(i)}
              >
                <span
                  className="av"
                  style={{
                    width: 30,
                    height: 30,
                    fontSize: 12,
                    background: `hsl(${210 + i * 30} 55% 42%)`,
                  }}
                >
                  {g[0]}
                </span>
                {g}
              </button>
            ))}
          </div>
        </aside>

        <div>
          <div className="ftabs">
            <button
              type="button"
              className={ftab === "reel" ? "on" : undefined}
              onClick={() => setFtab("reel")}
            >
              <Icon name="img" size={18} /> Video &amp; ảnh
            </button>
            <button
              type="button"
              className={ftab === "post" ? "on" : undefined}
              onClick={() => setFtab("post")}
            >
              <Icon name="doc" size={18} /> Bài viết
            </button>
            <button
              type="button"
              className="btn b sm"
              style={{ marginLeft: "auto" }}
              onClick={() => {
                if (needAuth()) return;
                setModal({ type: "newReel" });
              }}
            >
              <Icon name="plus" size={16} /> Đăng video/ảnh
            </button>
          </div>

          {pins[0] && (
            <Link
              className="pinbar"
              to="/tin-tuc"
              onClick={(e) => {
                e.preventDefault();
                goTo("tin-tuc");
              }}
            >
              <Icon name="pin" size={18} />
              <span>
                <b>Thông báo chính thức:</b> {pins[0].t}
              </span>
            </Link>
          )}

          {ftab === "reel" ? (
            <div className="reelwrap">
              <div className="rtop">
                <Link
                  to="/"
                  aria-label="Về trang chủ"
                  onClick={(e) => {
                    e.preventDefault();
                    goTo("trang-chu");
                  }}
                >
                  ←
                </Link>
                <button
                  type="button"
                  className="on"
                  onClick={() => setFtab("reel")}
                >
                  Video &amp; ảnh
                </button>
                <button type="button" onClick={() => setFtab("post")}>
                  Bài viết
                </button>
                <button
                  type="button"
                  aria-label="Đăng video"
                  onClick={() => {
                    if (needAuth()) return;
                    setModal({ type: "newReel" });
                  }}
                >
                  ＋
                </button>
              </div>

              <div
                className="reels"
                id="reels"
                ref={reelsRef}
                tabIndex={0}
                aria-label="Video và ảnh của đoàn viên, cuộn dọc"
              >
                {reels.map((r, i) => {
                  const isLiked = Boolean(liked[`r${i}`]);
                  const isPlaying = Boolean(playingReel[i]);
                  return (
                    <article
                      className={`reel ${isPlaying ? "playing" : ""}`}
                      id={`reel${i}`}
                      key={`${r.a}-${i}`}
                    >
                      {r.src ? (
                        r.isV ? (
                          <video src={r.src} autoPlay muted loop playsInline />
                        ) : (
                          <img src={r.src} alt="" />
                        )
                      ) : (
                        <img src={`/img/${r.im}.webp`} alt="" />
                      )}

                      {r.v && !r.src && (
                        <>
                          <span className="vtag">Video · {r.v}</span>
                          <button
                            type="button"
                            className="play"
                            aria-label="Phát video"
                            onClick={() =>
                              setPlayingReel((prev) => ({
                                ...prev,
                                [i]: !prev[i],
                              }))
                            }
                          >
                            <svg
                              width={34}
                              height={34}
                              viewBox="0 0 24 24"
                              fill="#fff"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </button>
                          <span className="prog">
                            <i />
                          </span>
                        </>
                      )}

                      <div className="rinfo">
                        <div className="row" style={{ flexWrap: "nowrap" }}>
                          <span
                            className="av"
                            style={{
                              background: `hsl(${(i * 57) % 360} 55% 42%)`,
                            }}
                          >
                            {r.a.split(" ").slice(-1)[0]?.[0]}
                          </span>
                          <div>
                            <b>{r.a}</b>
                            <div className="sm" style={{ opacity: 0.85 }}>
                              {r.c}
                            </div>
                          </div>
                        </div>
                        <p>
                          {r.x} {r.tg ? <b>{r.tg}</b> : null}
                        </p>
                      </div>

                      <div className="rail">
                        <button
                          type="button"
                          className={isLiked ? "liked" : undefined}
                          aria-label="Thích"
                          onClick={() => toggleLike(`r${i}`)}
                        >
                          <Icon name="heart" size={26} />
                          <span>{r.l + (isLiked ? 1 : 0)}</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Bình luận"
                          onClick={() =>
                            setModal({ type: "reelComments", reelIndex: i })
                          }
                        >
                          <Icon name="chat" size={26} />
                          <span>{r.cm.length}</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Chia sẻ"
                          onClick={() =>
                            showToast("Đã sao chép liên kết bài viết (bản demo)")
                          }
                        >
                          <Icon name="share" size={26} />
                          <span>Chia sẻ</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="rnav">
                <button
                  type="button"
                  className="btn"
                  aria-label="Bài trước"
                  onClick={() => scrollReels(-1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn"
                  aria-label="Bài sau"
                  onClick={() => scrollReels(1)}
                >
                  ↓
                </button>
              </div>
            </div>
          ) : (
            <>
              <form
                className="card pad"
                style={{ marginBottom: 16 }}
                onSubmit={handleNewPost}
              >
                <div
                  className="row"
                  style={{ flexWrap: "nowrap", alignItems: "flex-start" }}
                >
                  <span className="av" style={{ background: "#0b3d91" }}>
                    {user
                      ? user.name
                          .split(" ")
                          .slice(-2)
                          .map((w) => w[0])
                          .join("")
                      : "NL"}
                  </span>
                  <textarea
                    placeholder="Chia sẻ hoạt động công đoàn của bạn…"
                    aria-label="Nội dung bài viết"
                    style={{ minHeight: 64 }}
                    value={postText}
                    onChange={(e) => setPostText(e.target.value)}
                  />
                </div>
                {postImgs.length > 0 && (
                  <div className="pv">
                    <FbPhotoGrid imgs={postImgs} preview />
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => setPostImgs([])}
                    >
                      Bỏ ảnh ({postImgs.length})
                    </button>
                  </div>
                )}
                <div className="row sp" style={{ marginTop: 10 }}>
                  <label
                    className="btn sm"
                    htmlFor="pimg"
                    style={{ margin: 0 }}
                  >
                    <Icon name="img" size={16} /> Ảnh
                  </label>
                  <input
                    type="file"
                    id="pimg"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []).filter(
                        (f) => f.type.startsWith("image"),
                      );
                      if (files.length > 0) {
                        setPostImgs((prev) => [
                          ...prev,
                          ...files.map((f) => URL.createObjectURL(f)),
                        ]);
                      }
                      e.target.value = "";
                    }}
                  />
                  <span className="mut sm" style={{ flex: 1 }}>
                    Chọn nhiều ảnh, tự xếp lưới. Bài được duyệt sau khi đăng.
                  </span>
                  <button className="btn b sm" type="submit">
                    Đăng
                  </button>
                </div>
              </form>

              <div>
                {posts.map((p, i) => {
                  const isLiked = Boolean(liked[`p${i}`]);
                  const isOpen = Boolean(openComments[i]);
                  return (
                    <article className="card post" key={`${p.a}-${i}`}>
                      <div className="ph2">
                        <span
                          className="av"
                          style={{ background: `hsl(${p.h} 55% 42%)` }}
                        >
                          {p.a.split(" ").slice(-1)[0]?.[0]}
                        </span>
                        <div>
                          <b>{p.a}</b>
                          <span className="mut sm">
                            {p.c} · {p.t}
                          </span>
                        </div>
                      </div>
                      <div className="txt">{p.x}</div>
                      {p.imgs && p.imgs.length > 0 && (
                        <FbPhotoGrid imgs={p.imgs} postIndex={i} />
                      )}
                      <div className="acts">
                        <button
                          type="button"
                          className={isLiked ? "liked" : undefined}
                          onClick={() => toggleLike(`p${i}`)}
                        >
                          <Icon name="heart" size={18} />{" "}
                          {p.l + (isLiked ? 1 : 0)}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenComments((prev) => ({
                              ...prev,
                              [i]: !prev[i],
                            }))
                          }
                        >
                          <Icon name="chat" size={18} /> {p.cm.length}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            showToast("Đã sao chép liên kết bài viết (bản demo)")
                          }
                        >
                          <Icon name="share" size={18} /> Chia sẻ
                        </button>
                      </div>
                      <div className="cmts">
                        {p.cm.map((c, cIdx) => (
                          <div className="cmt" key={cIdx}>
                            <b>{c[0]}</b>
                            <br />
                            {c[1]}
                          </div>
                        ))}
                        {isOpen && (
                          <form
                            className="cbox"
                            onSubmit={(e) => handleAddComment(e, i)}
                          >
                            <input
                              type="text"
                              placeholder="Viết bình luận…"
                              aria-label="Bình luận"
                              autoFocus
                              value={commentInputs[i] ?? ""}
                              onChange={(e) =>
                                setCommentInputs((prev) => ({
                                  ...prev,
                                  [i]: e.target.value,
                                }))
                              }
                            />
                            <button className="btn sm b" type="submit">
                              Gửi
                            </button>
                          </form>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <aside className="side">
          <div className="card pad">
            <div className="row sp">
              <h3>Thi đua tháng 12</h3>
              <span className="tag b">Điểm</span>
            </div>
            {RANKING.map((r, i) => (
              <div className="rank" key={r[0]}>
                <i>{i + 1}</i>
                <span>{r[0]}</span>
                <b className="n">{r[1].toLocaleString("vi-VN")}</b>
                <span
                  className="bar"
                  style={{ width: `${(r[1] / RANKING[0][1]) * 100}%` }}
                />
              </div>
            ))}
            <p className="mut sm">
              Điểm từ bài đăng, sự kiện tham gia và phong trào.
            </p>
          </div>

          <div className="card pad">
            <h3 style={{ marginBottom: 10 }}>Album: Hoạt động 2026</h3>
            <div className="alb">
              {ALBUM_2026.map((k) => (
                <div key={k}>
                  <img src={`/img/${k}.webp`} alt="" loading="lazy" />
                </div>
              ))}
            </div>
          </div>

          <Link
            className="card pad row"
            to="/cho"
            style={{ background: "var(--blue)", color: "#fff", border: 0 }}
            onClick={(e) => {
              e.preventDefault();
              goTo("cho");
            }}
          >
            <Icon name="shop" size={26} />
            <div>
              <b>Chợ Công đoàn</b>
              <div className="sm" style={{ opacity: 0.85 }}>
                Mua bán miễn phí giữa đoàn viên
              </div>
            </div>
          </Link>
        </aside>
      </div>
    </section>
  );
}

export function ThongBaoView() {
  const { markAllNotisRead, notis } = usePortal();

  return (
    <section className="sec">
      <div className="wrap" style={{ maxWidth: 760 }}>
        <div className="row sp">
          <h1>Thông báo</h1>
          <button
            type="button"
            className="btn sm"
            onClick={markAllNotisRead}
          >
            Đánh dấu đã đọc
          </button>
        </div>
        <div className="card" style={{ marginTop: 16 }}>
          {notis.map((n, idx) => (
            <div className={`noti ${n.u ? "un" : ""}`} key={idx}>
              <span className="ni">
                <Icon name={n.i} size={20} />
              </span>
              <div>
                <div>{n.t}</div>
                <span className="sm mut">{n.d}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

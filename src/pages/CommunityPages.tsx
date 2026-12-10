import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Avatar, Icon } from "../components/Icon";
import { FbPhotoGrid } from "../components/SharedCards";
import { usePortal } from "../context/PortalContext";
import { COMMUNITY_GROUPS } from "../data/portalData";
import {
  api,
  uploadMediaFile,
  type CommunityPostDto,
  type CommunityReelDto,
} from "../lib/api";

const QUICK_TAGS = [
  "#HoatDongCongDoan",
  "#ChamLoDoanVien",
  "#NuCong",
  "#TheThao",
  "#ChiaSe",
];

function PostComposer({
  selectedGroup,
  onCreated,
}: {
  selectedGroup: string;
  onCreated: (post: CommunityPostDto) => void;
}) {
  const { requireLogin, showToast, user } = usePortal();
  const [content, setContent] = useState("");
  const [groupName, setGroupName] = useState(selectedGroup);
  const [tags, setTags] = useState("");
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setGroupName(selectedGroup);
  }, [selectedGroup]);

  const uploadFiles = async (files: File[]) => {
    const imgs = files.filter((f) => f.type.startsWith("image/"));
    if (imgs.length === 0) return;
    setUploadingCount((c) => c + imgs.length);
    try {
      const uploaded = await Promise.all(imgs.map((f) => uploadMediaFile(f)));
      setMediaUrls((prev) => [...prev, ...uploaded.map((u) => u.url)]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể tải ảnh lên");
    } finally {
      setUploadingCount((c) => Math.max(0, c - imgs.length));
    }
  };

  const addQuickTag = (tag: string) => {
    setTags((prev) => {
      const parts = prev.split(/\s+/).filter(Boolean);
      if (parts.includes(tag)) return prev;
      return [...parts, tag].join(" ");
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (requireLogin("Đăng nhập để đăng bài viết lên Cộng đồng")) return;
    if (!content.trim() && mediaUrls.length === 0) {
      showToast("Vui lòng nhập nội dung hoặc thêm ít nhất 1 ảnh");
      return;
    }
    setSubmitting(true);
    try {
      const created = await api.createPost({
        content: content.trim(),
        groupName,
        tags: tags.trim(),
        mediaUrls,
      });
      onCreated(created);
      setContent("");
      setTags("");
      setMediaUrls([]);
      showToast(
        created.status === "approved"
          ? "Đã đăng bài viết lên Bảng tin!"
          : "Đã đăng bài. Bài hiện với bạn và chờ cán bộ duyệt.",
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể đăng bài viết");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card pad composer" onSubmit={handleSubmit}>
      <div className="composer-head">
        <Avatar
          name={user?.fullName ?? "Đoàn viên"}
          src={user?.avatarUrl}
          bg="#0b3d91"
          size={40}
        />
        <div style={{ flex: 1 }}>
          <b>{user ? user.fullName : "Chia sẻ cùng Cộng đồng đoàn viên"}</b>
          <div className="mut sm">
            {user ? user.unionUnit : "Đăng nhập để chia sẻ hoạt động, hình ảnh"}
          </div>
        </div>
        <select
          aria-label="Chọn nhóm đăng bài"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
        >
          {COMMUNITY_GROUPS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <textarea
        className="composer-ta"
        placeholder="Chia sẻ hoạt động công đoàn, sự kiện CĐCS, khoảnh khắc đáng nhớ của bạn…"
        aria-label="Nội dung bài viết"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <div className="composer-tags">
        {QUICK_TAGS.map((tg) => (
          <button
            key={tg}
            type="button"
            onClick={() => addQuickTag(tg)}
          >
            {tg}
          </button>
        ))}
      </div>

      {tags && (
        <input
          type="text"
          style={{ marginTop: 8, minHeight: 36, fontSize: 14 }}
          placeholder="Hashtag (ví dụ: #HoatDongCongDoan)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
      )}

      <div
        className={`composer-drop ${dragging ? "drag" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length > 0) {
            void uploadFiles(Array.from(e.dataTransfer.files));
          }
        }}
      >
        {uploadingCount > 0 ? (
          <span>Đang tải {uploadingCount} ảnh lên máy chủ…</span>
        ) : (
          <span>
            Kéo thả nhiều ảnh vào đây hoặc bấm nút <b>Thêm ảnh</b> bên dưới (tự
            xếp lưới kiểu Facebook)
          </span>
        )}
      </div>

      {mediaUrls.length > 0 && (
        <div className="pv">
          <FbPhotoGrid imgs={mediaUrls} preview />
          <div className="composer-thumbs">
            {mediaUrls.map((url, idx) => (
              <div className="composer-thumb" key={`${url}-${idx}`}>
                <img src={url} alt="" />
                <button
                  type="button"
                  className="composer-rm"
                  aria-label="Xóa ảnh"
                  onClick={() =>
                    setMediaUrls((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="composer-bar">
        <div className="row">
          <label className="btn sm" htmlFor="pimg" style={{ margin: 0 }}>
            <Icon name="img" size={16} /> Thêm ảnh ({mediaUrls.length})
          </label>
          <input
            type="file"
            id="pimg"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              if (files.length > 0) void uploadFiles(files);
              e.target.value = "";
            }}
          />
          {mediaUrls.length > 0 && (
            <button
              type="button"
              className="btn sm"
              onClick={() => setMediaUrls([])}
            >
              Xóa hết ảnh
            </button>
          )}
        </div>
        <div className="row">
          <span className="mut sm">{content.length}/4000</span>
          <button
            className="btn b sm"
            type="submit"
            disabled={submitting || uploadingCount > 0}
          >
            {submitting ? "Đang đăng…" : "Đăng bài"}
          </button>
        </div>
      </div>
    </form>
  );
}

export function BangTinView() {
  const {
    activities,
    ftab,
    goTo,
    modal,
    pins,
    requireLogin,
    setFtab,
    setModal,
    showToast,
    unionUnits,
    user,
  } = usePortal();

  const [selectedGroup, setSelectedGroup] = useState(COMMUNITY_GROUPS[0]);
  const [posts, setPosts] = useState<CommunityPostDto[]>([]);
  const [reels, setReels] = useState<CommunityReelDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingReel, setPlayingReel] = useState<Record<string, boolean>>({});
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const reelsRef = useRef<HTMLDivElement | null>(null);

  const loadPosts = useCallback(async (group: string) => {
    try {
      const res = await api.getPosts(group);
      setPosts(res.items);
    } catch {
      // ignore
    }
  }, []);

  const loadReels = useCallback(async () => {
    try {
      const res = await api.getReels();
      setReels(res.items);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    void Promise.all([loadPosts(selectedGroup), loadReels()]).finally(() =>
      setLoading(false),
    );
  }, [loadPosts, loadReels, selectedGroup, user?.id]);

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

  const handleTogglePostLike = async (postId: string) => {
    if (requireLogin("Đăng nhập để thích bài viết")) return;
    try {
      const res = await api.togglePostLike(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, liked: res.liked, likes: res.likes } : p,
        ),
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi thao tác");
    }
  };

  const handleAddPostComment = async (e: FormEvent, postId: string) => {
    e.preventDefault();
    if (requireLogin("Đăng nhập để bình luận")) return;
    const txt = (commentInputs[postId] ?? "").trim();
    if (!txt) return;
    try {
      const created = await api.addPostComment(postId, txt);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, comments: [...p.comments, created] } : p,
        ),
      );
      setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể gửi bình luận");
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await api.deletePost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      showToast("Đã xóa bài viết");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Không thể xóa bài");
    }
  };

  const handleToggleReelLike = async (reelId: string) => {
    if (requireLogin("Đăng nhập để thích video/ảnh")) return;
    try {
      const res = await api.toggleReelLike(reelId);
      setReels((prev) =>
        prev.map((r) =>
          r.id === reelId ? { ...r, liked: res.liked, likes: res.likes } : r,
        ),
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi thao tác");
    }
  };

  const topUnits = unionUnits.slice(0, 5);
  const maxPoints = topUnits[0]?.rankingPoints || 1;
  const isOfficer = user?.role === "admin" || user?.role === "officer";

  return (
    <section className="sec">
      <div className="wrap feed">
        <aside className="side lside">
          <div className="card pad">
            <h3 style={{ marginBottom: 8 }}>Nhóm của tôi</h3>
            {COMMUNITY_GROUPS.map((g, i) => (
              <button
                type="button"
                key={g}
                className={`grp ${g === selectedGroup ? "on" : ""}`}
                onClick={() => setSelectedGroup(g)}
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
                if (requireLogin("Đăng nhập để đăng video hoặc ảnh")) return;
                setModal({
                  type: "newReel",
                  onCreated: () => void loadReels(),
                });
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

          {loading ? (
            <div className="card loading-box">Đang tải bảng tin…</div>
          ) : ftab === "reel" ? (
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
                    if (requireLogin("Đăng nhập để đăng video hoặc ảnh")) return;
                    setModal({
                      type: "newReel",
                      onCreated: () => void loadReels(),
                    });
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
                  const isPlaying = Boolean(playingReel[r.id]);
                  return (
                    <article
                      className={`reel ${isPlaying ? "playing" : ""}`}
                      id={`reel${i}`}
                      key={r.id}
                    >
                      {r.isVideo ? (
                        <video
                          src={r.mediaUrl}
                          autoPlay
                          muted
                          loop
                          playsInline
                        />
                      ) : (
                        <img src={r.mediaUrl} alt="" />
                      )}

                      {r.durationLabel && !r.isVideo && (
                        <>
                          <span className="vtag">
                            Video · {r.durationLabel}
                          </span>
                          <button
                            type="button"
                            className="play"
                            aria-label="Phát video"
                            onClick={() =>
                              setPlayingReel((prev) => ({
                                ...prev,
                                [r.id]: !prev[r.id],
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
                          <Avatar
                            name={r.authorName}
                            src={r.authorAvatar}
                            bg={`hsl(${(i * 57) % 360} 55% 42%)`}
                            size={36}
                          />
                          <div>
                            <b>{r.authorName}</b>
                            <div className="sm" style={{ opacity: 0.85 }}>
                              {r.authorUnit}
                              {r.status === "pending" ? " · Chờ duyệt" : ""}
                            </div>
                          </div>
                        </div>
                        <p>
                          {r.caption} {r.hashtag ? <b>{r.hashtag}</b> : null}
                        </p>
                      </div>

                      <div className="rail">
                        <button
                          type="button"
                          className={r.liked ? "liked" : undefined}
                          aria-label="Thích"
                          onClick={() => void handleToggleReelLike(r.id)}
                        >
                          <Icon name="heart" size={26} />
                          <span>{r.likes}</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Bình luận"
                          onClick={() =>
                            setModal({
                              type: "reelComments",
                              reel: r,
                              onUpdated: (next) =>
                                setReels((prev) =>
                                  prev.map((item) =>
                                    item.id === next.id ? next : item,
                                  ),
                                ),
                            })
                          }
                        >
                          <Icon name="chat" size={26} />
                          <span>{r.comments.length}</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Chia sẻ"
                          onClick={() => {
                            void navigator.clipboard?.writeText(
                              window.location.href,
                            );
                            showToast("Đã sao chép liên kết bài viết");
                          }}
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
              <PostComposer
                selectedGroup={selectedGroup}
                onCreated={(post) => setPosts((prev) => [post, ...prev])}
              />

              <div>
                {posts.length === 0 ? (
                  <div className="card pad mut">
                    Chưa có bài viết nào trong nhóm &ldquo;{selectedGroup}
                    &rdquo;. Hãy là người đầu tiên chia sẻ!
                  </div>
                ) : (
                  posts.map((p) => {
                    const isOpen = Boolean(openComments[p.id]);
                    const canDelete =
                      Boolean(user) &&
                      (p.userId === user?.id || isOfficer);
                    return (
                      <article
                        className={`card post ${p.pinned ? "pinned" : ""}`}
                        key={p.id}
                      >
                        <div className="ph2">
                          <Avatar
                            name={p.authorName}
                            src={p.authorAvatar}
                            bg={`hsl(${p.hue} 55% 42%)`}
                            size={40}
                          />
                          <div>
                            <b>
                              {p.authorName}{" "}
                              {p.status === "pending" && (
                                <span
                                  className="tag w"
                                  style={{ marginLeft: 4 }}
                                >
                                  Chờ duyệt
                                </span>
                              )}
                            </b>
                            <span className="mut sm">
                              {p.authorUnit} · {p.timeLabel}
                            </span>
                          </div>
                          {canDelete && (
                            <button
                              type="button"
                              className="post-del"
                              onClick={() => void handleDeletePost(p.id)}
                            >
                              Xóa
                            </button>
                          )}
                        </div>
                        <div className="txt">{p.content}</div>
                        {p.tags && (
                          <div className="post-tags">
                            {p.tags.split(/\s+/).map((tg) => (
                              <span className="tag b" key={tg}>
                                {tg}
                              </span>
                            ))}
                          </div>
                        )}
                        {p.imgs.length > 0 && (
                          <FbPhotoGrid imgs={p.imgs} caption={p.content} />
                        )}
                        <div className="acts">
                          <button
                            type="button"
                            className={p.liked ? "liked" : undefined}
                            onClick={() => void handleTogglePostLike(p.id)}
                          >
                            <Icon name="heart" size={18} /> {p.likes}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenComments((prev) => ({
                                ...prev,
                                [p.id]: !prev[p.id],
                              }))
                            }
                          >
                            <Icon name="chat" size={18} /> {p.comments.length}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(
                                window.location.href,
                              );
                              showToast("Đã sao chép liên kết bài viết");
                            }}
                          >
                            <Icon name="share" size={18} /> Chia sẻ
                          </button>
                        </div>
                        <div className="cmts">
                          {p.comments.map((c) => (
                            <div className="cmt" key={c.id}>
                              <div className="row sp">
                                <b>{c.authorName}</b>
                                <span className="mut" style={{ fontSize: 12 }}>
                                  {c.timeLabel}
                                </span>
                              </div>
                              <div>{c.content}</div>
                            </div>
                          ))}
                          {isOpen && (
                            <form
                              className="cbox"
                              onSubmit={(e) => void handleAddPostComment(e, p.id)}
                            >
                              <input
                                type="text"
                                placeholder="Viết bình luận…"
                                aria-label="Bình luận"
                                autoFocus
                                value={commentInputs[p.id] ?? ""}
                                onChange={(e) =>
                                  setCommentInputs((prev) => ({
                                    ...prev,
                                    [p.id]: e.target.value,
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
                  })
                )}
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
            {topUnits.map((r, i) => (
              <div className="rank" key={r.id}>
                <i>{i + 1}</i>
                <span>{r.name}</span>
                <b className="n">{r.rankingPoints.toLocaleString("vi-VN")}</b>
                <span
                  className="bar"
                  style={{ width: `${(r.rankingPoints / maxPoints) * 100}%` }}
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
              {activities.slice(0, 6).map((a) => (
                <div key={a.id}>
                  <img src={a.imageUrl} alt="" loading="lazy" />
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
  const { markAllNotisRead, notifications } = usePortal();

  return (
    <section className="sec">
      <div className="wrap" style={{ maxWidth: 760 }}>
        <div className="row sp">
          <h1>Thông báo</h1>
          <button
            type="button"
            className="btn sm"
            onClick={() => void markAllNotisRead()}
          >
            Đánh dấu đã đọc
          </button>
        </div>
        <div className="card" style={{ marginTop: 16 }}>
          {notifications.length > 0 ? (
            notifications.map((n) => (
              <div className={`noti ${!n.isRead ? "un" : ""}`} key={n.id}>
                <span className="ni">
                  <Icon name={n.i} size={20} />
                </span>
                <div>
                  <div>{n.t}</div>
                  <span className="sm mut">{n.d}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="pad mut">Chưa có thông báo nào.</div>
          )}
        </div>
      </div>
    </section>
  );
}

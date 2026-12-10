import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { usePortal } from "../context/PortalContext";
import {
  COURSES,
  FB_URL,
  INITIAL_DOCS,
  LAW_QA,
  PARTNER_SERVICES,
  UNION_SERVICES,
  ZONES,
  zoneOf,
  type PageId,
  type ZoneId,
} from "../data/portalData";
import { FacebookFillIcon, Icon } from "./Icon";

interface SearchHit {
  label: string;
  tag: string;
  page: PageId;
}

export function PortalHeader() {
  const { currentPage, goTo, user, setModal, news, items, jobs } = usePortal();
  const activeZone = zoneOf(currentPage);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const activeSubRef = useRef<HTMLAnchorElement | null>(null);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    activeSubRef.current?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }, [currentPage]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const searchHits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: SearchHit[] = [];

    for (const z of Object.values(ZONES)) {
      for (const [pageId, title] of z.p) {
        if (title.toLowerCase().includes(q)) {
          results.push({ label: title, tag: z.n, page: pageId });
        }
      }
    }
    for (const n of news) {
      if (`${n.t} ${n.x}`.toLowerCase().includes(q)) {
        results.push({ label: n.t, tag: "Tin tức", page: "tin-tuc" });
      }
    }
    for (const d of INITIAL_DOCS) {
      if (`${d.s} ${d.t}`.toLowerCase().includes(q)) {
        results.push({ label: `${d.s} — ${d.t}`, tag: "Văn bản", page: "van-ban" });
      }
    }
    for (const qa of LAW_QA) {
      if (`${qa[1]} ${qa[2]}`.toLowerCase().includes(q)) {
        results.push({ label: qa[1], tag: "Pháp luật", page: "tu-van-luat" });
      }
    }
    for (const c of COURSES) {
      if (c.n.toLowerCase().includes(q)) {
        results.push({ label: c.n, tag: "Chứng chỉ", page: "hoc-chung-chi" });
      }
    }
    for (const s of UNION_SERVICES) {
      if (s.n.toLowerCase().includes(q)) {
        results.push({ label: s.n, tag: "DV Công đoàn", page: "dv-congdoan" });
      }
    }
    for (const s of PARTNER_SERVICES) {
      if (s.n.toLowerCase().includes(q)) {
        results.push({ label: s.n, tag: "Đặt dịch vụ", page: "dich-vu" });
      }
    }
    for (const j of jobs) {
      if (`${j.t} ${j.co}`.toLowerCase().includes(q)) {
        results.push({ label: j.t, tag: "Việc làm", page: "viec-lam" });
      }
    }
    for (const it of items) {
      if (it.t.toLowerCase().includes(q)) {
        results.push({ label: it.t, tag: "Chợ CĐ", page: "cho" });
      }
    }

    return results.slice(0, 8);
  }, [items, jobs, news, query]);

  const userInitial = user
    ? (user.name.split(" ").slice(-1)[0]?.[0] ?? "Đ")
    : "";

  return (
    <>
      <header className="top">
        <div className="wrap">
          <Link
            className="brand"
            to="/"
            onClick={(e) => {
              e.preventDefault();
              goTo("trang-chu");
            }}
          >
            <span className="logo">CĐ</span>
            <span>
              Công đoàn phường Sài Gòn
              <small>Đồng hành cùng người lao động</small>
            </span>
          </Link>

          <div className="srch-wrap" ref={searchWrapRef}>
            <label className="srch" htmlFor="q">
              <Icon name="search" size={18} />
              <input
                id="q"
                type="text"
                placeholder="Tìm tin tức, văn bản, dịch vụ…"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
              />
            </label>
            {searchOpen && query.trim().length > 0 && (
              <div className="srch-pop" role="listbox" aria-label="Kết quả tìm kiếm">
                {searchHits.length > 0 ? (
                  searchHits.map((hit, idx) => (
                    <button
                      type="button"
                      className="srch-hit"
                      key={`${hit.page}-${idx}`}
                      onClick={() => {
                        setSearchOpen(false);
                        setQuery("");
                        goTo(hit.page);
                      }}
                    >
                      <b>{hit.label}</b>
                      <span className="tag b">{hit.tag}</span>
                    </button>
                  ))
                ) : (
                  <div className="pad sm mut">
                    Không tìm thấy kết quả cho &ldquo;{query.trim()}&rdquo;.
                  </div>
                )}
              </div>
            )}
          </div>

          <a
            className="fbtop"
            href={FB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook Công đoàn phường"
          >
            <FacebookFillIcon size={20} />
          </a>

          <div className="me" id="me">
            {user ? (
              <button
                type="button"
                className="mebtn"
                onClick={() => setModal({ type: "umenu" })}
              >
                <span
                  className="nm sm"
                  style={{ textAlign: "right", lineHeight: 1.25 }}
                >
                  <b>{user.name}</b>
                  <br />
                  <span className="mut">
                    {user.verified
                      ? "Đoàn viên đã xác thực"
                      : "Chờ xác thực đoàn viên"}
                  </span>
                </span>
                <span className="av" style={{ background: "#0b3d91" }}>
                  {userInitial}
                </span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() =>
                    setModal({ type: "auth", mode: "login", step: "start" })
                  }
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  className="btn sm r"
                  onClick={() =>
                    setModal({ type: "auth", mode: "register", step: "start" })
                  }
                >
                  Đăng ký
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <nav className="zones" aria-label="Phân khu chính">
        <div className="wrap" id="zones">
          {(Object.entries(ZONES) as [ZoneId, (typeof ZONES)[ZoneId]][]).map(
            ([k, o]) => {
              const targetPage = o.p[0][0];
              return (
                <Link
                  key={k}
                  className={`zt ${k} ${k === activeZone ? "on" : ""}`}
                  to={targetPage === "trang-chu" ? "/" : `/${targetPage}`}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(targetPage);
                  }}
                >
                  <Icon name={o.i} size={22} />
                  <span className="lbl">
                    {o.n}
                    <small>{o.d}</small>
                  </span>
                </Link>
              );
            },
          )}
        </div>
      </nav>

      <nav className={`sub ${activeZone}`} id="sub" aria-label="Điều hướng mục con">
        <div className="wrap" id="subn">
          {ZONES[activeZone].p.map(([pageId, label]) => {
            const isActive = pageId === currentPage;
            return (
              <Link
                key={pageId}
                ref={isActive ? activeSubRef : null}
                to={pageId === "trang-chu" ? "/" : `/${pageId}`}
                className={isActive ? "on" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(pageId);
                }}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

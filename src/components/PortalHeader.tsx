import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { usePortal } from "../context/PortalContext";
import { FB_URL, ZONES, zoneOf, type PageId, type ZoneId } from "../data/portalData";
import { api } from "../lib/api";
import { Avatar, FacebookFillIcon, Icon } from "./Icon";

interface SearchHit {
  label: string;
  tag: string;
  page: PageId;
}

export function PortalHeader() {
  const { currentPage, goTo, user, setModal } = usePortal();
  const activeZone = zoneOf(currentPage);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);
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

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setHits([]);
      return;
    }
    const timer = window.setTimeout(() => {
      setSearching(true);
      void api
        .search(q)
        .then((res) => setHits(res.items))
        .catch(() => setHits([]))
        .finally(() => setSearching(false));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [query]);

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
              <div
                className="srch-pop"
                role="listbox"
                aria-label="Kết quả tìm kiếm"
              >
                {searching ? (
                  <div className="pad sm mut">Đang tìm kiếm…</div>
                ) : hits.length > 0 ? (
                  hits.map((hit, idx) => (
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
                  <b>{user.fullName}</b>
                  <br />
                  <span className="mut">
                    {user.role === "admin" || user.role === "officer"
                      ? "Cán bộ Công đoàn"
                      : user.verified
                        ? "Đoàn viên đã xác thực"
                        : "Hồ sơ cá nhân"}
                  </span>
                </span>
                <Avatar
                  name={user.fullName}
                  src={user.avatarUrl}
                  bg={user.role === "admin" ? "#c8102e" : "#0b3d91"}
                  size={38}
                />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => setModal({ type: "auth", mode: "login" })}
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  className="btn sm r"
                  onClick={() => setModal({ type: "auth", mode: "register" })}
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
                  className={`zt ${k} ${k === activeZone && currentPage !== "ho-so" ? "on" : ""}`}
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

      <nav
        className={`sub ${activeZone}`}
        id="sub"
        aria-label="Điều hướng mục con"
      >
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
          {user && (
            <Link
              to="/ho-so"
              className={currentPage === "ho-so" ? "on" : undefined}
              onClick={(e) => {
                e.preventDefault();
                goTo("ho-so");
              }}
            >
              Hồ sơ của tôi
            </Link>
          )}
        </div>
      </nav>
    </>
  );
}

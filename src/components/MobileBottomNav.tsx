import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { usePortal } from "../context/PortalContext";
import type { IconName, PageId } from "../data/portalData";
import { Icon } from "./Icon";

const MOBILE_ITEMS: Array<
  | { id: "ai"; label: string }
  | { id: PageId; icon: IconName; label: string }
> = [
  { id: "trang-chu", icon: "home", label: "Home" },
  { id: "thong-bao", icon: "bell", label: "Thông báo" },
  { id: "ai", label: "AI" },
  { id: "uu-dai", icon: "gift", label: "Quà tặng" },
  { id: "viec-lam", icon: "briefcase", label: "Việc làm" },
];

export function MobileBottomNav() {
  const { currentPage, goTo, notifications, setModal, toastText, toastVisible } =
    usePortal();
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    if (currentPage !== "trang-chu") {
      setPastHero(true);
      return;
    }
    const onScroll = () => setPastHero(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [currentPage]);

  return (
    <>
      <div
        className={`toast ${toastVisible ? "on" : ""}`}
        role="status"
        aria-live="polite"
      >
        {toastText}
      </div>

      {pastHero && (
        <button
          type="button"
          className="aifab"
          onClick={() => setModal({ type: "ai" })}
          aria-label="Mở trợ lý AI"
        >
          <span>Hỏi AI</span>
        </button>
      )}

      <nav className="bnav" id="bnav" aria-label="Điều hướng chính">
        {MOBILE_ITEMS.map((item) => {
          if (item.id === "ai") {
            return (
              <button
                key="ai"
                type="button"
                className="bai"
                onClick={() => setModal({ type: "ai" })}
                aria-label="Trợ lý AI"
              >
                <span className="bimg" />
                <small>{item.label}</small>
              </button>
            );
          }

          return (
            <Link
              key={item.id}
              to={item.id === "trang-chu" ? "/" : `/${item.id}`}
              className={currentPage === item.id ? "on" : undefined}
              onClick={(e) => {
                e.preventDefault();
                goTo(item.id);
              }}
            >
              <Icon name={item.icon} size={22} />
              {item.id === "thong-bao" && unreadCount > 0 && (
                <b className="badge">{unreadCount}</b>
              )}
              <small>{item.label}</small>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

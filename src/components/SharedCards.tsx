import { Fragment, useEffect, useRef } from "react";
import { usePortal } from "../context/PortalContext";
import type { EventItem } from "../data/portalData";
import { Icon } from "./Icon";

export function FormattedAiText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, lineIdx) => {
        const parts = line.split(/(\*\*.*?\*\*)/g);
        return (
          <Fragment key={lineIdx}>
            {parts.map((part, partIdx) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                return <b key={partIdx}>{part.slice(2, -2)}</b>;
              }
              return <Fragment key={partIdx}>{part}</Fragment>;
            })}
            {lineIdx < lines.length - 1 && <br />}
          </Fragment>
        );
      })}
    </>
  );
}

export function AiMessageList() {
  const { aiMessages } = usePortal();
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (boxRef.current) {
      boxRef.current.scrollTop = boxRef.current.scrollHeight;
    }
  }, [aiMessages]);

  return (
    <div className="aimsgs" ref={boxRef} aria-live="polite">
      {aiMessages.length === 0 ? (
        <div className="am assistant">
          Xin chào! Mình là trợ lý AI của Công đoàn phường Sài Gòn. Bạn cần hỏi
          gì về quyền lợi đoàn viên, thủ tục hay pháp luật lao động?
        </div>
      ) : (
        aiMessages.map((m, idx) => (
          <div className={`am ${m.role}`} key={idx}>
            {m.role === "assistant" ? (
              <FormattedAiText text={m.content} />
            ) : (
              m.content
            )}
          </div>
        ))
      )}
    </div>
  );
}

export function EventRow({ event, index }: { event: EventItem; index: number }) {
  const { regdEvents, toggleEventReg } = usePortal();
  const isRegd = Boolean(regdEvents[index]);
  const count = event.reg + (isRegd ? 1 : 0);

  return (
    <div className="ev">
      <div className="dt">
        <small>{event.m}</small>
        <b>{event.d}</b>
      </div>
      <div>
        <h3>{event.t}</h3>
        <div className="mut sm">
          {event.w} · {event.at}
        </div>
        <div className="meter">
          <i style={{ width: `${Math.min(100, (count / event.cap) * 100)}%` }} />
        </div>
        <div className="row sp">
          <span className="sm mut">
            Đã đăng ký {count}/{event.cap}
          </span>
          <button
            type="button"
            className={`btn sm ${isRegd ? "" : "r"}`}
            onClick={() => toggleEventReg(index)}
          >
            {isRegd ? (
              <>
                <Icon name="check" size={16} /> Đã đăng ký
              </>
            ) : (
              "Đăng ký"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FbPhotoGrid({
  imgs,
  postIndex,
  preview = false,
}: {
  imgs: string[];
  postIndex?: number;
  preview?: boolean;
}) {
  const { setModal } = usePortal();
  const n = imgs.length;
  const show = imgs.slice(0, 5);
  const cls = n >= 5 ? "g5" : `g${n}`;

  return (
    <div className={`fbg ${cls}`}>
      {show.map((u, k) => (
        <button
          key={`${u}-${k}`}
          type="button"
          className="fbc"
          tabIndex={preview ? -1 : undefined}
          aria-label={`Xem ảnh ${k + 1}`}
          onClick={() => {
            if (!preview && postIndex !== undefined) {
              setModal({ type: "postLightbox", postIndex, photoIndex: k });
            }
          }}
        >
          <img src={u} alt="" />
          {k === 4 && n > 5 && <span className="more">+{n - 5}</span>}
        </button>
      ))}
    </div>
  );
}

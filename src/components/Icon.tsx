import type { IconName } from "../data/portalData";

const PATHS: Record<IconName, string> = {
  briefcase:
    "M3 7h18v13H3zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18",
  bell: "M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4",
  doc: "M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6",
  cal: "M3 5h18v16H3zM3 10h18M8 3v4M16 3v4",
  gift: "M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C10 3 5 4 7 8M12 8c2-5 7-4 5 0",
  chat: "M4 4h16v12H9l-5 4z",
  shop: "M4 9l2-5h12l2 5M4 9v11h16V9M4 9h16M9 20v-6h6v6",
  heart:
    "M12 20s-8-5-8-11a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z",
  share: "M4 13v7h16v-7M12 3v13M7 8l5-5 5 5",
  pin: "M9 3h6l-1 6 4 4H6l4-4zM12 13v8",
  users:
    "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 3a4 4 0 010 8M18 15c3 1 4 3 4 6",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  check: "M5 12l5 5 9-10",
  star: "M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.3L12 17.5l-5.5 2.9 1-6.3L3 9.7l6.2-.9z",
  search: "M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5",
  tool: "M14.5 5.5a4 4 0 005 5L10 20a2.1 2.1 0 01-3-3l9.5-9.5M14.5 5.5L17 3",
  tag: "M3 12V3h9l9 9-9 9zM8 8h.01",
  law: "M12 3v18M6 21h12M4 7h16M7 7l-3 7h6zM17 7l-3 7h6z",
  home: "M3 11l9-8 9 8M5 10v10h14V10",
  plus: "M12 5v14M5 12h14",
  shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
  info: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v6M12 7h.01",
  img: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15 9h.01",
  fb: "M14 8h3V4h-3c-2.8 0-4 1.8-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5z",
};

export function Icon({
  name,
  size = 20,
}: {
  name: IconName;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export function FacebookFillIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={PATHS.fb} />
    </svg>
  );
}

export function AppleIcon() {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.18-1.53 2.66-.39 6.6 1.1 8.75.73 1.05 1.6 2.24 2.73 2.2 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.4 1.2-2.46-.03-.01-2.3-.88-2.32-3.5zM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.31-.56.65-1.05 1.68-.92 2.67.97.08 1.96-.49 2.56-1.22z" />
    </svg>
  );
}

export function GoogleIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.86c2.26-2.08 3.58-5.15 3.58-8.81z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.86-3c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l3.99-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.59 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l3.99 3.1C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

export function GooglePlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#34a853" d="M4 2.5v19l10-9.5z" />
      <path
        fill="#fbbc04"
        d="M14 12l3.2 3 3.8-2.1c.9-.5.9-1.3 0-1.8L17.2 9z"
      />
      <path fill="#ea4335" d="M4 21.5l10-9.5 3.2 3z" />
      <path fill="#4285f4" d="M4 2.5l13.2 6.5L14 12z" />
    </svg>
  );
}

export function PhotoBox({
  hue,
  icon = "img",
  im,
}: {
  hue: number;
  icon?: IconName;
  im?: string;
}) {
  if (im) {
    return (
      <div className="img photo">
        <img src={`/img/${im}.webp`} alt="" loading="lazy" />
      </div>
    );
  }
  return (
    <div
      className="img"
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 62% 52%), hsl(${hue + 30} 58% 34%))`,
      }}
    >
      <Icon name={icon} size={34} />
    </div>
  );
}

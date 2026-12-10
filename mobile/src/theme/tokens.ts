export const FONTS = {
  regular: "BeVietnamPro_400Regular",
  medium: "BeVietnamPro_500Medium",
  semibold: "BeVietnamPro_600SemiBold",
  bold: "BeVietnamPro_700Bold",
  extrabold: "BeVietnamPro_800ExtraBold",
} as const;

export interface ThemeColors {
  bg: string;
  card: string;
  soft: string;
  line: string;
  ink: string;
  mut: string;
  red: string;
  redDark: string;
  redSoft: string;
  redText: string;
  blue: string;
  blueDark: string;
  blueSoft: string;
  blueText: string;
  orange: string;
  orangeSoft: string;
  orangeText: string;
  gold: string;
  goldSoft: string;
  goldText: string;
  ok: string;
  okSoft: string;
  white: string;
  black: string;
  overlay: string;
  tabBg: string;
}

export const LIGHT_COLORS: ThemeColors = {
  bg: "#f7f8fa",
  card: "#ffffff",
  soft: "#f2f4f7",
  line: "#e4e6eb",
  ink: "#1a1c22",
  mut: "#5d6270",
  red: "#c8102e",
  redDark: "#9f0b23",
  redSoft: "#fdeced",
  redText: "#b00e28",
  blue: "#0b3d91",
  blueDark: "#082b69",
  blueSoft: "#e8effb",
  blueText: "#0b3d91",
  orange: "#c2410c",
  orangeSoft: "#fff1eb",
  orangeText: "#b53808",
  gold: "#f2b705",
  goldSoft: "#fef6d8",
  goldText: "#7a5a00",
  ok: "#127a3e",
  okSoft: "#e6f5ec",
  white: "#ffffff",
  black: "#0d0f14",
  overlay: "rgba(10, 12, 18, 0.56)",
  tabBg: "#ffffff",
};

export const DARK_COLORS: ThemeColors = {
  bg: "#121418",
  card: "#1a1d23",
  soft: "#22262f",
  line: "#2a2e37",
  ink: "#eceef2",
  mut: "#a3a8b5",
  red: "#d91c3a",
  redDark: "#a50d26",
  redSoft: "#3a1319",
  redText: "#ff8a9a",
  blue: "#2563eb",
  blueDark: "#1d4ed8",
  blueSoft: "#14203a",
  blueText: "#8db4ff",
  orange: "#ea580c",
  orangeSoft: "#381c10",
  orangeText: "#fdba74",
  gold: "#f2b705",
  goldSoft: "#382c08",
  goldText: "#ffd45c",
  ok: "#5fd394",
  okSoft: "#133020",
  white: "#ffffff",
  black: "#0d0f14",
  overlay: "rgba(0, 0, 0, 0.72)",
  tabBg: "#181b21",
};

export const RADIUS = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const SHADOW = {
  card: {
    shadowColor: "#101828",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  elevated: {
    shadowColor: "#101828",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;

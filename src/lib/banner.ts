import type { SolvedAcProblem, SolvedAcTagDisplayName } from "./solvedac";

type TierTheme = {
  bgA: string;
  bgB: string;
  glowA: string;
  glowB: string;
  text: string;
  muted: string;
  panel: string;
  panelStroke: string;
};

function themeForLevel(level: number): TierTheme {
  // level: 0(unrated) or 1..30
  const group = level <= 0 ? -1 : Math.floor((level - 1) / 5); // 0..5

  switch (group) {
    case 0: // Bronze
      return {
        bgA: "#2b1a07",
        bgB: "#ad5600",
        glowA: "#ffb36a",
        glowB: "#ffd9b5",
        text: "#ffffff",
        muted: "rgba(255,255,255,0.78)",
        panel: "rgba(0,0,0,0.28)",
        panelStroke: "rgba(255,255,255,0.14)",
      };
    case 1: // Silver
      return {
        bgA: "#0f1a22",
        bgB: "#435f7a",
        glowA: "#8bc6ff",
        glowB: "#d7efff",
        text: "#ffffff",
        muted: "rgba(255,255,255,0.78)",
        panel: "rgba(0,0,0,0.28)",
        panelStroke: "rgba(255,255,255,0.14)",
      };
    case 2: // Gold
      return {
        bgA: "#241c00",
        bgB: "#f2b51d",
        glowA: "#ffe08a",
        glowB: "#fff2bf",
        text: "#ffffff",
        muted: "rgba(255,255,255,0.80)",
        panel: "rgba(0,0,0,0.30)",
        panelStroke: "rgba(255,255,255,0.14)",
      };
    case 3: // Platinum
      return {
        bgA: "#001f18",
        bgB: "#27e2a4",
        glowA: "#7fffd6",
        glowB: "#d7fff4",
        text: "#ffffff",
        muted: "rgba(255,255,255,0.78)",
        panel: "rgba(0,0,0,0.28)",
        panelStroke: "rgba(255,255,255,0.14)",
      };
    case 4: // Diamond
      return {
        bgA: "#0a1230",
        bgB: "#4b77ff",
        glowA: "#9fb6ff",
        glowB: "#e1e8ff",
        text: "#ffffff",
        muted: "rgba(255,255,255,0.78)",
        panel: "rgba(0,0,0,0.28)",
        panelStroke: "rgba(255,255,255,0.14)",
      };
    case 5: // Ruby
      return {
        bgA: "#2a0615",
        bgB: "#ff2b6a",
        glowA: "#ff8fb0",
        glowB: "#ffd0dd",
        text: "#ffffff",
        muted: "rgba(255,255,255,0.78)",
        panel: "rgba(0,0,0,0.30)",
        panelStroke: "rgba(255,255,255,0.14)",
      };
    default: // Unrated/Unknown
      return {
        bgA: "#1b1d22",
        bgB: "#2b2f36",
        glowA: "#9aa4b2",
        glowB: "#d5dde8",
        text: "#ffffff",
        muted: "rgba(255,255,255,0.75)",
        panel: "rgba(0,0,0,0.30)",
        panelStroke: "rgba(255,255,255,0.12)",
      };
  }
}

function escapeXml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function clampInt(v: string | null, def: number, min: number, max: number): number {
  const n = Number.parseInt(v ?? "", 10);
  if (!Number.isFinite(n)) return def;
  return Math.max(min, Math.min(max, n));
}

function pickTagName(displayNames: SolvedAcTagDisplayName[]): string {
  const ko = displayNames?.find((d) => d.language === "ko")?.short;
  if (ko) return ko;
  const en = displayNames?.find((d) => d.language === "en")?.short;
  if (en) return en;
  return displayNames?.[0]?.short ?? "";
}

function shorten(s: string, maxLen: number): string {
  if (s.length <= maxLen) return s;
  return s.slice(0, Math.max(0, maxLen - 1)) + "…";
}

function buildTagLines(
  tags: string[],
  maxTags: number,
  maxCharsPerLine: number,
  maxLines: number
): string[] {
  const cleaned = tags.map((t) => t.trim()).filter(Boolean);
  const show = cleaned.slice(0, Math.max(0, maxTags));
  const remain = Math.max(0, cleaned.length - show.length);

  // 2줄까지 예쁘게 감싸기(대충 글자 수 기준)
  const lines: string[] = [];
  let line = "태그: ";
  for (let i = 0; i < show.length; i++) {
    const token = (line === "태그: " || line === "") ? show[i] : ` · ${show[i]}`;
    if ((line + token).length > maxCharsPerLine) {
      lines.push(line);
      line = show[i]; // 2번째 줄부터는 라벨 없이
      if (lines.length >= maxLines - 1) break;
    } else {
      line += token;
    }
  }
  if (line) lines.push(line);

  if (remain > 0) {
    const suffix = ` · +${remain}개`;
    const last = lines[lines.length - 1] ?? "";
    const merged = last + suffix;
    lines[lines.length - 1] = merged.length > maxCharsPerLine ? shorten(merged, maxCharsPerLine) : merged;
  }

  // 줄 수 제한
  return lines.slice(0, maxLines).map((l) => shorten(l, maxCharsPerLine));
}

export function makeBannerSvg(opts: {
  problem: SolvedAcProblem;
  width: number;
  height: number;
  maxTags: number;
  // embed=1일 때 tier svg 원문을 받아서 data uri로 넣을 수 있음(선택)
  tierIconSvg?: string | null;
}): string {
  const { problem, width, height, maxTags, tierIconSvg } = opts;

  const theme = themeForLevel(problem.level);
  const radius = Math.round(Math.min(width, height) * 0.09);

  const outerPad = Math.round(Math.min(width, height) * 0.10);
  const panelX = outerPad;
  const panelY = outerPad;
  const panelW = width - outerPad * 2;
  const panelH = height - outerPad * 2;

  const contentPad = Math.round(panelH * 0.18);
  const iconSize = Math.round(panelH * 0.38);

  const iconX = panelX + contentPad;
  const iconY = panelY + contentPad;

  const textX = iconX + iconSize + Math.round(panelH * 0.14);
  const topY = iconY + Math.round(iconSize * 0.30);

  const titleY = topY + Math.round(iconSize * 0.55);

  const tagsLine1Y = panelY + panelH - Math.round(panelH * 0.25);
  const tagsLine2Y = tagsLine1Y + Math.round(panelH * 0.22);

  const idText = `#${problem.problemId}`;
  const title = problem.titleKo || "(제목 없음)";

  const tagNames = (problem.tags ?? [])
    .filter((t) => !t.isMeta) // meta 태그는 제외(원하시면 제거해도 됨)
    .map((t) => pickTagName(t.displayNames))
    .filter(Boolean)
    .map((t) => shorten(t, 18)); // 너무 긴 태그는 약간 줄이기

  const maxCharsPerLine = Math.max(28, Math.floor((width - textX - outerPad) / 11));
  const tagLines = buildTagLines(tagNames, maxTags, maxCharsPerLine, 2);

  const tierUrl = `https://static.solved.ac/tier_small/${problem.level}.svg`;
  const tierHref = tierIconSvg
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(tierIconSvg)}`
    : tierUrl;

  const aria = escapeXml(`BOJ ${idText} ${title}`);

  const panelFill = "#000000";
  const panelFillOpacity = 0.28;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg
  xmlns="http://www.w3.org/2000/svg"
  width="${width}"
  height="${height}"
  viewBox="0 0 ${width} ${height}"
  role="img"
  aria-label="${aria}"
>
  <defs>
    <clipPath id="clip">
      <rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" />
    </clipPath>

    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.bgA}" />
      <stop offset="100%" stop-color="${theme.bgB}" />
      <animate attributeName="x1" values="0;1;0" dur="12s" repeatCount="indefinite" />
      <animate attributeName="y1" values="0;1;0" dur="14s" repeatCount="indefinite" />
      <animate attributeName="x2" values="1;0;1" dur="12s" repeatCount="indefinite" />
      <animate attributeName="y2" values="1;0;1" dur="14s" repeatCount="indefinite" />
    </linearGradient>

    <radialGradient id="glow" cx="0.80" cy="0.25" r="0.85">
      <stop offset="0%" stop-color="${theme.glowA}" stop-opacity="0.55" />
      <stop offset="100%" stop-color="${theme.glowA}" stop-opacity="0" />
    </radialGradient>

    <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.4" fill="#ffffff" opacity="0.16" />
    </pattern>

    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="22" />
    </filter>

    <linearGradient id="shine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
      <stop offset="50%" stop-color="#ffffff" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>
  </defs>

  <g clip-path="url(#clip)">
    <!-- background -->
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#bg)" />
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#glow)" />
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#dots)" opacity="0.22" />

    <!-- floating glows (subtle animation) -->
    <circle cx="${Math.round(width * 0.85)}" cy="${Math.round(height * 0.18)}" r="${Math.round(height * 0.75)}"
      fill="${theme.glowA}" opacity="0.12" filter="url(#blur)">
      <animate attributeName="cx" values="${Math.round(width * 0.80)};${Math.round(width * 0.88)};${Math.round(width * 0.80)}" dur="10s" repeatCount="indefinite" />
    </circle>
    <circle cx="${Math.round(width * 0.18)}" cy="${Math.round(height * 0.90)}" r="${Math.round(height * 0.65)}"
      fill="${theme.glowB}" opacity="0.10" filter="url(#blur)">
      <animate attributeName="cy" values="${Math.round(height * 0.88)};${Math.round(height * 0.94)};${Math.round(height * 0.88)}" dur="11s" repeatCount="indefinite" />
    </circle>

    <!-- moving shine -->
    <g transform="rotate(18 ${Math.round(width / 2)} ${Math.round(height / 2)})" opacity="0.30">
      <rect x="${-Math.round(width)}" y="${-Math.round(height)}" width="${Math.round(width * 0.6)}" height="${Math.round(height * 3)}" fill="url(#shine)">
        <animate attributeName="x" from="${-Math.round(width)}" to="${Math.round(width * 1.4)}" dur="4.2s" repeatCount="indefinite" />
      </rect>
    </g>

    <!-- inner panel -->
    <rect
      x="${panelX}" y="${panelY}"
      width="${panelW}" height="${panelH}"
      rx="${Math.round(radius * 0.72)}"
      fill="${panelFill}" fill-opacity="${panelFillOpacity}"
      stroke="${theme.panelStroke}" stroke-width="1"
    />

    <!-- tier icon -->
    <image href="${tierHref}" x="${iconX}" y="${iconY}" width="${iconSize}" height="${iconSize}" />

    <!-- texts -->
    <text x="${textX}" y="${topY}"
      fill="${theme.muted}"
      font-size="${Math.round(panelH * 0.16)}"
      font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple SD Gothic Neo, Noto Sans KR, 'Malgun Gothic'"
      font-weight="700"
      letter-spacing="0.2"
    >${escapeXml(idText)}</text>

    <text x="${textX}" y="${titleY}"
      fill="${theme.text}"
      font-size="${Math.round(panelH * 0.26)}"
      font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple SD Gothic Neo, Noto Sans KR, 'Malgun Gothic'"
      font-weight="800"
    >${escapeXml(shorten(title, 42))}</text>

    <text x="${textX}" y="${tagsLine1Y}"
      fill="${theme.muted}"
      font-size="${Math.round(panelH * 0.14)}"
      font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple SD Gothic Neo, Noto Sans KR, 'Malgun Gothic'"
      font-weight="600"
    >${escapeXml(tagLines[0] ?? "태그: (없음)")}</text>

    ${
      tagLines[1]
        ? `<text x="${textX}" y="${tagsLine2Y}"
            fill="${theme.muted}"
            font-size="${Math.round(panelH * 0.14)}"
            font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple SD Gothic Neo, Noto Sans KR, 'Malgun Gothic'"
            font-weight="600"
          >${escapeXml(tagLines[1])}</text>`
        : ""
    }

    <!-- small watermark -->
    <text x="${panelX + panelW}" y="${panelY + panelH}"
      text-anchor="end"
      fill="rgba(255,255,255,0.45)"
      font-size="${Math.round(panelH * 0.12)}"
      font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial"
      font-weight="700"
    >solved.ac</text>
  </g>
</svg>`;
}

export function makeErrorSvg(opts: {
  width: number;
  height: number;
  message: string;
}): string {
  const { width, height, message } = opts;
  const radius = Math.round(Math.min(width, height) * 0.09);
  const safeMsg = escapeXml(message);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="error">
  <defs>
    <clipPath id="clip">
      <rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" />
    </clipPath>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1b1d22"/>
      <stop offset="100%" stop-color="#2b2f36"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#clip)">
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#bg)"/>
    <text x="${Math.round(width * 0.06)}" y="${Math.round(height * 0.55)}"
      fill="#ffffff"
      font-size="${Math.round(height * 0.16)}"
      font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple SD Gothic Neo, Noto Sans KR, 'Malgun Gothic'"
      font-weight="800"
    >${safeMsg}</text>
  </g>
</svg>`;
}

export const BannerUtils = { clampInt };
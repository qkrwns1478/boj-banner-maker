import type { SolvedAcProblem, SolvedAcTagDisplayName } from "./solvedac";

export type BannerThemeName = "auto" | "dark" | "light" | "mono";
export type BannerLang = "ko" | "en";

type Accent = {
  a: string;
  b: string;
};

type Palette = {
  bg0: string;
  bg1: string;
  glow: string;

  text: string;
  muted: string;

  panelFill: string;
  panelFillOpacity: number;
  panelStroke: string;
  panelStrokeOpacity: number;

  pillFill: string;
  pillFillOpacity: number;
  pillStroke: string;
  pillStrokeOpacity: number;
  pillText: string;
};

function clampInt(v: string | null, def: number, min: number, max: number): number {
  const n = Number.parseInt(v ?? "", 10);
  if (!Number.isFinite(n)) return def;
  return Math.max(min, Math.min(max, n));
}

function clampEnum<T extends string>(v: string | null, allowed: readonly T[], def: T): T {
  const s = (v ?? "").toLowerCase();
  return (allowed as readonly string[]).includes(s) ? (s as T) : def;
}

function escapeXml(s: string): string {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function accentForLevel(level: number): Accent {
  const group = level <= 0 ? -1 : Math.floor((level - 1) / 5);

  switch (group) {
    case 0: // Bronze
      return { a: "#ad5600", b: "#ffbf7a" };
    case 1: // Silver
      return { a: "#435f7a", b: "#b6d6ff" };
    case 2: // Gold
      return { a: "#f2b51d", b: "#ffe39a" };
    case 3: // Platinum
      return { a: "#27e2a4", b: "#baffea" };
    case 4: // Diamond
      return { a: "#4b77ff", b: "#c7d5ff" };
    case 5: // Ruby
      return { a: "#ff2b6a", b: "#ffc0d3" };
    default: // Unrated
      return { a: "#7b8494", b: "#d8dde6" };
  }
}

function paletteFor(theme: BannerThemeName, accent: Accent): Palette {
  if (theme === "light") {
    return {
      bg0: "#f6f7fb",
      bg1: "#e9eef8",
      glow: accent.b,
      text: "#0f172a",
      muted: "rgba(15, 23, 42, 0.72)",
      panelFill: "#ffffff",
      panelFillOpacity: 0.72,
      panelStroke: "#0f172a",
      panelStrokeOpacity: 0.10,
      pillFill: "#0f172a",
      pillFillOpacity: 0.06,
      pillStroke: "#0f172a",
      pillStrokeOpacity: 0.12,
      pillText: "#0f172a",
    };
  }

  if (theme === "mono") {
    return {
      bg0: "#14161a",
      bg1: "#23262c",
      glow: "#cfd6e4",
      text: "#ffffff",
      muted: "rgba(255,255,255,0.78)",
      panelFill: "#000000",
      panelFillOpacity: 0.28,
      panelStroke: "#ffffff",
      panelStrokeOpacity: 0.14,
      pillFill: "#ffffff",
      pillFillOpacity: 0.10,
      pillStroke: "#ffffff",
      pillStrokeOpacity: 0.14,
      pillText: "#ffffff",
    };
  }

  if (theme === "dark") {
    return {
      bg0: "#0b0d10",
      bg1: "#111827",
      glow: accent.a,
      text: "#ffffff",
      muted: "rgba(255,255,255,0.78)",
      panelFill: "#000000",
      panelFillOpacity: 0.28,
      panelStroke: "#ffffff",
      panelStrokeOpacity: 0.14,
      pillFill: "#ffffff",
      pillFillOpacity: 0.10,
      pillStroke: "#ffffff",
      pillStrokeOpacity: 0.14,
      pillText: "#ffffff",
    };
  }

  return {
    bg0: "#0b0d10",
    bg1: accent.a,
    glow: accent.b,
    text: "#ffffff",
    muted: "rgba(255,255,255,0.80)",
    panelFill: "#000000",
    panelFillOpacity: 0.30,
    panelStroke: "#ffffff",
    panelStrokeOpacity: 0.14,
    pillFill: "#ffffff",
    pillFillOpacity: 0.10,
    pillStroke: "#ffffff",
    pillStrokeOpacity: 0.14,
    pillText: "#ffffff",
  };
}

function pickDisplayName(displayNames: SolvedAcTagDisplayName[], lang: BannerLang): string {
  const preferred = displayNames?.find((d) => d.language === lang)?.short;
  if (preferred) return preferred;

  const ko = displayNames?.find((d) => d.language === "ko")?.short;
  if (ko) return ko;
  const en = displayNames?.find((d) => d.language === "en")?.short;
  if (en) return en;
  return displayNames?.[0]?.short ?? "";
}

function getProblemTitle(problem: SolvedAcProblem, lang: BannerLang): string {
  const t = problem.titles?.find((x) => x.language === lang)?.title;
  return t || problem.titleKo || "(no title)";
}

function isWideChar(ch: string): boolean {
  const cp = ch.codePointAt(0) ?? 0;
  return (
    (cp >= 0x1100 && cp <= 0x11ff) ||
    (cp >= 0x2e80 && cp <= 0x9fff) ||
    (cp >= 0xac00 && cp <= 0xd7af) ||
    (cp >= 0x3040 && cp <= 0x30ff) ||
    (cp >= 0x31f0 && cp <= 0x31ff)
  );
}

function charFactor(ch: string): number {
  if (ch === " ") return 0.33;
  if (isWideChar(ch)) return 1.0;
  if (/[A-Z]/.test(ch)) return 0.70;
  if (/[a-z]/.test(ch)) return 0.58;
  if (/[0-9]/.test(ch)) return 0.58;
  if (/[\.\,\:\;\!\?\(\)\[\]\{\}\-]/.test(ch)) return 0.42;
  return 0.75;
}

function measureTextPx(text: string, fontSize: number): number {
  const chars = Array.from(text);
  let sum = 0;
  for (const ch of chars) sum += charFactor(ch);
  return sum * fontSize;
}

function ellipsizeToWidth(text: string, fontSize: number, maxWidth: number): string {
  const ell = "…";
  if (measureTextPx(ell, fontSize) > maxWidth) return "";

  if (measureTextPx(text, fontSize) <= maxWidth) return text;

  const chars = Array.from(text);
  let lo = 0;
  let hi = chars.length;

  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const candidate = chars.slice(0, mid).join("") + ell;
    if (measureTextPx(candidate, fontSize) <= maxWidth) lo = mid + 1;
    else hi = mid;
  }

  const n = Math.max(0, lo - 1);
  return chars.slice(0, n).join("") + ell;
}

function splitTokenToFit(token: string, fontSize: number, maxWidth: number): { fit: string; rest: string } {
  const chars = Array.from(token);
  let fit = "";
  for (let i = 0; i < chars.length; i++) {
    const cand = fit + chars[i];
    if (measureTextPx(cand, fontSize) > maxWidth) {
      return { fit, rest: chars.slice(i).join("") };
    }
    fit = cand;
  }
  return { fit, rest: "" };
}

function wrapText(
  text: string,
  fontSize: number,
  maxWidth: number,
  maxLines: number
): { lines: string[]; truncated: boolean } {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return { lines: [""], truncated: false };

  const hasSpaces = normalized.includes(" ");
  let tokens = hasSpaces ? normalized.split(" ") : Array.from(normalized);

  const lines: string[] = [];
  let truncated = false;
  let line = "";
  let i = 0;

  while (i < tokens.length) {
    const token = tokens[i];
    const sep = hasSpaces && line !== "" ? " " : "";
    const candidate = line + sep + token;

    if (measureTextPx(candidate, fontSize) <= maxWidth) {
      line = candidate;
      i++;
      continue;
    }

    if (line === "") {
      const { fit, rest } = splitTokenToFit(token, fontSize, maxWidth);
      if (!fit) {
        lines.push(ellipsizeToWidth(token, fontSize, maxWidth));
        i++;
      } else {
        lines.push(fit);
        if (rest) tokens[i] = rest;
        else i++;
      }

      if (lines.length >= maxLines) {
        truncated = i < tokens.length;
        break;
      }
      continue;
    }

    lines.push(line);
    line = "";

    if (lines.length >= maxLines) {
      truncated = true;
      break;
    }
  }

  if (!truncated && line) lines.push(line);

  if (lines.length > maxLines) lines.length = maxLines;

  if (truncated && lines.length > 0) {
    const last = lines[lines.length - 1] ?? "";
    lines[lines.length - 1] = ellipsizeToWidth(last, fontSize, maxWidth);
  }

  return { lines, truncated };
}

function layoutTitle(opts: {
  title: string;
  maxWidth: number;
  maxLines: number;
  baseFont: number;
  minFont: number;
  availableHeight: number;
}): { fontSize: number; lines: string[] } {
  const { title, maxWidth, maxLines, baseFont, minFont, availableHeight } = opts;

  for (let fs = baseFont; fs >= minFont; fs--) {
    const { lines } = wrapText(title, fs, maxWidth, maxLines);
    const lineH = Math.round(fs * 1.16);
    const h = lines.length * lineH;
    if (h <= availableHeight) return { fontSize: fs, lines };
  }

  const { lines } = wrapText(title, minFont, maxWidth, maxLines);
  return { fontSize: minFont, lines };
}

type Pill = {
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
};

function layoutPills(opts: {
  texts: string[];
  maxConsider: number;
  areaX: number;
  areaY: number;
  areaW: number;
  maxLines: number;
  fontSize: number;
  padX: number;
  padY: number;
  gapX: number;
  gapY: number;
  maxPillW: number;
}): { pills: Pill[]; hidden: number } {
  const {
    texts,
    maxConsider,
    areaX,
    areaY,
    areaW,
    maxLines,
    fontSize,
    padX,
    padY,
    gapX,
    gapY,
    maxPillW,
  } = opts;

  const list = texts.slice(0, Math.max(0, maxConsider));
  const total = texts.length;

  const pillH = fontSize + padY * 2;
  const lineH = pillH + gapY;

  const pills: Pill[] = [];
  let x = 0;
  let line = 0;

  const fitTag = (t: string): { shown: string; w: number } => {
    const maxTextW = Math.max(10, maxPillW - padX * 2);
    const shown = ellipsizeToWidth(t, fontSize, maxTextW);
    const textW = measureTextPx(shown, fontSize);
    const w = Math.min(maxPillW, Math.ceil(textW + padX * 2));
    return { shown, w };
  };

  let i = 0;
  while (i < list.length) {
    const { shown, w } = fitTag(list[i]);

    if (x > 0 && x + w > areaW) {
      line++;
      x = 0;
    }
    if (line >= maxLines) break;

    pills.push({
      x: areaX + x,
      y: areaY + line * lineH,
      w,
      h: pillH,
      text: shown,
    });

    x += w + gapX;
    i++;
  }

  let displayed = i;
  let hidden = Math.max(0, total - displayed);

  if (hidden > 0 && maxLines > 0) {
    const plusText = `+${hidden}`;
    const plus = fitTag(plusText);

    const tryAppendPlus = (): boolean => {
      if (pills.length === 0) {
        pills.push({
          x: areaX,
          y: areaY,
          w: plus.w,
          h: pillH,
          text: plusText,
        });
        return true;
      }

      const last = pills[pills.length - 1]!;
      const currentLineY = last.y;
      const lineStartX = areaX;
      const lineEndX = areaX + areaW;

      let lineMaxX = lineStartX;
      for (const p of pills) {
        if (p.y === currentLineY) lineMaxX = Math.max(lineMaxX, p.x + p.w);
      }
      const nextX = lineMaxX + gapX;

      if (nextX + plus.w <= lineEndX) {
        pills.push({
          x: nextX,
          y: currentLineY,
          w: plus.w,
          h: pillH,
          text: plusText,
        });
        return true;
      }

      const nextLineIndex = Math.round((currentLineY - areaY) / lineH) + 1;
      if (nextLineIndex < maxLines) {
        pills.push({
          x: areaX,
          y: areaY + nextLineIndex * lineH,
          w: plus.w,
          h: pillH,
          text: plusText,
        });
        return true;
      }

      return false;
    };

    if (!tryAppendPlus()) {
      while (pills.length > 0) {
        pills.pop();
        hidden++;
        const pt = `+${hidden}`;
        const plus2 = fitTag(pt);

        const ok = (() => {
          if (pills.length === 0) {
            pills.push({ x: areaX, y: areaY, w: plus2.w, h: pillH, text: pt });
            return true;
          }
          const last = pills[pills.length - 1]!;
          const currentLineY = last.y;
          let lineMaxX = areaX;
          for (const p of pills) if (p.y === currentLineY) lineMaxX = Math.max(lineMaxX, p.x + p.w);
          const nextX = lineMaxX + gapX;
          if (nextX + plus2.w <= areaX + areaW) {
            pills.push({ x: nextX, y: currentLineY, w: plus2.w, h: pillH, text: pt });
            return true;
          }
          return false;
        })();

        if (ok) break;
      }
    }
  }

  return { pills, hidden };
}

export function makeBannerSvg(opts: {
  problem: SolvedAcProblem;
  width: number;
  height: number;
  maxTags: number;
  theme: BannerThemeName;
  lang: BannerLang;
  glass: boolean;
  anim: boolean;
  tierIconSvg?: string | null;
}): string {
  const { problem, width, height, maxTags, theme, lang, glass, anim, tierIconSvg } = opts;

  const accent = accentForLevel(problem.level);
  const palette = paletteFor(theme, accent);

  const unit = Math.min(width, height);
  const radius = Math.round(unit * 0.10);
  const outer = Math.round(unit * 0.10);

  const panelX = outer;
  const panelY = outer;
  const panelW = width - outer * 2;
  const panelH = height - outer * 2;

  const pad = Math.round(panelH * 0.14);
  const contentX = panelX + pad;
  const contentY = panelY + pad;
  const contentW = panelW - pad * 2;
  const contentH = panelH - pad * 2;

  const pillFont = Math.max(11, Math.min(18, Math.round(panelH * 0.12)));
  const pillPadX = Math.round(pillFont * 0.75);
  const pillPadY = Math.round(pillFont * 0.44);
  const pillGapX = Math.round(pillFont * 0.62);
  const pillGapY = Math.round(pillFont * 0.55);

  const tagLines = height >= 260 ? 3 : 2;
  const pillH = pillFont + pillPadY * 2;
  const tagsAreaH = tagLines * pillH + (tagLines - 1) * pillGapY;

  const gapTopToTags = Math.round(panelH * 0.10);
  const topAreaH = Math.max(60, contentH - tagsAreaH - gapTopToTags);

  const tagsAreaX = contentX;
  const tagsAreaY = contentY + topAreaH + gapTopToTags;
  const tagsAreaW = contentW;

  const iconSize = Math.max(38, Math.min(Math.round(topAreaH * 0.78), Math.round(panelH * 0.50)));
  const iconX = contentX;
  const iconY = contentY + Math.round((topAreaH - iconSize) / 2);

  const gapIconText = Math.round(panelH * 0.10);
  const textX = iconX + iconSize + gapIconText;
  const textW = Math.max(80, contentX + contentW - textX);

  const idFont = Math.max(12, Math.min(20, Math.round(panelH * 0.14)));
  const idY = contentY + idFont;

  const titleMaxLines = height >= 280 ? 3 : 2;
  const titleBase = Math.max(16, Math.min(44, Math.round(panelH * 0.30)));
  const titleMin = Math.max(14, Math.min(26, Math.round(panelH * 0.20)));

  const idToTitleGap = Math.round(idFont * 0.55);
  const availableTitleH = Math.max(18, topAreaH - (idFont + idToTitleGap));

  const idText = `#${problem.problemId}`;
  const titleText = getProblemTitle(problem, lang);

  const titleLayout = layoutTitle({
    title: titleText,
    maxWidth: textW,
    maxLines: titleMaxLines,
    baseFont: titleBase,
    minFont: titleMin,
    availableHeight: availableTitleH,
  });

  const titleLineH = Math.round(titleLayout.fontSize * 1.16);
  const titleStartY = idY + idToTitleGap + titleLayout.fontSize;

  const tierUrl = `https://static.solved.ac/tier_small/${problem.level}.svg`;
  const tierHref = tierIconSvg
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(tierIconSvg)}`
    : tierUrl;

  const tagTexts = (problem.tags ?? [])
    .filter((t) => !t.isMeta)
    .map((t) => pickDisplayName(t.displayNames, lang))
    .filter(Boolean);

  const pillsLayout = layoutPills({
    texts: tagTexts.length ? tagTexts : [lang === "ko" ? "태그 없음" : "No tags"],
    maxConsider: maxTags,
    areaX: tagsAreaX,
    areaY: tagsAreaY,
    areaW: tagsAreaW,
    maxLines: tagLines,
    fontSize: pillFont,
    padX: pillPadX,
    padY: pillPadY,
    gapX: pillGapX,
    gapY: pillGapY,
    maxPillW: Math.round(tagsAreaW * 0.46),
  });

  const aria = escapeXml(`BOJ ${idText} ${titleText}`);

  const panelOpacity = glass
    ? Math.max(0.18, palette.panelFillOpacity - 0.06)
    : palette.panelFillOpacity;

  const panelStrokeOpacity = glass
    ? Math.min(0.22, palette.panelStrokeOpacity + 0.05)
    : palette.panelStrokeOpacity;

  const defsGlass = glass
    ? `
    <linearGradient id="panelHi" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="${theme === "light" ? 0.55 : 0.18}" />
      <stop offset="55%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>`
    : "";

  const fontFamily =
    "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple SD Gothic Neo, Noto Sans KR, 'Malgun Gothic'";

  // 등장 애니메이션
  const aPanel = anim
    ? `<animate attributeName="opacity" from="0" to="1" dur="0.35s" begin="0s" fill="freeze" />
      <animateTransform attributeName="transform" type="translate" from="0 10" to="0 0" dur="0.45s" begin="0s" fill="freeze" />`
    : "";

  const aIcon = anim
    ? `<animate attributeName="opacity" from="0" to="1" dur="0.30s" begin="0.12s" fill="freeze" />
      <animate attributeName="y" from="${iconY + 6}" to="${iconY}" dur="0.40s" begin="0.12s" fill="freeze" />`
    : "";

  const aId = anim
    ? `<animate attributeName="opacity" from="0" to="1" dur="0.30s" begin="0.18s" fill="freeze" />`
    : "";

  const aTitle = (delay: number) =>
    anim
      ? `<animate attributeName="opacity" from="0" to="1" dur="0.33s" begin="${delay.toFixed(2)}s" fill="freeze" />`
      : "";

  const aPill = (i: number) =>
    anim && i < 18
      ? `<animate attributeName="opacity" from="0" to="1" dur="0.26s" begin="${(0.30 + i * 0.03).toFixed(
          2
        )}s" fill="freeze" />`
      : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
  width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"
  role="img" aria-label="${aria}">
  <defs>
    <clipPath id="clip">
      <rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" />
    </clipPath>

    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette.bg0}" />
      <stop offset="100%" stop-color="${palette.bg1}" />
    </linearGradient>

    <radialGradient id="glow" cx="0.78" cy="0.22" r="0.95">
      <stop offset="0%" stop-color="${palette.glow}" stop-opacity="${theme === "light" ? 0.22 : 0.25}" />
      <stop offset="100%" stop-color="${palette.glow}" stop-opacity="0" />
    </radialGradient>

    <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.3" fill="${theme === "light" ? "#0f172a" : "#ffffff"}" opacity="${
        theme === "light" ? 0.08 : 0.14
      }" />
    </pattern>

    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000000" flood-opacity="${
        theme === "light" ? 0.18 : 0.35
      }" />
    </filter>

    ${defsGlass}
  </defs>

  <g clip-path="url(#clip)">
    <!-- Background -->
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#bg)" />
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#glow)" />
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#dots)" />

    <!-- Panel (appears first) -->
    <g filter="url(#shadow)" opacity="${anim ? 0 : 1}">
      ${aPanel}
      <rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}"
        rx="${Math.round(radius * 0.76)}"
        fill="${palette.panelFill}" fill-opacity="${panelOpacity}"
        stroke="${palette.panelStroke}" stroke-opacity="${panelStrokeOpacity}"
        stroke-width="1"
      />
      ${
        glass
          ? `<rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}"
              rx="${Math.round(radius * 0.76)}"
              fill="url(#panelHi)" opacity="${theme === "light" ? 0.55 : 0.40}"
            />`
          : ""
      }
    </g>

    <!-- Tier Icon -->
    <image href="${tierHref}" x="${iconX}" y="${iconY}" width="${iconSize}" height="${iconSize}"
      opacity="${anim ? 0 : 1}">
      ${aIcon}
    </image>

    <!-- Problem Id -->
    <text x="${textX}" y="${idY}"
      fill="${escapeXml(palette.muted)}"
      font-size="${idFont}"
      font-family="${escapeXml(fontFamily)}"
      font-weight="800"
      opacity="${anim ? 0 : 1}"
    >${escapeXml(idText)}${aId}</text>

    <!-- Title lines -->
    ${titleLayout.lines
      .map((line, idx) => {
        const y = titleStartY + idx * titleLineH;
        const delay = 0.24 + idx * 0.05;
        return `<text x="${textX}" y="${y}"
          fill="${palette.text}"
          font-size="${titleLayout.fontSize}"
          font-family="${escapeXml(fontFamily)}"
          font-weight="900"
          opacity="${anim ? 0 : 1}"
        >${escapeXml(line)}${aTitle(delay)}</text>`;
      })
      .join("\n")}

    <!-- Tag pills -->
    ${pillsLayout.pills
      .map((p, idx) => {
        const rx = Math.round(p.h / 2);
        const ty = p.y + p.h / 2;
        return `<g opacity="${anim ? 0 : 1}">
          ${aPill(idx)}
          <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${rx}"
            fill="${palette.pillFill}" fill-opacity="${palette.pillFillOpacity}"
            stroke="${palette.pillStroke}" stroke-opacity="${palette.pillStrokeOpacity}"
            stroke-width="1"
          />
          <text x="${p.x + Math.round(p.w / 2)}" y="${ty}"
            text-anchor="middle"
            dominant-baseline="middle"
            fill="${palette.pillText}"
            font-size="${pillFont}"
            font-family="${escapeXml(fontFamily)}"
            font-weight="800"
          >${escapeXml(p.text)}</text>
        </g>`;
      })
      .join("\n")}
  </g>
</svg>`;
}

export function makeErrorSvg(opts: {
  width: number;
  height: number;
  message: string;
  theme?: BannerThemeName;
}): string {
  const { width, height, message, theme = "dark" } = opts;
  const unit = Math.min(width, height);
  const radius = Math.round(unit * 0.10);
  const safeMsg = escapeXml(message);

  const bg0 = theme === "light" ? "#f6f7fb" : "#0b0d10";
  const bg1 = theme === "light" ? "#e9eef8" : "#111827";
  const text = theme === "light" ? "#0f172a" : "#ffffff";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="error">
  <defs>
    <clipPath id="clip">
      <rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" />
    </clipPath>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg0}"/>
      <stop offset="100%" stop-color="${bg1}"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#clip)">
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#bg)"/>
    <text x="${Math.round(width * 0.06)}" y="${Math.round(height * 0.58)}"
      fill="${text}"
      font-size="${Math.round(height * 0.16)}"
      font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple SD Gothic Neo, Noto Sans KR, 'Malgun Gothic'"
      font-weight="900"
    >${safeMsg}</text>
  </g>
</svg>`;
}

export const BannerUtils = { clampInt, clampEnum };
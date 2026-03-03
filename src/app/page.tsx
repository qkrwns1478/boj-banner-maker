"use client";

import { useMemo, useState } from "react";

type Theme = "auto" | "dark" | "light" | "mono";
type Lang = "ko" | "en";

export default function Home() {
  const NEXT_PUBLIC_DOMAIN_NAME = process.env.NEXT_PUBLIC_DOMAIN_NAME;
  const [problemId, setProblemId] = useState("1000");

  const [w, setW] = useState(900);
  const [h, setH] = useState(220);
  const [tags, setTags] = useState(18);

  const [theme, setTheme] = useState<Theme>("auto");
  const [lang, setLang] = useState<Lang>("ko");
  const [glass, setGlass] = useState(true);
  const [anim, setAnim] = useState(true);

  const previewUrl = useMemo(() => {
    const safeId = encodeURIComponent((problemId.trim() || "1000").replace(/\.svg$/i, ""));
    const params = new URLSearchParams();
    params.set("w", String(w));
    params.set("h", String(h));
    params.set("tags", String(tags));
    params.set("theme", theme);
    params.set("lang", lang);
    if (glass) params.set("glass", "1");
    if (!anim) params.set("anim", "0");

    return `/api/banner/${safeId}.svg?${params.toString()}`;
  }, [problemId, w, h, tags, theme, lang, glass, anim]);

  const boxStyle: React.CSSProperties = {
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.04)",
    padding: 14,
  };

  const labelStyle: React.CSSProperties = { fontWeight: 800, opacity: 0.9, fontSize: 13 };

  const inputStyle: React.CSSProperties = {
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid rgba(255,255,255,0.14)",
    background: "rgba(255,255,255,0.06)",
    color: "#e8eaed",
    outline: "none",
    width: "100%",
  };

  const selectStyle = inputStyle;

  const optionStyle: React.CSSProperties = {
    color: "#000"
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: 24,
        background: "#0b0d10",
        color: "#e8eaed",
        fontFamily:
          "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple SD Gothic Neo, Noto Sans KR, 'Malgun Gothic'",
      }}
    >
      <div style={{ maxWidth: 1050, margin: "0 auto" }}>
        <h1 style={{ fontSize: 22, fontWeight: 900, marginBottom: 10 }}>
          백준 문제 배너 SVG 생성기
        </h1>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
          <div style={boxStyle}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <div style={labelStyle}>문제 번호</div>
                <input value={problemId} onChange={(e) => setProblemId(e.target.value)} style={inputStyle} placeholder="예: 1000" />
              </div>

              <div>
                <div style={labelStyle}>태그 최대 개수</div>
                <input
                  type="number"
                  value={tags}
                  onChange={(e) => setTags(Number(e.target.value))}
                  min={0}
                  max={80}
                  style={inputStyle}
                />
              </div>

              <div>
                <div style={labelStyle}>가로(w)</div>
                <input
                  type="number"
                  value={w}
                  onChange={(e) => setW(Number(e.target.value))}
                  min={420}
                  max={1600}
                  style={inputStyle}
                />
              </div>

              <div>
                <div style={labelStyle}>세로(h)</div>
                <input
                  type="number"
                  value={h}
                  onChange={(e) => setH(Number(e.target.value))}
                  min={140}
                  max={600}
                  style={inputStyle}
                />
              </div>
            </div>
          </div>

          <div style={boxStyle}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <div style={labelStyle}>theme</div>
                <select value={theme} onChange={(e) => setTheme(e.target.value as Theme)} style={selectStyle}>
                  <option style={optionStyle} value="auto">auto</option>
                  <option style={optionStyle} value="dark">dark</option>
                  <option style={optionStyle} value="light">light</option>
                  <option style={optionStyle} value="mono">mono</option>
                </select>
              </div>

              <div>
                <div style={labelStyle}>lang</div>
                <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} style={selectStyle}>
                  <option style={optionStyle} value="ko">ko</option>
                  <option style={optionStyle} value="en">en</option>
                </select>
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, opacity: 0.9 }}>
                <input type="checkbox" checked={glass} onChange={(e) => setGlass(e.target.checked)} />
                글래스모피즘
              </label>

              <label style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, opacity: 0.9 }}>
                <input type="checkbox" checked={anim} onChange={(e) => setAnim(e.target.checked)} />
                등장 애니메이션
              </label>

              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  textAlign: "center",
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "rgba(255,255,255,0.10)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  color: "#e8eaed",
                  textDecoration: "none",
                  fontWeight: 900,
                }}
              >
                SVG 새 탭으로 열기
              </a>
            </div>
          </div>
        </div>

        <div style={boxStyle}>
          <div style={{ fontWeight: 900, marginBottom: 10 }}>미리보기</div>
          <img src={previewUrl} alt={`BOJ ${problemId}`} style={{ width: "100%", height: "auto", display: "block", borderRadius: 16 }} />
        </div>

        <div style={{ ...boxStyle, marginTop: 14 }}>
          <div style={{ fontWeight: 900, marginBottom: 10 }}>사용 URL</div>
          <pre
            style={{
              margin: 0,
              padding: 14,
              borderRadius: 12,
              background: "rgba(0,0,0,0.35)",
              border: "1px solid rgba(255,255,255,0.10)",
              overflowX: "auto",
              color: "#d7dbe0",
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
              wordBreak: "break-all",
            }}
          >
{`예시:
${NEXT_PUBLIC_DOMAIN_NAME}${previewUrl}

README.md:
![BOJ ${problemId}](${NEXT_PUBLIC_DOMAIN_NAME}${previewUrl})`}
          </pre>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useMemo, useState } from "react";

export default function Home() {
  const [problemId, setProblemId] = useState("1000");

  const previewUrl = useMemo(() => {
    const safe = encodeURIComponent(problemId.trim() || "1000");
    return `/api/banner/${safe}.svg?w=900&h=220&tags=8&embed=1`;
  }, [problemId]);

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
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 14 }}>
          백준 문제 배너 SVG 생성기
        </h1>

        <div
          style={{
            display: "flex",
            gap: 12,
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <label style={{ fontWeight: 700, opacity: 0.9 }}>문제 번호</label>
          <input
            value={problemId}
            onChange={(e) => setProblemId(e.target.value)}
            placeholder="예: 1000"
            style={{
              width: 180,
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.14)",
              background: "rgba(255,255,255,0.06)",
              color: "#e8eaed",
              outline: "none",
            }}
          />
          <a
            href={previewUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              marginLeft: "auto",
              padding: "10px 12px",
              borderRadius: 10,
              background: "rgba(255,255,255,0.10)",
              border: "1px solid rgba(255,255,255,0.14)",
              color: "#e8eaed",
              textDecoration: "none",
              fontWeight: 800,
            }}
          >
            SVG 새 탭으로 열기
          </a>
        </div>

        <div
          style={{
            borderRadius: 18,
            padding: 14,
            border: "1px solid rgba(255,255,255,0.10)",
            background: "rgba(255,255,255,0.04)",
          }}
        >
          <img
            src={previewUrl}
            alt={`BOJ ${problemId}`}
            style={{
              width: "100%",
              height: "auto",
              display: "block",
              borderRadius: 16,
            }}
          />
        </div>

        <pre
          style={{
            marginTop: 10,
            padding: 14,
            borderRadius: 14,
            background: "rgba(0,0,0,0.35)",
            border: "1px solid rgba(255,255,255,0.10)",
            overflowX: "auto",
            color: "#d7dbe0",
          }}
        >{`예시)
http://localhost:3000/api/banner/${problemId}.svg?w=900&h=220&tags=8&embed=1

README.md:
![BOJ ${problemId}](http://localhost:3000/api/banner/${problemId}.svg?w=900&h=220&tags=8&embed=1)`}</pre>
      </div>
    </main>
  );
}

import type { NextRequest } from "next/server";
import { fetchSolvedAcProblem } from "@/lib/solvedac";
import { makeBannerSvg, makeErrorSvg, BannerUtils } from "@/lib/banner";

export const runtime = "nodejs";

type Ctx = {
  params: Promise<{ problemId: string }> | { problemId: string };
};

export async function GET(req: NextRequest, ctx: Ctx) {
  const { problemId: rawParam } = await ctx.params;

  const cleaned = (rawParam ?? "").replace(/\.svg$/i, "").trim();

  const digits = cleaned.match(/\d+/)?.[0] ?? "";
  const problemId = Number.parseInt(digits, 10);

  const width = BannerUtils.clampInt(req.nextUrl.searchParams.get("w"), 900, 420, 1600);
  const height = BannerUtils.clampInt(req.nextUrl.searchParams.get("h"), 220, 140, 600);
  const maxTags = BannerUtils.clampInt(req.nextUrl.searchParams.get("tags"), 8, 0, 30);
  const embed = req.nextUrl.searchParams.get("embed") === "1";

  const headers = {
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    "Access-Control-Allow-Origin": "*",
  };

  if (!Number.isFinite(problemId) || problemId <= 0) {
    return new Response(
      makeErrorSvg({ width, height, message: "잘못된 문제 번호입니다." }),
      { status: 400, headers }
    );
  }

  try {
    const problem = await fetchSolvedAcProblem(problemId);

    let tierIconSvg: string | null = null;
    if (embed) {
      const tierUrl = `https://static.solved.ac/tier_small/${problem.level}.svg`;
      const tierRes = await fetch(tierUrl, { next: { revalidate: 60 * 60 * 24 } });
      if (tierRes.ok) tierIconSvg = await tierRes.text();
    }

    const svg = makeBannerSvg({
      problem,
      width,
      height,
      maxTags,
      tierIconSvg,
    });

    return new Response(svg, { status: 200, headers });
  } catch {
    return new Response(
      makeErrorSvg({ width, height, message: "문제 정보를 가져오지 못했어요." }),
      { status: 502, headers }
    );
  }
}
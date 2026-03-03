export type SolvedAcTagDisplayName = {
  language: string;
  name: string;
  short: string;
};

export type SolvedAcTag = {
  key: string;
  isMeta: boolean;
  bojTagId?: number;
  problemCount?: number;
  displayNames: SolvedAcTagDisplayName[];
};

export type SolvedAcProblemTitle = {
  language: string;
  title: string;
};

export type SolvedAcProblem = {
  problemId: number;
  titleKo: string;
  titles?: SolvedAcProblemTitle[];
  level: number;
  tags: SolvedAcTag[];
};

export async function fetchSolvedAcProblem(problemId: number): Promise<SolvedAcProblem> {
  const url = `https://solved.ac/api/v3/problem/show?problemId=${problemId}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 60 * 60 },
  });

  if (!res.ok) {
    const msg = await res.text().catch(() => "");
    throw new Error(`solved.ac problem/show failed: ${res.status} ${msg.slice(0, 200)}`);
  }

  return (await res.json()) as SolvedAcProblem;
}
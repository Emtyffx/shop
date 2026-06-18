import { NextRequest } from "next/server";

type Pattern = string | RegExp;

export function createRouteMatcher(patterns: Pattern[]) {
  const source = patterns
    .map((p) => {
      if (p instanceof RegExp) return p.source;

      return p
        .replace(/\//g, "\\/")
        .replace(/\(\.\*\)/g, ".*")
        .replace(/^/, "^")
        .replace(/$/, "$");
    })
    .join("|");

  const finalRegex = new RegExp(`(?:${source})`);

  return (req: Request | NextRequest) => {
    const { pathname } = new URL(req.url);
    return finalRegex.test(pathname);
  };
}

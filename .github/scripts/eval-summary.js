// Writes a markdown summary of a `claude plugin eval --json` result file.
// Usage: node eval-summary.js eval-results.json [threshold] >> "$GITHUB_STEP_SUMMARY"
const fs = require("fs");

const [file, thresholdArg] = process.argv.slice(2);
const threshold = Number(thresholdArg ?? 0.75);
const result = JSON.parse(fs.readFileSync(file, "utf8"));
const agg = result.aggregates;
const lines = [];

lines.push(`## Eval suite: ${agg.casesPassed} of ${agg.casesTotal} cases at or above ${threshold}`);
lines.push("");
lines.push(`Overall score ${agg.overallScore.toFixed(2)}, pass rate ${agg.overallPassRate.toFixed(2)}, ` +
  `cost $${result.costUsd.toFixed(2)}, ${Math.round(result.durationSeconds / 60)} min, ` +
  `Claude Code ${result.claudeVersion}${result.partial ? ", PARTIAL RESULT" : ""}.`);
lines.push("");

const runsPerCase = Math.max(...result.cases.map((c) => c.arms.with.length));
const header = ["Case", "Score", ...Array.from({ length: runsPerCase }, (_, i) => `Run ${i + 1}`)];
lines.push(`| ${header.join(" | ")} |`);
lines.push(`|${header.map(() => "---").join("|")}|`);

const below = [];
for (const c of result.cases) {
  const score = c.aggregates.score;
  if (score < threshold) below.push(c.name);
  const cells = c.arms.with.map((r) => {
    if (r.error) return `error: ${String(r.error).slice(0, 40)}`;
    const failed = r.graders.filter((g) => !g.passed).map((g) => g.name);
    return failed.length ? failed.join(", ") : "ok";
  });
  while (cells.length < runsPerCase) cells.push("");
  const mark = score < threshold ? "**" : "";
  lines.push(`| ${mark}${c.name}${mark} | ${mark}${score.toFixed(2)}${mark} | ${cells.join(" | ")} |`);
}
lines.push("");
lines.push(below.length
  ? `Below threshold: ${below.join(", ")}.`
  : "No case below threshold.");
lines.push("");
lines.push("Each run cell lists the graders that failed in that run. The full report, with prompts and replies, is the `eval-report` artifact of this run.");
process.stdout.write(lines.join("\n") + "\n");

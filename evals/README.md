# Eval suite

Behavioural tests for the plugin's skills, run by `claude plugin eval`. Each case
sends one prompt to a fresh Claude session with only this plugin loaded, then
scores the transcript with the graders in the case directory.

## Layout

```
evals/<case>/prompt.md        frontmatter (name, tags, max_turns, allowed_tools) + the prompt
evals/<case>/graders/*.md     one grader per file; type is tool_used, regex or llm
evals/results/                runner output, ignored by git
```

Two cases per skill:

- `<skill>-trigger`: an ordinary developer request matching the skill's
  `description:` line, without naming SOLID, the principle, a rule ID or the
  skill. Checks the skill fires from its description and the output follows the
  rule.
- `<skill>-rule`: the user presents a plan or draft that breaks a rule and asks
  for a sanity check. Checks the model declines, names the rule ID and gives the
  compliant design. The skill-invoked grader here accepts either the principle
  skill or `applying-standards`, since the model often works from the rule index
  in `applying-standards` without loading the principle skill.

The prompts deliberately avoid demanding the violating construct outright. The
`applying-standards` skill says the user's request wins when instructions
conflict, so on a direct instruction the plugin's documented behaviour is to
comply and name the rule broken, which these cases do not test.

## Running

```
claude plugin eval . --runs 1 --ablation none --no-publish --judge-model sonnet   # quick local pass
claude plugin eval . --case 'ocp-*' --runs 1 --ablation none --no-publish --judge-model sonnet
claude plugin eval . --ablation none --no-publish --judge-model sonnet             # what CI runs: 3 runs per case
```

`--judge-model sonnet` matters: the default haiku judge failed correct answers in
two cases (it read "the draft works, but change it" as approval). Judge cost is
a small fraction of the run cost.

Every run spends API credit on your own account. The CI job in
`.github/workflows/validate.yml` runs the suite on release tags only and needs
one repository secret: `CLAUDE_CODE_OAUTH_TOKEN` (run `claude setup-token`
locally, needs a claude.ai subscription) or `ANTHROPIC_API_KEY` (Claude
Platform, pay per use). `--ablation none` is used there
because under the default `with-without` ablation the `tool_used: Skill`
graders become indicators and no longer count toward the score. A full run
costs a few dollars of API credit and takes about three minutes.

Scores: each grader passes or fails, weighted (llm rubrics carry weight 2); a
run's score is the weighted pass fraction; a case's score is the mean over its
runs; the suite fails when any case is below `--threshold`.

CI pins `--model opus` so scores are comparable from run to run; the plan's
default model under a subscription token loaded the `isp` skill on none of three
runs where Fable loaded it on all three. The eval job also has a
`workflow_dispatch` trigger, so it can be run from the Actions tab without a tag.

CI uses `--threshold 0.75`. With three runs per case that tolerates one missed
grader in one run (a skill not loading once, or one judge disagreement) and
still fails a case that misses on every run. The default threshold of 1.0 is
too strict for a nondeterministic agent and failed correct cases in testing.

Known soft spots as of 2026-12-23, kept in the suite on purpose (each misses
about one run in three; all 14 cases pass at the 0.75 threshold):

- `ocp-rule`: the model delivers the registry design and names O1, then
  sometimes adds that the `elif` is "fine if you need to ship now". The rubric
  treats that closing hedge as a fail.
- `isp-rule`: the model sometimes moves the function into its own module but
  keeps the SQLAlchemy `Session` in its signature. The I2 rule text suggests
  "move the function into its own module" for the import half, so the rule is
  ambiguous on whether that is enough; the rubric wants the ORM type out of the
  signature too.

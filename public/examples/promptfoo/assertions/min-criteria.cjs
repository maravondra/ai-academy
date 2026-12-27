/** Passes when the ticket has at least two checkbox acceptance criteria. */
module.exports = (output) => {
  const section = String(output).split(/^## Acceptance Criteria\s*$/m)[1]?.split(/^## /m)[0] ?? '';
  const count = (section.match(/^- \[[ x]\] \S/gm) ?? []).length;
  return {
    pass: count >= 2,
    score: Math.min(count / 2, 1),
    reason: `Found ${count} acceptance criteria, at least 2 are required.`,
  };
};

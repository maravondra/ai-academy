import { validateContent } from '../src/utils/content-files.ts';

const { content, problems } = validateContent();
for (const problem of problems) console.error(`✗ ${problem}`);
if (problems.length) {
  console.error(`\nContent is invalid. Problems: ${problems.length}`);
  process.exit(1);
}
console.log(
  `✓ Content is valid: ${content.courses.length} courses, ${content.modules.length} modules, ` +
    `${content.lessons.length} lessons, ${content.glossary?.length ?? 0} glossary terms.`,
);

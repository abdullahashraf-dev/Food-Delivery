const fs = require('fs');
const path = require('path');

const ROOTS = ['src/repositories', 'src/services'];
const NAMED_TYPE = /^\s*(export\s+)?(type|interface)\s+\w/;

const violations = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }
    if (!entry.name.endsWith('.ts')) {
      continue;
    }
    scan(fullPath);
  }
}

function scan(filePath) {
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('import ') || trimmed.startsWith('//')) {
      return;
    }
    if (!NAMED_TYPE.test(line)) {
      return;
    }
    violations.push({ filePath, line: index + 1, text: trimmed });
  });
}

for (const root of ROOTS) {
  const absolute = path.join(process.cwd(), root);
  if (fs.existsSync(absolute)) {
    walk(absolute);
  }
}

if (violations.length === 0) {
  process.exit(0);
}

console.error('');
for (const violation of violations) {
  console.error(`  error types-live-in-module-folder: ${violation.filePath}:${violation.line}`);
  console.error(`      ${violation.text}`);
  console.error(
    '      Named types and interfaces belong in src/types/<module>/, not in repositories or services.',
  );
}
console.error('');
console.error(
  `x ${violations.length} dependency violations (${violations.length} errors, 0 warnings). types-live-in-module-folder`,
);
console.error('');
process.exit(1);

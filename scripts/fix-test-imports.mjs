import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, dirname, relative } from 'node:path';

const root = 'dist-test';

const files = await readdir(root, { withFileTypes: true, recursive: true });
const jsFiles = files
  .filter((f) => f.isFile() && f.name.endsWith('.js'))
  .map((f) => join(f.parentPath || root, f.name));

let rewritten = 0;

for (const file of jsFiles) {
  let src = await readFile(file, 'utf8');
  const original = src;
  const fileDir = dirname(file);

  // Rewrite @/ imports to relative paths with .js extension
  // Matches: from '@/something' or from "@/something"
  src = src.replace(
    /from\s+['"]@\/([^'"]+)['"]/g,
    (_match, modPath) => {
      const target = join(root, modPath);
      const rel = relative(fileDir, target);
      return `from '${rel}.js'`;
    },
  );

  // Add .js extension to relative imports that lack it
  // Matches: from './something' or from '../something' (no .js)
  src = src.replace(
    /from\s+['"](\.{1,2}\/[^'"]+)['"]/g,
    (match, modPath) => {
      if (modPath.endsWith('.js')) return match;
      return `from '${modPath}.js'`;
    },
  );

  if (src !== original) {
    await writeFile(file, src);
    console.log('rewrote imports in', file);
    rewritten++;
  }
}

console.log(`${rewritten} file(s) rewritten`);

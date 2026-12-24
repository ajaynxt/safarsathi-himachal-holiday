// Responsive sources are written while pages are rendered (src/ui.tsx). This step only confirms that.
import fs from 'node:fs/promises';
const html = await fs.readFile('dist/index.html', 'utf8');
if (!html.includes('srcset="/images/optimized/')) { console.error('Responsive photos are missing. Run scripts/optimize-images.mjs before the build.'); process.exit(1); }
console.log('Pages use responsive WebP photos.');

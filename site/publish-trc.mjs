// Run after next build. Keep the existing Next export for deep links and articles.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';

const files = [
  "about.html",
  "blog.html",
  "faq.html",
  "guide-72-hour-test-loop-marketing-growth.html",
  "guide-ai-content-workflow-design.html",
  "guide-growth-experiment-framework-scale.html",
  "guide-n8n-automation-b2b-growth.html",
  "guide-n8n-workflow-templates-ai-automation.html",
  "guide-welcome-to-the-ready-consult-blog.html",
  "how-it-works.html",
  "index.html",
  "mobile.css",
  "mobile.js",
  "pricing.html",
  "services.html",
  "site.css",
  "site.js",
  "tour.css",
  "visuals.css",
  "work/3.jpg",
  "work/3.mp4",
  "work/7.jpg",
  "work/7.mp4",
  "work/8.jpg",
  "work/8.mp4",
  "work/christina.jpg",
  "work/cusco-search.mp4",
  "work/cusco.png",
  "work/jamil.jpg",
  "work/maps.jpg",
  "work/maps.mp4",
  "work/peru.jpg",
  "work/peru.mp4",
  "work/plumber.mp4",
  "work/plumber.png",
  "work/portrait.jpg",
  "work/portrait.mp4",
  "work/search.mp4"
];
let sitemap = readFileSync('out/sitemap.xml', 'utf8');
if (!sitemap.includes('</urlset>')) throw Error('Invalid sitemap');
for (const file of files) {
  const target = 'out/' + file;
  mkdirSync(dirname(target), {recursive:true});
  copyFileSync(new URL(basename(file), import.meta.url), target);
  if (!file.endsWith('.html') || file === 'index.html') continue;
  const url = 'https://www.thereadyconsult.com/' + basename(file, '.html');
  if (!sitemap.includes('<loc>' + url + '</loc>')) {
    sitemap = sitemap.replace('</urlset>', '<url><loc>' + url + '</loc></url>\n</urlset>');
  }
}
writeFileSync('out/sitemap.xml', sitemap);
console.log('Published', files.length, 'TRC files to out');

// "npm run build" bittikten sonra otomatik çalışır (package.json > postbuild).
// out/index.html'deki <meta name="site-motoru:adres"> (site.config.ts > seo.siteAdresi) değerini
// okuyup out/sitemap.xml ve out/robots.txt üretir. siteAdresi yoksa (ör. Netlify demosu)
// sitemap üretilmez, robots.txt yalnızca /panel/'i kapatır.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const kok = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(kok, process.argv[2] || "out");
const anaSayfa = join(out, "index.html");

if (!existsSync(anaSayfa)) {
  console.log("seo-dosyalari: out/index.html yok, atlandı.");
  process.exit(0);
}

const html = readFileSync(anaSayfa, "utf8");
const meta = html.match(/<meta[^>]+name="site-motoru:adres"[^>]+content="([^"]+)"/) ||
  html.match(/<meta[^>]+content="([^"]+)"[^>]+name="site-motoru:adres"/);
const adres = meta ? meta[1].replace(/&amp;/g, "&").replace(/\/+$/, "") : "";
// alt klasöre kurulum (NEXT_PUBLIC_BASE_PATH): Next varlık yollarının önündeki kısım
const altKlasor = (html.match(/(?:src|href)="([^"]*?)\/_next\//) || [, ""])[1].replace(/^https?:\/\/[^/]+/, "");

const sayfalar = ["/", "/randevu/", "/kvkk/"].filter((s) => existsSync(join(out, s, "index.html")));
const bugun = new Date().toISOString().slice(0, 10);
const kac = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

let robots = `User-agent: *\nAllow: /\nDisallow: ${altKlasor}/panel/\n`;
// Demo kurulum (sayfada noindex var): tüm siteyi arama motorlarına kapat
const demoMu = /<meta[^>]+name="robots"[^>]+noindex/.test(html);

if (demoMu) {
  robots = `User-agent: *\nDisallow: /\n`;
  console.log("seo-dosyalari: demo kurulum; robots.txt tüm siteyi kapatıyor (noindex).");
} else if (/^https?:\/\/[^/\s]+/i.test(adres)) {
  const taban = adres + altKlasor;
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    sayfalar
      .map((s) => `  <url><loc>${kac(taban + s)}</loc><lastmod>${bugun}</lastmod>${s === "/" ? "<priority>1.0</priority>" : ""}</url>`)
      .join("\n") +
    `\n</urlset>\n`;
  writeFileSync(join(out, "sitemap.xml"), xml);
  robots += `\nSitemap: ${taban}/sitemap.xml\n`;
  console.log(`seo-dosyalari: sitemap.xml (${sayfalar.length} sayfa) ve robots.txt yazıldı → ${taban}`);
} else {
  console.log("seo-dosyalari: seo.siteAdresi yok; sitemap.xml üretilmedi, robots.txt yalnızca /panel/'i kapatıyor.");
}
writeFileSync(join(out, "robots.txt"), robots);

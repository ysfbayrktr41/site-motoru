// Kullanım:  npm run ornek -- berber
// ornekler/<kategori>.ts dosyasını site.config.ts olarak kopyalar.
// Mevcut site.config.ts bir örnekle aynı değilse önce yedeğini alır.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { temaSec } from "./tema-sec.mjs";

const kok = join(dirname(fileURLToPath(import.meta.url)), "..");
const ad = (process.argv[2] || "").trim();
const ornekler = readdirSync(join(kok, "ornekler")).filter((f) => f.endsWith(".ts")).map((f) => f.slice(0, -3));

if (!ad || !ornekler.includes(ad)) {
  console.log("Kullanım: npm run ornek -- <kategori>\nSeçenekler: " + ornekler.join(", "));
  process.exit(ad ? 1 : 0);
}

const hedef = join(kok, "site.config.ts");
const duzelt = (s) => s.replace('from "../src/tipler"', 'from "./src/tipler"');

if (existsSync(hedef)) {
  const simdiki = readFileSync(hedef, "utf8");
  const ornekMi = ornekler.some((o) => duzelt(readFileSync(join(kok, "ornekler", o + ".ts"), "utf8")) === simdiki);
  if (!ornekMi) {
    const yedek = join(kok, `site.config.yedek-${new Date().toISOString().replace(/[:.]/g, "-")}.ts.txt`);
    writeFileSync(yedek, simdiki);
    console.log("Mevcut site.config.ts yedeklendi: " + yedek);
  }
}

writeFileSync(hedef, duzelt(readFileSync(join(kok, "ornekler", ad + ".ts"), "utf8")));
temaSec();
console.log(`site.config.ts artık "${ad}" örneği. Şimdi: npm run dev  (veya npm run build)`);

// site.config.ts'deki kategoriye göre src/temalar/secili.tsx dosyasını yazar.
// Böylece sitenin JavaScript'ine 12 temadan yalnızca biri girer.
// npm run dev / npm run build bunu kendiliğinden çalıştırır (predev / prebuild).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const kok = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOSYA = {
  kuafor: "Kuafor", berber: "Berber", kafe: "Kafe", restoran: "Restoran", pastane: "Pastane", firin: "Pastane",
  emlak: "Emlak", terzi: "Terzi", cicekci: "Cicekci", fotografci: "Fotografci", dis: "DisKlinigi", veteriner: "Veteriner",
};

export function temaSec(configYolu = join(kok, "site.config.ts")) {
  const metin = readFileSync(configYolu, "utf8");
  const m = metin.match(/\bkategori\s*:\s*["'`]([a-z]+)["'`]/);
  if (!m || !DOSYA[m[1]]) throw new Error(`tema-sec: ${configYolu} içinde geçerli bir kategori bulunamadı.`);
  const k = m[1];
  const govde =
    k === "firin"
      ? `import Pastane from "./Pastane";\n\nexport default function Firin() {\n  return <Pastane firin />;\n}\n`
      : `export { default } from "./${DOSYA[k]}";\n`;
  const icerik =
    `// OTOMATİK ÜRETİLİR: scripts/tema-sec.mjs (npm run dev / build öncesi). Elle değiştirmeyin.\n` +
    `export const SECILI_KATEGORI = "${k}";\n` + govde;
  const hedef = join(kok, "src", "temalar", "secili.tsx");
  if (!existsSync(hedef) || readFileSync(hedef, "utf8") !== icerik) writeFileSync(hedef, icerik);
  return k;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  console.log("tema-sec: " + temaSec());
}

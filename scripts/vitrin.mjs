// Herkese açık vitrin demosu:  node scripts/vitrin.mjs [kök yol] [çıktı klasörü]
// Örnek işletmeleri tek tek derler, vitrin/ içindeki giriş sayfasıyla aynı klasörde toplar.
// Supabase anahtarları bilerek boşaltılır: demo hiçbir gerçek veritabanına bağlanmaz.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const kok = join(dirname(fileURLToPath(import.meta.url)), "..");
const taban = (process.argv[2] ?? "/site-motoru").replace(/\/+$/, "");
const cikti = join(kok, process.argv[3] || "out-vitrin");
const DEMOLAR = { kuafor: "salon", kafe: "cafe", pastane: "bakery" };

const config = join(kok, "site.config.ts");
const tema = join(kok, "src", "temalar", "secili.tsx");
const asil = [config, tema].map((d) => [d, readFileSync(d)]);

rmSync(cikti, { recursive: true, force: true });
mkdirSync(cikti, { recursive: true });
cpSync(join(kok, "vitrin"), cikti, { recursive: true });
writeFileSync(join(cikti, ".nojekyll"), "");

try {
  for (const [ornek, ad] of Object.entries(DEMOLAR)) {
    const metin = readFileSync(join(kok, "ornekler", ornek + ".ts"), "utf8")
      .replace('from "../src/tipler"', 'from "./src/tipler"')
      .replace(/instagram:\s*"[^"]*"/, 'instagram: ""'); // örnek hesap adı gerçek birine ait olabilir
    writeFileSync(config, metin);
    const s = spawnSync("npm run build", {
      cwd: kok,
      shell: true,
      stdio: "inherit",
      env: {
        ...process.env,
        NEXT_PUBLIC_SUPABASE_URL: "",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
        NEXT_PUBLIC_BASE_PATH: `${taban}/${ad}`,
        NEXT_PUBLIC_VITRIN: taban,
      },
    });
    if (s.status !== 0) throw new Error(`${ornek} derlenemedi`);
    renameSync(join(kok, "out"), join(cikti, ad));
  }
} finally {
  for (const [d, icerik] of asil) writeFileSync(d, icerik);
}
console.log("vitrin hazır: " + cikti);

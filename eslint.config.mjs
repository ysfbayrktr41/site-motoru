import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __dirname = dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: ["node_modules/**", ".next/**", "out/**", "next-env.d.ts"],
  },
  {
    rules: {
      // Görseller bilerek <img>/CSS arka planı ile veriliyor (statik çıktı, optimizer yok)
      "@next/next/no-img-element": "off",
      // Google Fonts linki temaya göre seçildiği için layout içinde veriliyor
      "@next/next/no-page-custom-font": "off",
      // Tema CSS'i public/tema'dan <link> ile yükleniyor (her müşteri sadece kendi temasını indirir)
      "@next/next/no-css-tags": "off",
      // Statik çıktıda sayfalar arası tam sayfa geçiş bilerek <a> ile yapılıyor
      "@next/next/no-html-link-for-pages": "off",
    },
  },
];

export default eslintConfig;

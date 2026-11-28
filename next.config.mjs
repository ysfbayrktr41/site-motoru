/**
 * Statik çıktı: `npm run build` sonunda out/ klasörü oluşur.
 * Bu klasör FTP ile herhangi bir hostinge (cPanel public_html) yüklenir; Node gerekmez.
 *
 * Bu yüzden sunucu tarafı özellik YOK: API route, server action, middleware, ISR,
 * next/image optimizasyonu kullanılmıyor. Dinamik her şey tarayıcıdan Supabase'e gider.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  // /panel -> out/panel/index.html : Apache/cPanel'de .htaccess olmadan da açılır
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: basePath || undefined,
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    // Tema CSS dosyalarının önbellekte eski kalmaması için her build'de değişir
    NEXT_PUBLIC_BUILD_NO: String(Date.now()),
  },
};

export default nextConfig;

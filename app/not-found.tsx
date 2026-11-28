import { SITE } from "../src/site";
import { yol } from "../src/lib/ortam";

export default function Bulunamadi() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 520, margin: "15vh auto", padding: "0 1.25rem", lineHeight: 1.6 }}>
      <h1 style={{ fontSize: "1.6rem", margin: "0 0 .5rem" }}>Bu sayfa bulunamadı</h1>
      <p style={{ margin: "0 0 1.25rem" }}>Adres yanlış yazılmış ya da sayfa kaldırılmış olabilir.</p>
      <a href={yol("/")} style={{ color: "inherit", fontWeight: 600 }}>
        {SITE.icerik.ad} ana sayfasına dön
      </a>
    </main>
  );
}

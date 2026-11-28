import { VeriHatasi } from "./supabase";

/* =====================================================================
   Panelden fotoğraf yüklemeden önce tarayıcıda küçültme: en uzun kenar
   en fazla `maks` px, WebP (desteklenmiyorsa JPEG), hedef boyutun altına
   inene kadar kalite / boyut düşürülür. Telefon fotoğrafındaki EXIF
   yönü uygulanır; konum vb. EXIF bilgileri yeni dosyaya taşınmaz.
   ===================================================================== */

export interface KucukGorsel {
  blob: Blob;
  uzanti: "webp" | "jpg";
  genislik: number;
  yukseklik: number;
}

async function ac(dosya: Blob): Promise<{ kaynak: CanvasImageSource; g: number; y: number; kapat: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const b = await createImageBitmap(dosya, { imageOrientation: "from-image" });
      return { kaynak: b, g: b.width, y: b.height, kapat: () => b.close() };
    } catch {
      /* eski tarayıcı ya da seçenek desteklenmiyor: <img> ile dene */
    }
  }
  const url = URL.createObjectURL(dosya);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return { kaynak: img, g: img.naturalWidth, y: img.naturalHeight, kapat: () => URL.revokeObjectURL(url) };
  } catch {
    URL.revokeObjectURL(url);
    throw new VeriHatasi("gorsel_okunamadi");
  }
}

const blobla = (c: HTMLCanvasElement, tur: string, kalite: number) =>
  new Promise<Blob | null>((coz) => c.toBlob(coz, tur, kalite));

export async function gorselKucult(dosya: File | Blob, maks = 1600, hedefBayt = 400_000): Promise<KucukGorsel> {
  if (dosya.type && !dosya.type.startsWith("image/")) throw new VeriHatasi("gorsel_okunamadi");
  const { kaynak, g, y, kapat } = await ac(dosya);
  try {
    if (!g || !y) throw new VeriHatasi("gorsel_okunamadi");
    let olcek = Math.min(1, maks / Math.max(g, y));
    let son: KucukGorsel | null = null;
    for (let tur = 0; tur < 4; tur++) {
      const w = Math.max(1, Math.round(g * olcek));
      const h = Math.max(1, Math.round(y * olcek));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (!ctx) throw new VeriHatasi("gorsel_okunamadi");
      // şeffaf PNG JPEG'e dönerse siyah olmasın
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, w, h);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(kaynak, 0, 0, w, h);
      for (const q of [0.82, 0.72, 0.62, 0.52]) {
        let b = await blobla(c, "image/webp", q);
        let uzanti: KucukGorsel["uzanti"] = "webp";
        // Safari'nin eski sürümleri WebP üretemez (PNG döner): JPEG kullan
        if (!b || b.type !== "image/webp") {
          b = await blobla(c, "image/jpeg", q);
          uzanti = "jpg";
        }
        if (!b) throw new VeriHatasi("gorsel_okunamadi");
        son = { blob: b, uzanti, genislik: w, yukseklik: h };
        if (b.size <= hedefBayt) return son;
      }
      olcek *= 0.75;
    }
    if (son && son.blob.size <= hedefBayt * 1.5) return son;
    throw new VeriHatasi("depo_buyuk");
  } finally {
    kapat();
  }
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { tanitimSerbest } from "../kategoriler";
import type { Kampanya, Oge, Yorum } from "../tipler";
import { isoTarih } from "../lib/bicim";
import { useSite } from "./SiteBaglam";

/* =====================================================================
   Panelden açılan isteğe bağlı bölümler: kampanya bandı, galeri (lightbox),
   müşteri yorumları. Renkleri temanın --rzs-* değişkenlerinden alır.
   Sağlık kategorilerinde (diş) kampanya ve yorum hiç çizilmez.
   ===================================================================== */

/** Kampanya bugün yayında mı (tarih aralığı Türkiye tarihine göre) */
export function kampanyaYayinda(k: Kampanya | undefined, bugun: string | null): boolean {
  if (!k?.acik || !k.metin?.trim()) return false;
  if (!k.bas && !k.bit) return true;
  if (!bugun) return false; // tarih aralığı varsa ilk çizimde (sunucuda) gösterme
  return (!k.bas || bugun >= k.bas) && (!k.bit || bugun <= k.bit);
}

const guvenliLink = (u?: string) => (u && /^(https?:\/\/|\/|#|tel:|mailto:)/i.test(u.trim()) ? u.trim() : "");

export default function KampanyaBandi() {
  const { S, kategori, simdi } = useSite();
  const k = S.kampanya;
  if (!tanitimSerbest(kategori) || !kampanyaYayinda(k, simdi ? isoTarih(simdi) : null)) return null;
  const link = guvenliLink(k!.link);
  const dis = /^https?:/i.test(link);
  return (
    <aside className="kampanya-bant" aria-label="Duyuru">
      <p>
        <span>{k!.metin}</span>
        {link && (
          <a href={link} {...(dis ? { target: "_blank", rel: "noopener" } : {})}>
            {k!.linkMetin?.trim() || "Ayrıntılar"}
          </a>
        )}
      </p>
    </aside>
  );
}

/** "Ayşe Kaya" → "A. K." (sitede tam ad görünmez) */
export function basHarfler(ad: string): string {
  return ad
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((p) => p.charAt(0).toLocaleUpperCase("tr-TR") + ".")
    .join(" ");
}

const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const ayYazi = (t?: string) => {
  const m = t?.match(/^(\d{4})-(\d{2})/);
  return m ? `${AYLAR[Number(m[2]) - 1] || ""} ${m[1]}`.trim() : "";
};

export function Yorumlar() {
  const { S, kategori } = useSite();
  const liste = (S.yorumlar || []).filter((y) => y.metin?.trim() && y.ad?.trim());
  if (!tanitimSerbest(kategori) || liste.length === 0) return null;
  const googleLink =
    S.googleYorumLink ||
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(S.ad + " " + (S.ilce || ""));
  return (
    <section className="bolum ek-bolum yorumlar" aria-labelledby="h-yorum" data-acil="">
      <h2 id="h-yorum">Müşterilerimiz ne diyor</h2>
      <ul className="yorum-liste">
        {liste.slice(0, 12).map((y: Yorum, i) => (
          <li key={i} className="yorum">
            {y.puan ? (
              <p className="yorum-puan" aria-label={`5 üzerinden ${y.puan}`}>
                {"★".repeat(Math.max(1, Math.min(5, Math.round(y.puan))))}
              </p>
            ) : null}
            <blockquote>
              <p>{y.metin}</p>
            </blockquote>
            <p className="yorum-alt">
              <b>{basHarfler(y.ad)}</b>
              {ayYazi(y.tarih) && <span>{ayYazi(y.tarih)}</span>}
            </p>
          </li>
        ))}
      </ul>
      <p className="yorum-not">
        Yorumlar müşterilerimizin izniyle işletmemiz tarafından paylaşılmıştır.{" "}
        <a href={googleLink} target="_blank" rel="noopener">
          Google&apos;daki tüm yorumları okuyun
        </a>
      </p>
    </section>
  );
}

/* ------------------------------ galeri ------------------------------ */

export function Galeri() {
  const { S, kategori, ogeler } = useSite();
  const kareler = (ogeler.galeri || []).filter((o) => o.gorsel);
  const [acik, setAcik] = useState<number | null>(null);
  // fotoğrafçı temasının kendi portfolyosu var
  if (kategori === "fotografci" || kareler.length === 0) return null;
  return (
    <section className="bolum ek-bolum galeri" aria-labelledby="h-galeri" data-acil="">
      <h2 id="h-galeri">Galeri</h2>
      <ul className="galeri-izgara">
        {kareler.slice(0, 24).map((o, i) => (
          <li key={o.id || i}>
            <button type="button" className="galeri-kare" onClick={() => setAcik(i)} aria-label={`${o.ad || "Fotoğraf"}: büyüt`}>
              {/* statik çıktı: next/image optimizasyonu yok; tarayıcı tembel yükler */}
              <img src={o.gorsel} alt={o.ad || ""} loading="lazy" decoding="async" />
            </button>
          </li>
        ))}
      </ul>
      {acik !== null && <Lightbox kareler={kareler} bas={acik} kapat={() => setAcik(null)} ad={S.ad} />}
    </section>
  );
}

function Lightbox({ kareler, bas, kapat, ad }: { kareler: Oge[]; bas: number; kapat: () => void; ad: string }) {
  const [i, setI] = useState(bas);
  const kok = useRef<HTMLDivElement>(null);
  const dokunma = useRef<number | null>(null);
  const n = kareler.length;
  const git = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    const onceki = document.activeElement as HTMLElement | null;
    kok.current?.focus();
    const tus = (e: KeyboardEvent) => {
      if (e.key === "Escape") kapat();
      else if (e.key === "ArrowRight") git(1);
      else if (e.key === "ArrowLeft") git(-1);
      else if (e.key === "Tab") {
        // odak pencerede kalsın
        const b = kok.current?.querySelectorAll<HTMLElement>("button");
        if (!b?.length) return;
        const ilk = b[0], son = b[b.length - 1];
        if (e.shiftKey && document.activeElement === ilk) {
          e.preventDefault();
          son.focus();
        } else if (!e.shiftKey && document.activeElement === son) {
          e.preventDefault();
          ilk.focus();
        }
      }
    };
    document.addEventListener("keydown", tus);
    const tasma = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", tus);
      document.body.style.overflow = tasma;
      onceki?.focus();
    };
  }, [kapat, git]);

  const o = kareler[i];
  return (
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={`${ad} galeri, ${i + 1} / ${n}`}
      ref={kok}
      tabIndex={-1}
      onClick={(e) => e.target === e.currentTarget && kapat()}
      onTouchStart={(e) => (dokunma.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (dokunma.current === null) return;
        const fark = e.changedTouches[0].clientX - dokunma.current;
        dokunma.current = null;
        if (Math.abs(fark) > 40) git(fark < 0 ? 1 : -1);
      }}
    >
      <figure className="lb-figur" key={i}>
        <img src={o.gorsel} alt={o.ad || ""} />
        {(o.ad || o.aciklama) && (
          <figcaption>
            {o.ad}
            {o.aciklama ? <small>{o.aciklama}</small> : null}
          </figcaption>
        )}
      </figure>
      <p className="lb-sayac" aria-live="polite">
        {i + 1} / {n}
      </p>
      {n > 1 && (
        <>
          <button type="button" className="lb-btn lb-onceki" onClick={() => git(-1)} aria-label="Önceki fotoğraf">
            ‹
          </button>
          <button type="button" className="lb-btn lb-sonraki" onClick={() => git(1)} aria-label="Sonraki fotoğraf">
            ›
          </button>
        </>
      )}
      <button type="button" className="lb-btn lb-kapat" onClick={kapat} aria-label="Kapat">
        ×
      </button>
    </div>
  );
}

/** Temaların ana içeriğinin sonuna eklenen isteğe bağlı bölümler */
export function SiteEkleri() {
  return (
    <>
      <Galeri />
      <Yorumlar />
    </>
  );
}

/** Menü öğesinin alerjen ve kalori satırı (boşsa hiçbir şey) */
export function MenuBilgi({ o, className = "menu-bilgi" }: { o: Oge; className?: string }) {
  const a = o.alerjenler?.filter(Boolean) || [];
  if (!a.length && !o.kalori) return null;
  return (
    <p className={className}>
      {a.length > 0 && <span>Alerjen: {a.join(", ")}</span>}
      {o.kalori ? <span>{Number(o.kalori).toLocaleString("tr-TR")} kcal</span> : null}
    </p>
  );
}

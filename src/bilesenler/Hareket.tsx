"use client";

import { useEffect } from "react";

/* =====================================================================
   Ortak hareket katmanı (paket yok, sadece tarayıcı API'leri).

   - <html class="hz">: JS çalışıyor ve kullanıcı hareket azaltmayı
     seçmemiş. Gizli başlayan her şey bu sınıfa bağlı; JS yoksa ya da
     hata olursa içerik olduğu gibi görünür.
   - <html class="az-guc">: veri tasarrufu / zayıf cihaz. Sürekli dönen
     süslemeler (buhar, kıvılcım, dönen mühür) durur.
   - [data-acil]: ekrana girince data-acildi alır (bir kere).
   - [data-dongu]: ekranda değilken sürekli animasyonlar durur.
   - .btn ve [data-miknatis]: fareyle hafifçe imlece çekilir.
   - [data-egim]: fareyle 3B eğilir (emlak ilan kartları).
   - .altbar: alt bilgi görününce aşağı kayar (aynı butonlar orada var).
   ===================================================================== */

type Nav = Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };

export default function Hareket() {
  useEffect(() => {
    const html = document.documentElement;
    const azalt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = navigator as Nav;
    const zayif = !!n.connection?.saveData || (n.hardwareConcurrency || 8) <= 2 || (n.deviceMemory || 8) <= 2;
    if (zayif) html.classList.add("az-guc");
    if (azalt || !("IntersectionObserver" in window)) return;

    /* ---- ekrana girişler ---- */
    const acilma = new IntersectionObserver(
      (girdiler) => {
        for (const g of girdiler) {
          if (!g.isIntersecting) continue;
          (g.target as HTMLElement).setAttribute("data-acildi", "");
          acilma.unobserve(g.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0 },
    );
    const dongu = new IntersectionObserver((girdiler) => {
      for (const g of girdiler) g.target.toggleAttribute("data-ekranda", g.isIntersecting);
    });
    const yh = window.innerHeight;
    const tara = (ilk: boolean) => {
      document.querySelectorAll<HTMLElement>("[data-acil]:not([data-acildi]):not([data-izleniyor])").forEach((el) => {
        // ilk çizimde zaten ekranda olanlar beklemeden açık kalır (titreme olmasın)
        if (ilk && el.getBoundingClientRect().top < yh * 0.92) return el.setAttribute("data-acildi", "");
        el.setAttribute("data-izleniyor", "");
        acilma.observe(el);
      });
      document.querySelectorAll<HTMLElement>("[data-dongu]:not([data-izleniyor])").forEach((el) => {
        el.setAttribute("data-izleniyor", "");
        dongu.observe(el);
      });
    };
    tara(true);
    html.classList.add("hz");
    let bekleyen = 0;
    const mo = new MutationObserver(() => {
      if (bekleyen) return;
      bekleyen = requestAnimationFrame(() => {
        bekleyen = 0;
        tara(false);
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    /* klavyeyle gelen odak gizli bir bölüme düşerse beklemeden göster (odak hiç görünmez yere gitmesin) */
    const odak = (e: FocusEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-acil]:not([data-acildi])");
      if (!el) return;
      el.setAttribute("data-anlik", "");
      el.setAttribute("data-acildi", "");
      acilma.unobserve(el);
    };
    document.addEventListener("focusin", odak);

    /* ---- alt çubuk: alt bilgi ekrandayken çekilir ---- */
    const alt = document.querySelector("footer");
    const altGozlem = new IntersectionObserver(([g]) => html.classList.toggle("altbar-cekil", g.isIntersecting), {
      threshold: 0.35,
    });
    if (alt) altGozlem.observe(alt);

    /* ---- mıknatıs butonlar ve 3B eğim: sadece fare/trackpad ---- */
    const fare = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let hedef: HTMLElement | null = null;
    let egim: HTMLElement | null = null;
    let kare = 0;
    let sonX = 0;
    let sonY = 0;
    const birak = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty("translate");
      el.style.removeProperty("--egx");
      el.style.removeProperty("--egy");
    };
    const ciz = () => {
      kare = 0;
      if (hedef) {
        const r = hedef.getBoundingClientRect();
        const dx = (sonX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (sonY - (r.top + r.height / 2)) / (r.height / 2);
        hedef.style.translate = `${(dx * 6).toFixed(2)}px ${(dy * 5).toFixed(2)}px`;
      }
      if (egim) {
        const r = egim.getBoundingClientRect();
        const dx = (sonX - r.left) / r.width - 0.5;
        const dy = (sonY - r.top) / r.height - 0.5;
        egim.style.setProperty("--egx", `${(-dy * 7).toFixed(2)}deg`);
        egim.style.setProperty("--egy", `${(dx * 9).toFixed(2)}deg`);
      }
    };
    const hareket = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const t = e.target as Element | null;
      const yeni = (t?.closest?.(".btn, [data-miknatis]") as HTMLElement | null) || null;
      const yeniEgim = (t?.closest?.("[data-egim]") as HTMLElement | null) || null;
      if (yeni !== hedef) {
        birak(hedef);
        hedef = yeni;
      }
      if (yeniEgim !== egim) {
        birak(egim);
        egim = yeniEgim;
      }
      sonX = e.clientX;
      sonY = e.clientY;
      if ((hedef || egim) && !kare) kare = requestAnimationFrame(ciz);
    };
    const cik = () => {
      birak(hedef);
      birak(egim);
      hedef = egim = null;
    };
    if (fare) {
      document.addEventListener("pointermove", hareket, { passive: true });
      document.documentElement.addEventListener("pointerleave", cik);
    }

    return () => {
      acilma.disconnect();
      dongu.disconnect();
      altGozlem.disconnect();
      mo.disconnect();
      if (bekleyen) cancelAnimationFrame(bekleyen);
      if (kare) cancelAnimationFrame(kare);
      document.removeEventListener("pointermove", hareket);
      document.removeEventListener("focusin", odak);
      document.documentElement.removeEventListener("pointerleave", cik);
      html.classList.remove("hz", "altbar-cekil");
    };
  }, []);
  return null;
}

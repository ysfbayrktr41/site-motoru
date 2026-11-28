"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { SITE } from "../site";
import { tanitimSerbest } from "../kategoriler";
import type { CanliVeri, Icerik, Kategori, Oge, OgeTur, RandevuAyar } from "../tipler";
import { saatleriOku, type GunSaat } from "../lib/saat";
import { veri } from "../lib/veri";
import { istanbulSimdi } from "../lib/zaman";

/* =====================================================================
   Sayfa önce site.config.ts içeriğiyle (statik HTML) açılır, ardından
   veritabanındaki güncel içerik gelince üstüne yazılır.
   ===================================================================== */

export interface SiteDurum {
  kategori: Kategori;
  S: Icerik;
  ogeler: Partial<Record<OgeTur, Oge[]>>;
  saatler: string[];
  SAAT: (GunSaat | null)[];
  randevu: RandevuAyar;
  /** Tarayıcı saati; sunucuda (build) ve ilk çizimde null */
  simdi: Date | null;
  /** Canlı veri denendi mi */
  yuklendi: boolean;
  /** Supabase'de site bulunamadı / yayında değil */
  bulunamadi: boolean;
  /** Veritabanına ulaşılamadı (Supabase uyuyor / internet yok): formlar WhatsApp'a yönlendirir */
  baglantiHatasi: boolean;
  /** İçeriğin son güncellenme anı (ISO), yoksa null */
  guncellendi: string | null;
  yenidenDene: () => void;
}

function birlestir(
  canli: CanliVeri | null,
  simdi: Date | null,
  yuklendi: boolean,
  baglantiHatasi = false,
  yenidenDene: () => void = () => {},
): SiteDurum {
  const tohum = !!canli?.tohumlandi;
  const S: Icerik = { ...SITE.icerik, ...(tohum ? canli!.icerik : {}) };
  let ogeler = tohum && canli!.ogeler ? { ...SITE.ogeler, ...canli!.ogeler } : SITE.ogeler;
  // Diş kliniği: fiyat sitede hiç görünmez (sağlık tanıtım yönetmeliği), panelden açılamaz
  if (!tanitimSerbest(SITE.kategori)) {
    S.fiyatGosterimi = "gizle";
    // kampanya / indirim ve hasta yorumu da yayınlanmaz
    S.kampanya = undefined;
    S.yorumlar = undefined;
    ogeler = Object.fromEntries(
      Object.entries(ogeler).map(([t, l]) => [t, (l || []).map((o) => ({ ...o, fiyat: undefined, fiyatTipi: undefined }))]),
    );
  }
  // tohumlanmış sitede DB'de boş bırakılan liste gerçekten boştur
  if (tohum && canli!.ogeler) {
    for (const t of Object.keys(SITE.ogeler) as OgeTur[]) if (!canli!.ogeler[t]) ogeler[t] = [];
  }
  const saatler = (tohum && canli!.saatler) || SITE.saatler;
  const randevu = (tohum && canli!.randevu) || SITE.randevu;
  return {
    kategori: SITE.kategori,
    S,
    ogeler,
    saatler,
    SAAT: saatleriOku(saatler),
    randevu,
    simdi,
    yuklendi,
    bulunamadi: yuklendi && !canli && !veri.demo && !baglantiHatasi,
    baglantiHatasi,
    guncellendi: canli?.guncellendi || null,
    yenidenDene,
  };
}

const Baglam = createContext<SiteDurum>(birlestir(null, null, false));

export function SiteSaglayici({ children }: { children: ReactNode }) {
  const [canli, setCanli] = useState<CanliVeri | null>(null);
  const [yuklendi, setYuklendi] = useState(false);
  const [simdi, setSimdi] = useState<Date | null>(null);
  const [baglantiHatasi, setBaglantiHatasi] = useState(false);
  const [deneme, setDeneme] = useState(0);
  const yenidenDene = useCallback(() => setDeneme((d) => d + 1), []);

  useEffect(() => {
    setSimdi(istanbulSimdi());
    const t = setInterval(() => setSimdi(istanbulSimdi()), 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let iptal = false;
    veri
      .siteYukle()
      .then((v) => {
        if (iptal) return;
        setCanli(v);
        setBaglantiHatasi(false);
      })
      .catch((e) => {
        // Supabase uykuda / internet yok: sayfa config içeriğiyle açık kalır, formlar WhatsApp'a yönlendirir
        console.warn("Canlı içerik yüklenemedi, config içeriği gösteriliyor:", e);
        if (!iptal) setBaglantiHatasi(true);
      })
      .finally(() => !iptal && setYuklendi(true));
    return () => {
      iptal = true;
    };
  }, [deneme]);

  // bağlantı geri gelince sessizce tekrar dene
  useEffect(() => {
    if (!baglantiHatasi) return;
    const tekrar = () => yenidenDene();
    window.addEventListener("online", tekrar);
    return () => window.removeEventListener("online", tekrar);
  }, [baglantiHatasi, yenidenDene]);

  const deger = useMemo(
    () => birlestir(canli, simdi, yuklendi, baglantiHatasi, yenidenDene),
    [canli, simdi, yuklendi, baglantiHatasi, yenidenDene],
  );
  return <Baglam.Provider value={deger}>{children}</Baglam.Provider>;
}

export const useSite = () => useContext(Baglam);

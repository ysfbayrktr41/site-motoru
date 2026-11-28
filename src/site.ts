import ham from "../site.config";
import type { OgeTur, RandevuAyar, SiteConfig } from "./tipler";

/* site.config.ts'i okur, eksik alanları tamamlar ve listelerdeki öğelere geçici id verir. */

const VARSAYILAN_RANDEVU: RandevuAyar = {
  acik: true,
  slotDk: 30,
  kapasite: 1,
  varsayilanSureDk: 30,
  ileriGun: 30,
  minOncedenDk: 60,
  kapaliTarihler: [],
};

function hazirla(c: SiteConfig): SiteConfig {
  const ogeler: SiteConfig["ogeler"] = {};
  for (const [tur, liste] of Object.entries(c.ogeler || {}) as [OgeTur, SiteConfig["ogeler"][OgeTur]][]) {
    ogeler[tur] = (liste || []).map((o, i) => ({ ...o, id: o.id || `${tur}-${i}` }));
  }
  const saatler = (c.saatler || []).slice(0, 7);
  while (saatler.length < 7) saatler.push("Kapalı");
  return {
    ...c,
    ogeler,
    saatler,
    randevu: { ...VARSAYILAN_RANDEVU, ...(c.randevu || {}) },
  };
}

export const SITE: SiteConfig = hazirla(ham);

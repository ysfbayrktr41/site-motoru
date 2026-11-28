import type { Kategori } from "../tipler";

/** /randevu, /menu ve /ilan sayfalarında kullanılan buton sınıfı (temanın ana butonu) */
export const ANA_BUTON: Record<Kategori, string> = {
  kuafor: "btn btn-dolu",
  berber: "btn btn-kirmizi",
  kafe: "btn btn-cay",
  restoran: "btn btn-kor",
  pastane: "btn btn-ahududu",
  firin: "btn btn-ahududu",
  emlak: "btn btn-petrol",
  terzi: "btn btn-lacivert",
  cicekci: "btn btn-gul",
  fotografci: "btn btn-negatif",
  dis: "btn btn-derin",
  veteriner: "btn btn-orman",
};

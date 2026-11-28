"use client";

import { KATEGORILER } from "../kategoriler";
import { grupla } from "../lib/bicim";
import { Ikon } from "../bilesenler/Ikon";
import { RandevuFormu } from "../bilesenler/TembelForm";
import { FiyatEtiket, useFiyat } from "../bilesenler/Fiyat";
import { useSite } from "../bilesenler/SiteBaglam";
import { SiteEkleri } from "../bilesenler/Ekler";
import {
  Adres,
  Altbar,
  AtlaLinki,
  Durum,
  Harita,
  InstagramLink,
  PuanRozeti,
  Saatler,
  TelLink,
  WaLink,
  Yil,
  YolLink,
  gorsel,
  sinif,
  useWaForm,
  KvkkLinki,
} from "../bilesenler/ortak";

/* Terzi atölyesi — denim doku, kayan mezura, teyel çizgileri. Prova randevusu panelden açılıp kapanır. */

const MEZURA = Array.from({ length: 40 }, (_, i) => (i * 10 || "") as number | "");

export default function Terzi() {
  const { S, ogeler, randevu } = useSite();
  const F = useFiyat();
  const tanim = KATEGORILER.terzi.randevu!;
  const g = gorsel(S.gorseller?.hero);

  const sorGonder = useWaForm((d) => {
    const tarih = d.tarih
      ? new Date(d.tarih + "T12:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" })
      : "";
    return (
      `Merhaba, tadilat için fiyat sormak istiyorum.\nKıyafet: ${d.kiyafet}\nYapılacak: ${d.islem}` +
      (tarih ? `\nNe zamana lazım: ${tarih}` : "") +
      `\nAd: ${d.isim}\n(Fotoğrafını ekliyorum.)`
    );
  });

  return (
    <>
      <AtlaLinki />
      <div className="mezura-ilerleme" aria-hidden="true" />
      <header className="ust">
        <a className="marka" href="#">
          <Ikon ad="scissors" />
          <span>{S.ad}</span>
        </a>
        <TelLink className="ust-tel" aria-label={"Telefon: " + S.telefon}>
          <Ikon ad="phone" />
          <span>{S.telefon}</span>
        </TelLink>
      </header>

      <main id="icerik">
        <section className={sinif("hero", g.className)} style={g.style} aria-labelledby="h1">
          <div className="hero-ic">
            <span className="dikis" aria-hidden="true">
              <span className="dikis-ic" />
            </span>
            <p className="alt-baslik" data-giris="1">
              {S.altBaslik || "Terzi atölyesi"}, {S.ilce}
            </p>
            <h1 id="h1" data-giris="b">
              {S.kisaAd}
            </h1>
            <p className="slogan" data-giris="2">
              {S.slogan}
            </p>
            <div className="butonlar" data-giris="3">
              <TelLink className="btn btn-sari">
                <Ikon ad="phone" />
                Hemen ara
              </TelLink>
              {randevu.acik ? (
                <a className="btn btn-cizgi" href="#randevu">
                  <Ikon ad="calendar" />
                  Prova randevusu al
                </a>
              ) : (
                <WaLink className="btn btn-cizgi">
                  <Ikon ad="whatsapp" />
                  WhatsApp&apos;tan yaz
                </WaLink>
              )}
            </div>
            <div className="hero-bilgi">
              <PuanRozeti />
              <Durum />
            </div>
          </div>
        </section>
        <div className="mezura" id="mezura" aria-hidden="true" data-dongu="">
          <div className="mezura-serit surekli">
            {MEZURA.map((m, i) => (
              <span key={i}>{m}</span>
            ))}
          </div>
        </div>

        {S.oneCikan && S.oneCikan.length > 0 && (
          <ul className="one-cikan" id="one-cikan" data-acil="dizi">
            {S.oneCikan.map((o) => (
              <li key={o.baslik}>
                <h3>{o.baslik}</h3>
                <p>{o.metin}</p>
              </li>
            ))}
          </ul>
        )}

        <section id="fiyatlar" className="fiyatlar" aria-labelledby="h-fiyat">
          <h2 id="h-fiyat">{F.hicFiyatYok(ogeler.hizmet) ? "Tadilat işleri" : "Tadilat fiyatları"}</h2>
          <p className="aciklama">
            Kumaşı ve modeli görmeden kesin fiyat vermiyoruz; fotoğrafını WhatsApp&apos;tan atarsanız hemen yazarız.
          </p>
          <div id="fiyat-liste" className="fiyat-liste" data-acil="dizi">
            {grupla(ogeler.hizmet, (h) => h.grup).map(([grup, liste]) => (
              <section className="grup" key={grup}>
                <h3>{grup}</h3>
                <ul>
                  {liste.map((h) => (
                    <li key={h.id}>
                      <span className="ad">{h.ad}</span>
                      <FiyatEtiket oge={h} className="f" sor={false} />
                      {h.aciklama && <small>{h.aciklama}</small>}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <section id="sor" className="sor" aria-labelledby="h-sor">
          <div className="sor-kart" data-acil="">
            <h2 id="h-sor">Fiyat sor</h2>
            <p>Seçin, mesajınız hazır gelsin. Ardından kıyafetin fotoğrafını aynı sohbete ekleyin.</p>
            <form id="sor-form" className="form" onSubmit={sorGonder}>
              <label>
                Kıyafet
                <select name="kiyafet" required defaultValue="">
                  <option value="">Seçin</option>
                  {["Pantolon / kot", "Etek", "Elbise", "Gömlek", "Ceket / takım elbise", "Mont / kaban", "Gelinlik", "Abiye", "Diğer"].map(
                    (k) => (
                      <option key={k}>{k}</option>
                    ),
                  )}
                </select>
              </label>
              <label>
                Ne yapılacak? <input type="text" name="islem" required placeholder="Örn. paça 3 cm kısalacak" />
              </label>
              <label>
                Ne zamana lazım? <input type="date" name="tarih" />
              </label>
              <label>
                Adınız <input type="text" name="isim" autoComplete="name" required />
              </label>
              <button className="btn btn-lacivert" type="submit">
                <Ikon ad="whatsapp" />
                WhatsApp&apos;tan fiyat sor
              </button>
            </form>
          </div>
        </section>

        {randevu.acik && (
          <section id="randevu" className="sor prova" aria-labelledby="h-prova">
            <div className="sor-kart">
              <h2 id="h-prova">{tanim.baslik}</h2>
              <p>{tanim.aciklama}</p>
              <RandevuFormu butonSinifi="btn btn-lacivert" />
            </div>
          </section>
        )}

        <section className="konum" aria-labelledby="h-kon">
          <div>
            <h2 id="h-kon">Atölyeye uğrayın</h2>
            <Adres />
            <Durum className="durum-satir" />
            <Saatler />
            <YolLink className="btn btn-lacivert">
              <Ikon ad="yol" />
              Yol tarifi al
            </YolLink>
          </div>
          <Harita />
        </section>
        <SiteEkleri />
      </main>

      <footer className="alt">
        <p className="alt-ad">{S.ad}</p>
        <p>
          <TelLink />
        </p>
        <InstagramLink />
        <p className="kucuk">
          © <Yil /> {S.ad}
        </p>
        <KvkkLinki />
      </footer>
      <Altbar />
    </>
  );
}

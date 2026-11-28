"use client";

import { KATEGORILER } from "../kategoriler";
import { grupla, sureYazi, telHref } from "../lib/bicim";
import { Ikon } from "../bilesenler/Ikon";
import { RandevuFormu } from "../bilesenler/TembelForm";
import { FiyatNotu, useFiyat } from "../bilesenler/Fiyat";
import { useSite } from "../bilesenler/SiteBaglam";
import { SiteEkleri } from "../bilesenler/Ekler";
import {
  Adres,
  Altbar,
  AtlaLinki,
  Durum,
  Harita,
  InstagramLink,
  Ozellikler,
  PuanRozeti,
  Saatler,
  TelLink,
  WaLink,
  Yil,
  YolLink,
  gorsel,
  randevuyaGit,
  sinif,
  SaglikKunye,
} from "../bilesenler/ortak";

/* =====================================================================
   Veteriner — hero'da kaşeli bir aşı karnesi. Orman yeşili, hardal,
   karne kâğıdı ve mor mühür mürekkebi.
   ===================================================================== */

const KARNE = [
  { asi: "Karma aşı", not: "Yıllık tekrar" },
  { asi: "Kuduz aşısı", not: "Yıllık tekrar" },
  { asi: "İç-dış parazit", not: "2–3 ayda bir" },
  { asi: "Genel kontrol", not: "Yılda bir" },
];

export default function Veteriner() {
  const { S, ogeler } = useSite();
  const F = useFiyat();
  const tanim = KATEGORILER.veteriner.randevu!;
  const hizmetler = grupla(ogeler.hizmet, (h) => h.grup);
  const g = gorsel(S.gorseller?.hero);

  return (
    <>
      <AtlaLinki />
      {S.acilTelefon && (
        <a className="acil-serit" href={telHref(S.acilTelefon)}>
          <Ikon ad="phone" />
          <span>
            Acil durumda 7/24 arayın: <b>{S.acilTelefon}</b>
          </span>
        </a>
      )}
      <header className="ust">
        <a className="marka" href="#">
          <Ikon ad="paw" />
          <span>{S.kisaAd}</span>
        </a>
        <nav aria-label="Sayfa içi">
          <a href="#hizmetler">Hizmetler</a>
          <a href="#randevu">Randevu</a>
          <a href="#konum">Konum</a>
        </nav>
        <TelLink className="ust-tel" aria-label={"Telefon: " + S.telefon}>
          <Ikon ad="phone" />
          <span>{S.telefon}</span>
        </TelLink>
      </header>

      <main id="icerik">
        <section className={sinif("hero", g.className)} style={g.style} aria-labelledby="h1">
          <div className="hero-metin">
            <PuanRozeti />
            <h1 id="h1" data-giris="b">
              <span>{S.kisaAd}</span>
              <small>{S.altBaslik || "Veteriner kliniği"}</small>
            </h1>
            <p className="slogan" data-giris="2">
              {S.slogan}
            </p>
            <div className="butonlar" data-giris="3">
              <a className="btn btn-hardal" href="#randevu">
                <Ikon ad="calendar" />
                Randevu al
              </a>
              <WaLink className="btn btn-cizgi">
                <Ikon ad="whatsapp" />
                WhatsApp&apos;tan yaz
              </WaLink>
            </div>
            <Durum className="hero-durum" />
          </div>
          <div className="karne" aria-hidden="true">
            <div className="karne-bas">
              <span>Aşı karnesi</span>
              <span className="karne-ad">{S.kisaAd}</span>
            </div>
            <ul>
              {KARNE.map((k, i) => (
                <li key={k.asi}>
                  <span className="karne-asi">{k.asi}</span>
                  <span className="karne-not">{k.not}</span>
                  {i < 3 && (
                    <span className="kase" style={{ ["--don" as string]: `${[-14, 9, -4][i]}deg` }}>
                      <Ikon ad="paw" />
                      <i>Uygulandı</i>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Ozellikler className="guven" id="ozellikler" etiket="Kliniğimiz" />

        <section id="hizmetler" className="hizmetler" aria-labelledby="h-hiz">
          <div className="bolum-bas">
            <h2 id="h-hiz">{F.hicFiyatYok(ogeler.hizmet) ? "Hizmetler" : "Hizmetler ve fiyatlar"}</h2>
            <p>
              {F.hicFiyatYok(ogeler.hizmet)
                ? "Ücret muayeneden sonra; ilaç ve sarf malzemesi hayvanın kilosuna göre belirlenir."
                : "Fiyatlar başlangıç fiyatıdır; ilaç ve sarf malzemesi hayvanın kilosuna göre değişir."}
            </p>
          </div>
          <div className="hizmet-liste" data-acil="dizi">
            {hizmetler.map(([grup, liste]) => (
              <section className="hizmet-grup" key={grup}>
                <h3>{grup}</h3>
                <ul>
                  {liste.map((h) => (
                    <li key={h.id}>
                      <div className="hizmet-satir">
                        <span className="hizmet-ad">{h.ad}</span>
                        {F.yaz(h) && (
                          <>
                            <span className="nokta" aria-hidden="true" />
                            <span className="hizmet-fiyat">{F.yaz(h)}</span>
                          </>
                        )}
                      </div>
                      {(h.sure || h.aciklama) && (
                        <p className="hizmet-not">{[sureYazi(h.sure), h.aciklama].filter(Boolean).join(" · ")}</p>
                      )}
                      <button type="button" className="rz-git" onClick={() => randevuyaGit(h.id)}>
                        Randevu al
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <FiyatNotu liste={ogeler.hizmet} />
        </section>

        {(S.hakkimizda || (S.ekip && S.ekip.length > 0)) && (
          <section className="ekip" aria-labelledby="h-ekip">
            <h2 id="h-ekip">Hekimlerimiz</h2>
            {S.hakkimizda && <p className="ekip-metin">{S.hakkimizda}</p>}
            {S.ekip && S.ekip.length > 0 && (
              <ul className="ekip-liste">
                {S.ekip.map((e) => (
                  <li key={e.ad}>
                    <Ikon ad="paw" />
                    <span>
                      <b>{e.ad}</b>
                      {e.unvan && <small>{e.unvan}</small>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section id="randevu" className="randevu" aria-labelledby="h-ran">
          <div className="randevu-metin">
            <h2 id="h-ran">{tanim.baslik}</h2>
            <p>{tanim.aciklama}</p>
          </div>
          <RandevuFormu butonSinifi="btn btn-orman" />
        </section>

        <section id="konum" className="konum" aria-labelledby="h-kon">
          <div>
            <h2 id="h-kon">Kliniğe nasıl gelinir</h2>
            <Adres />
            <Durum className="durum-satir" />
            <Saatler />
            <YolLink className="btn btn-orman">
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
        <InstagramLink metin=" Instagram'da patili misafirlerimiz" />
        <p className="kucuk">
          © <Yil /> {S.ad}
        </p>
        <SaglikKunye />
      </footer>
      <Altbar />
    </>
  );
}

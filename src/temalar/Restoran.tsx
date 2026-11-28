"use client";

import { KATEGORILER } from "../kategoriler";
import { grupla, slug } from "../lib/bicim";
import { Ikon } from "../bilesenler/Ikon";
import { RandevuFormu } from "../bilesenler/TembelForm";
import { FiyatNotu, useFiyat } from "../bilesenler/Fiyat";
import { useSite } from "../bilesenler/SiteBaglam";
import { MenuBilgi, SiteEkleri } from "../bilesenler/Ekler";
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
  sinif,
  KvkkLinki,
} from "../bilesenler/ortak";

/* Restoran / ocakbaşı — ızgara ve kor, kasap kâğıdı menü */

/* kıvılcımlar: [yatay %, süre s, gecikme s, yana kayma px] — sabit, her build aynı */
const KIVILCIM: [number, number, number, number][] = [
  [8, 4.6, 0.2, 18], [17, 5.8, 2.1, -14], [26, 4.2, 1.1, 10], [35, 6.4, 3.2, -20], [44, 5.1, 0.6, 16],
  [53, 4.8, 2.6, -10], [62, 6.1, 1.6, 22], [71, 4.4, 3.6, -16], [80, 5.6, 0.9, 12], [90, 4.9, 2.9, -18],
];

export default function Restoran() {
  const { S, ogeler } = useSite();
  const F = useFiyat();
  const tanim = KATEGORILER.restoran.randevu!;
  const menu = grupla(ogeler.menu, (u) => u.grup);
  const g = gorsel(S.gorseller?.hero);

  return (
    <>
      <AtlaLinki />
      <main id="icerik">
        <section className="hero" aria-labelledby="h1" data-dongu="">
          <div className={sinif("izgara", "surekli", g.className)} style={g.style} aria-hidden="true" />
          <div className="kor-katman" aria-hidden="true">
            <span className="duman surekli" />
            {KIVILCIM.map((k, i) => (
              <span
                key={i}
                className="kivilcim surekli"
                style={{ ["--x" as string]: k[0] + "%", ["--s" as string]: k[1] + "s", ["--g" as string]: k[2] + "s", ["--d" as string]: k[3] + "px" }}
              />
            ))}
          </div>
          <header className="ust">
            <a className="marka" href="#">
              {S.kisaAd}
            </a>
            <TelLink className="ust-tel" aria-label={"Telefon: " + S.telefon}>
              <Ikon ad="phone" />
              <span>{S.telefon}</span>
            </TelLink>
          </header>
          <div className="hero-ic">
            <PuanRozeti />
            <h1 id="h1" data-giris="b">
              <span>{S.kisaAd}</span>
              {S.altBaslik && <small>{S.altBaslik}</small>}
            </h1>
            <p className="slogan" data-giris="2">
              {S.slogan}
            </p>
            <div className="butonlar" data-giris="3">
              <TelLink className="btn btn-kor">
                <Ikon ad="phone" />
                Hemen ara
              </TelLink>
              <a className="btn btn-kagit" href="#randevu">
                <Ikon ad="calendar" />
                Masa ayırt
              </a>
            </div>
            <Durum className="hero-durum" />
          </div>
        </section>

        <section id="menu" className="menu-bolum" aria-labelledby="h-menu">
          <div className="kagit" data-acil="">
            <div className="kagit-bas">
              <h2 id="h-menu">Menü</h2>
              <nav className="kat-nav" id="kat-nav" aria-label="Menü kategorileri">
                {menu.map(([k]) => (
                  <a href={"#k-" + slug(k)} key={k}>
                    {k}
                  </a>
                ))}
              </nav>
            </div>
            <div id="menu-icerik" className="menu-icerik" data-acil="dizi">
              {menu.map(([k, urunler]) => (
                <section className="kat" id={"k-" + slug(k)} key={k}>
                  <h3>{k}</h3>
                  <ul>
                    {urunler.map((u) => (
                      <li key={u.id}>
                        <div className="satir">
                          <b>
                            {u.ad}
                            {u.aci && <span className="aci-isaret" role="img" aria-label="acılı" />}
                          </b>
                          {F.yaz(u) && (
                            <>
                              <span className="nokta" aria-hidden="true" />
                              <span className="f">{F.yaz(u)}</span>
                            </>
                          )}
                        </div>
                        {u.aciklama && <p>{u.aciklama}</p>}
                        <MenuBilgi o={u} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <FiyatNotu liste={ogeler.menu} className="menu-not" />
            <p className="menu-not">
              <span className="aci-isaret" aria-hidden="true" /> Acılı · Porsiyonlar lavaş ve garnitür ile servis edilir.
            </p>
          </div>
        </section>

        {S.paketServis && (
          <section className="paket" aria-labelledby="h-paket">
            <div>
              <h2 id="h-paket">Paket servis</h2>
              <p>{S.paketServis}</p>
            </div>
            <WaLink className="btn btn-kor" mesaj={"Merhaba, paket sipariş vermek istiyorum.\nSipariş: \nAdres: "}>
              <Ikon ad="whatsapp" />
              WhatsApp&apos;tan sipariş ver
            </WaLink>
          </section>
        )}

        <section id="randevu" className="rez" aria-labelledby="h-rez" data-acil="">
          <h2 id="h-rez">{tanim.baslik}</h2>
          <p>{tanim.aciklama}</p>
          <RandevuFormu butonSinifi="btn btn-kor" />
        </section>

        <section className="konum" aria-labelledby="h-kon">
          <Harita />
          <div className="konum-metin">
            <h2 id="h-kon">Adres ve saatler</h2>
            <Adres satir />
            <Durum className="durum-satir" />
            <Saatler />
            <YolLink className="btn btn-kor">
              <Ikon ad="yol" />
              Yol tarifi al
            </YolLink>
          </div>
        </section>
        <SiteEkleri />
      </main>

      <footer className="alt">
        <p className="alt-ad">{S.ad}</p>
        <Ozellikler className="ozellikler" id="ozellikler" />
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

"use client";

import { KATEGORILER } from "../kategoriler";
import { sureYazi } from "../lib/bicim";
import { Ikon } from "../bilesenler/Ikon";
import { RandevuFormu } from "../bilesenler/TembelForm";
import { FiyatEtiket, FiyatNotu, useFiyat } from "../bilesenler/Fiyat";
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
  KvkkLinki,
} from "../bilesenler/ortak";

/* Berber — tabela fiyat listesi, dönen berber direği */

export default function Berber() {
  const { S, ogeler } = useSite();
  const F = useFiyat();
  const tanim = KATEGORILER.berber.randevu!;
  const hz = ogeler.hizmet || [];
  const g = gorsel(S.gorseller?.hero);

  return (
    <>
      <AtlaLinki />
      <div className="direk-serit" aria-hidden="true" />
      <header className="ust">
        <a className="marka" href="#">
          <Ikon ad="scissors" />
          <span>{S.kisaAd}</span>
        </a>
        <TelLink className="ust-tel" aria-label={"Telefon: " + S.telefon}>
          <Ikon ad="phone" />
          <span>{S.telefon}</span>
        </TelLink>
      </header>

      <main id="icerik">
        <section className={sinif("hero", g.className)} style={g.style} aria-labelledby="h1" data-dongu="">
          <div className="hero-ic">
            <p className="hero-ust" data-giris="1">
              {S.ilce} · {S.altBaslik || "erkek kuaförü"}
            </p>
            <h1 id="h1" data-giris="b">{S.kisaAd}</h1>
            <p className="slogan" data-giris="2">
              {S.slogan}
            </p>
            <div className="butonlar" data-giris="3">
              <a className="btn btn-kirmizi" href="#randevu">
                <Ikon ad="calendar" />
                Sıra al
              </a>
              <WaLink className="btn btn-kemik">
                <Ikon ad="whatsapp" />
                WhatsApp&apos;tan yaz
              </WaLink>
            </div>
            <div className="hero-alt">
              <PuanRozeti />
              <Durum className="hero-durum" />
            </div>
          </div>
          <div className="direk" aria-hidden="true" data-giris="sahne">
            <span className="direk-kap" />
            <span className="direk-cam surekli" />
            <span className="direk-kap" />
          </div>
        </section>

        <section className="tabela-bolum" aria-labelledby="h-fiyat">
          <div className="tabela" data-acil="">
            <h2 id="h-fiyat">{F.hicFiyatYok(hz) ? "Hizmetler" : "Fiyat listesi"}</h2>
            <div id="one-cikan" className="one-cikan" data-acil="dizi">
              {hz
                .filter((h) => h.one)
                .map((h) => (
                  <div className="one" key={h.id}>
                    <h3>{h.ad}</h3>
                    <FiyatEtiket oge={h} className="f" />
                    {h.sure ? <small>{sureYazi(h.sure)}</small> : null}
                    <button type="button" className="rz-git" onClick={() => randevuyaGit(h.id)}>
                      Sıra al
                    </button>
                  </div>
                ))}
            </div>
            <ul id="diger" className="diger" data-acil="dizi">
              {hz
                .filter((h) => !h.one)
                .map((h) => {
                  const not = [sureYazi(h.sure), h.aciklama].filter(Boolean).join(" · ");
                  return (
                    <li key={h.id}>
                      <span>
                        {h.ad}
                        {not && <small>{not}</small>}
                      </span>
                      {F.yaz(h) && (
                        <>
                          <span className="nokta" aria-hidden="true" />
                          <span className="f">{F.yaz(h)}</span>
                        </>
                      )}
                    </li>
                  );
                })}
            </ul>
            <FiyatNotu liste={hz.filter((h) => !h.one)} className="tabela-not" />
            <p className="tabela-not">{F.hicFiyatYok(hz) ? "Kart ve nakit geçer." : "Fiyatlara KDV dahildir. Kart ve nakit geçer."}</p>
          </div>
        </section>

        <section id="randevu" className="sira" aria-labelledby="h-sira">
          <div className="sira-metin">
            <h2 id="h-sira">{tanim.baslik}</h2>
            <p>{tanim.aciklama}</p>
            <Ozellikler className="ozellikler" id="ozellikler" />
          </div>
          <RandevuFormu butonSinifi="btn btn-kirmizi" />
        </section>

        <section className="konum" aria-labelledby="h-kon">
          <div className="konum-metin">
            <h2 id="h-kon">Dükkân nerede, ne zaman açık</h2>
            <Durum className="durum-satir" />
            <Saatler />
            <Adres satir />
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
        <div className="direk-serit" aria-hidden="true" />
        <div className="alt-ic">
          <p className="alt-ad">{S.ad}</p>
          <p>
            <TelLink />
          </p>
          <InstagramLink />
          <p className="kucuk">
            © <Yil /> {S.ad}
          </p>
        </div>
        <KvkkLinki />
      </footer>
      <Altbar />
    </>
  );
}

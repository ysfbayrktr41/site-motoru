"use client";

import { KATEGORILER } from "../kategoriler";
import { grupla, sureYazi } from "../lib/bicim";
import { Ikon } from "../bilesenler/Ikon";
import { RandevuFormu } from "../bilesenler/TembelForm";
import { FiyatEtiket, FiyatNotu } from "../bilesenler/Fiyat";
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
   Diş kliniği — hero'da üst çene diş şeması (FDI numaralarıyla).
   Derin çam yeşili, mine beyazı, nane ve diş eti pembesi.
   ===================================================================== */

// Üst çene: ekranda soldan sağa 17 … 11 | 21 … 27
const DISLER = (() => {
  const no = [17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27];
  const gen = [27, 26, 21, 20, 19, 16, 18, 18, 16, 19, 20, 21, 26, 27].map((g) => g * 1.55);
  const cx = 200;
  const cy = 262;
  const a = 152;
  const b = 196;
  return no.map((n, i) => {
    const t = Math.PI * (0.93 - (0.86 * i) / 13); // ~167° → ~13°
    const x = cx + a * Math.cos(t);
    const y = cy - b * Math.sin(t);
    const aci = (Math.atan2(b * Math.cos(t), a * Math.sin(t)) * 180) / Math.PI; // teğete dik
    const lx = cx + (a + 40) * Math.cos(t);
    const ly = cy - (b + 40) * Math.sin(t);
    return { n, x: +x.toFixed(1), y: +y.toFixed(1), w: gen[i], aci: +(-aci).toFixed(1), lx: +lx.toFixed(1), ly: +ly.toFixed(1) };
  });
})();

function DisSemasi() {
  return (
    <svg className="sema" viewBox="0 -10 400 300" aria-hidden="true">
      <path className="sema-damak" d="M 92 272 A 108 152 0 0 1 308 272" pathLength={100} />
      {DISLER.map((d, i) => (
        <g
          key={d.n}
          transform={`translate(${d.x} ${d.y}) rotate(${d.aci})`}
          className={d.n === 16 ? "dis isaretli" : "dis"}
          style={{ ["--t" as string]: i }}
        >
          {d.n === 16 && <circle className="isaret-halka surekli" r={d.w * 0.95} />}
          <rect x={-d.w / 2} y={-d.w * 0.62} width={d.w} height={d.w * 1.24} rx={d.w * 0.42} />
        </g>
      ))}
      {DISLER.map((d) => (
        <text key={"t" + d.n} x={d.lx} y={d.ly + 4} className="sema-no" textAnchor="middle">
          {d.n}
        </text>
      ))}
    </svg>
  );
}

export default function DisKlinigi() {
  const { S, ogeler } = useSite();
  const tanim = KATEGORILER.dis.randevu!;
  const tedaviler = grupla(ogeler.hizmet, (h) => h.grup);
  const g = gorsel(S.gorseller?.hero);

  return (
    <>
      <AtlaLinki />
      <header className="ust">
        <a className="marka" href="#">
          <Ikon ad="tooth" />
          <span>{S.kisaAd}</span>
        </a>
        <nav aria-label="Sayfa içi">
          <a href="#tedaviler">Tedaviler</a>
          <a href="#randevu">Randevu</a>
          <a href="#konum">Ulaşım</a>
        </nav>
        <TelLink className="ust-tel" aria-label={"Telefon: " + S.telefon}>
          <Ikon ad="phone" />
          <span>{S.telefon}</span>
        </TelLink>
      </header>

      <main id="icerik">
        <section className="hero" aria-labelledby="h1" data-dongu="">
          <div className="hero-metin">
            <PuanRozeti />
            <h1 id="h1" data-giris="b">
              <span className="h1-ad">{S.kisaAd}</span>
              <span className="h1-alt">{S.altBaslik || "Ağız ve diş sağlığı polikliniği"}</span>
            </h1>
            <p className="slogan" data-giris="2">
              {S.slogan}
            </p>
            <div className="butonlar" data-giris="3">
              <a className="btn btn-mine" href="#randevu">
                <Ikon ad="calendar" />
                Muayene randevusu al
              </a>
              <TelLink className="btn btn-cizgi">
                <Ikon ad="phone" />
                Hemen ara
              </TelLink>
            </div>
            <Durum className="hero-durum" />
          </div>
          <div className={sinif("sema-kap", g.className)} style={g.style}>
            {!g.className && <DisSemasi />}
          </div>
        </section>

        <Ozellikler className="guven" id="ozellikler" etiket="Klinik hakkında" />

        <section id="tedaviler" className="tedaviler" aria-labelledby="h-ted">
          <div className="bolum-bas">
            <h2 id="h-ted">Tedaviler</h2>
            <p>
              Kesin ücret muayeneden sonra, tedavi planıyla birlikte yazılı olarak verilir.
            </p>
          </div>
          <div className="tedavi-liste" data-acil="dizi">
            {tedaviler.map(([grup, liste]) => (
              <section className="tedavi-grup" key={grup}>
                <h3>{grup}</h3>
                <ul>
                  {liste.map((h) => (
                    <li key={h.id}>
                      <div className="tedavi-satir">
                        <span className="tedavi-ad">{h.ad}</span>
                        <FiyatEtiket oge={h} className="tedavi-fiyat" sor={false} />
                      </div>
                      {(h.sure || h.aciklama) && (
                        <p className="tedavi-not">{[sureYazi(h.sure), h.aciklama].filter(Boolean).join(" · ")}</p>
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
            <h2 id="h-ekip">Kliniğimiz</h2>
            {S.hakkimizda && <p className="ekip-metin">{S.hakkimizda}</p>}
            {S.ekip && S.ekip.length > 0 && (
              <ul className="ekip-liste">
                {S.ekip.map((e) => (
                  <li key={e.ad}>
                    <b>{e.ad}</b>
                    {e.unvan && <span>{e.unvan}</span>}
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
            <p className="randevu-ek">
              Diş ağrısı ya da şişlik gibi acil bir durumda form yerine{" "}
              <TelLink>doğrudan arayın</TelLink>.
            </p>
          </div>
          <RandevuFormu butonSinifi="btn btn-derin" />
        </section>

        <section id="konum" className="konum" aria-labelledby="h-kon">
          <div>
            <h2 id="h-kon">Ulaşım ve saatler</h2>
            <Adres />
            <Durum className="durum-satir" />
            <Saatler />
            <YolLink className="btn btn-derin">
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
        <p>
          <WaLink>
            <Ikon ad="whatsapp" /> WhatsApp
          </WaLink>
        </p>
        <InstagramLink />
        <p className="kucuk">
          © <Yil /> {S.ad}. Sitedeki bilgiler genel bilgilendirme amaçlıdır; tanı ve tedavi için muayene gerekir.
        </p>
        <SaglikKunye />
      </footer>
      <Altbar />
    </>
  );
}

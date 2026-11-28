"use client";

import { KATEGORILER } from "../kategoriler";
import { grupla, sureYazi } from "../lib/bicim";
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
  KvkkLinki,
} from "../bilesenler/ortak";

/* Kuaför & güzellik salonu — kemer çerçeve, erik / pudra / şampanya */

export default function Kuafor() {
  const { S, ogeler } = useSite();
  const F = useFiyat();
  const tanim = KATEGORILER.kuafor.randevu!;
  const hizmetler = ogeler.hizmet || [];
  const g = gorsel(S.gorseller?.hero);

  return (
    <>
      <AtlaLinki />
      <header className="ust">
        <a className="marka" href="#">
          {S.ad}
        </a>
        <nav aria-label="Sayfa içi">
          <a href="#fiyatlar-bolum">{F.hicFiyatYok(hizmetler) ? "Hizmetler" : "Fiyatlar"}</a>
          <a href="#randevu">Randevu</a>
          <a href="#konum">Konum</a>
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
              <span className="h1-alt">{S.altBaslik || "Kuaför & Güzellik"}</span>
            </h1>
            <p className="slogan" data-giris="2">
              {S.slogan}
            </p>
            <div className="butonlar" data-giris="3">
              <a className="btn btn-dolu" href="#randevu">
                <Ikon ad="calendar" />
                Online randevu al
              </a>
              <WaLink className="btn btn-cizgi">
                <Ikon ad="whatsapp" />
                WhatsApp&apos;tan yaz
              </WaLink>
            </div>
            <Durum className="hero-durum" />
          </div>
          <div className={sinif("kemer", "surekli", g.className)} style={g.style} role="img" aria-label="Salon görseli">
            {!g.className && (
              <svg className="kemer-sac" viewBox="0 0 300 400" aria-hidden="true">
                {/* fönle verilmiş dalga: beş tutam, sırayla çizilir */}
                <path style={{ ["--s" as string]: 0 }} d="M40 400C60 330 20 290 60 230S150 160 120 100 170 30 230 20" pathLength={1} />
                <path style={{ ["--s" as string]: 1 }} d="M80 400C95 335 60 295 98 238S180 170 156 112 196 48 252 44" pathLength={1} />
                <path style={{ ["--s" as string]: 2 }} d="M122 400C132 342 102 302 136 248S208 182 190 126 222 70 268 70" pathLength={1} />
                <path style={{ ["--s" as string]: 3 }} d="M166 400C172 350 146 312 176 260S236 196 224 144 250 96 284 98" pathLength={1} />
                <path style={{ ["--s" as string]: 4 }} d="M212 400C214 358 192 324 218 274S264 212 258 164 276 124 300 128" pathLength={1} />
              </svg>
            )}
          </div>
        </section>

        <section id="fiyatlar-bolum" className="bolum fiyat-bolum" aria-labelledby="h-fiyat">
          <div className="bolum-bas">
            <h2 id="h-fiyat">{F.hicFiyatYok(hizmetler) ? "Hizmetler" : "Hizmetler ve fiyatlar"}</h2>
            <p>
              {F.hicFiyatYok(hizmetler)
                ? "Ücret saç uzunluğuna ve kullanılan ürüne göre değişir; sorun, hemen yazalım."
                : "Fiyatlar güncel; saç uzunluğu ve kullanılan ürüne göre değişebilir."}{" "}
              Bir hizmetin altındaki bağlantıyla doğrudan randevu alabilirsiniz.
            </p>
          </div>
          <div id="fiyatlar" className="fiyatlar" data-acil="dizi">
            {grupla(hizmetler, (h) => h.grup).map(([grup, liste]) => (
              <section className="fgrup" key={grup}>
                <h3>{grup}</h3>
                <ul>
                  {liste.map((h) => {
                    const not = [sureYazi(h.sure), h.aciklama].filter(Boolean).join(" · ");
                    return (
                      <li key={h.id}>
                        <div className="fsatir">
                          <span className="fad">{h.ad}</span>
                          {F.yaz(h) && (
                            <>
                              <span className="fnokta" aria-hidden="true" />
                              <span className="ffiyat">{F.yaz(h)}</span>
                            </>
                          )}
                        </div>
                        {not && <p className="fnot">{not}</p>}
                        <button type="button" className="frandevu rz-git" onClick={() => randevuyaGit(h.id)}>
                          {h.ad} için randevu al
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
          <FiyatNotu liste={hizmetler} />
        </section>

        <section className="bolum hakkinda" aria-labelledby="h-hak" data-acil="">
          <h2 id="h-hak">Salonda sizi neler bekliyor</h2>
          {S.hakkimizda && <p>{S.hakkimizda}</p>}
          <Ozellikler className="ozellikler" id="ozellikler" />
        </section>

        <section id="randevu" className="bolum randevu" aria-labelledby="h-ran">
          <div className="randevu-kart" data-acil="">
            <h2 id="h-ran">{tanim.baslik}</h2>
            <p>{tanim.aciklama}</p>
            <RandevuFormu butonSinifi="btn btn-dolu" />
          </div>
        </section>

        <section id="konum" className="bolum konum" aria-labelledby="h-kon">
          <div className="saat-kutu">
            <h2 id="h-kon">Bizi nerede bulursunuz</h2>
            <Durum className="durum-satir" />
            <Saatler />
            <Adres />
            <YolLink className="btn btn-cizgi-koyu">
              <Ikon ad="yol" />
              Yol tarifi al
            </YolLink>
          </div>
          <Harita className="kemer-harita" />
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

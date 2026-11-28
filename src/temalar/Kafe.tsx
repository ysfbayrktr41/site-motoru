"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { KATEGORILER } from "../kategoriler";
import { grupla, slug } from "../lib/bicim";
import { Ikon } from "../bilesenler/Ikon";
import { RandevuFormu } from "../bilesenler/TembelForm";
import { gecis } from "../lib/gecis";
import { FiyatEtiket, FiyatNotu, useFiyat } from "../bilesenler/Fiyat";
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

/* Kafe & kahvaltı — çini deseni üstünde tabak, sekmeli menü */

export default function Kafe() {
  const { S, ogeler } = useSite();
  const F = useFiyat();
  const tanim = KATEGORILER.kafe.randevu!;
  const menu = grupla(ogeler.menu, (u) => u.grup);
  const [secili, setSecili] = useState(0);
  const sekmeler = useRef<(HTMLButtonElement | null)[]>([]);
  const g = gorsel(S.gorseller?.hero);
  const aktif = Math.min(secili, Math.max(0, menu.length - 1));

  const tus = (e: KeyboardEvent, i: number) => {
    const j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (j === null) return;
    const h = (j + menu.length) % menu.length;
    gecis(() => setSecili(h));
    sekmeler.current[h]?.focus();
  };

  return (
    <>
      <AtlaLinki />
      <header className="ust">
        <a className="marka" href="#">
          <svg className="bardak" viewBox="0 0 24 32" aria-hidden="true">
            <path d="M5 4h14l-2 9c-.6 2.6-.6 4.4 0 7l1.5 8H5.5L7 20c.6-2.6.6-4.4 0-7z" />
            <path d="M5.6 7h12.8l-1.2 5.5H6.8z" className="cay" />
            <path d="M3 30h18" />
          </svg>
          <span>{S.kisaAd}</span>
        </a>
        <nav aria-label="Sayfa içi">
          <a href="#menu">Menü</a>
          <a href="#randevu">Yer ayırt</a>
          <a href="#konum">Konum</a>
        </nav>
      </header>

      <main id="icerik">
        <section className="hero" aria-labelledby="h1" data-dongu="">
          <div className={sinif("cini", g.className)} style={g.style} aria-hidden="true" />
          <div className="tabak">
            {S.altBaslik && <p className="alt-baslik">{S.altBaslik}</p>}
            <h1 id="h1" data-giris="b">
              {S.kisaAd}
            </h1>
            <p className="slogan" data-giris="2">
              {S.slogan}
            </p>
          </div>
          <svg className="cay-bardagi" viewBox="0 0 80 150" aria-hidden="true">
            {/* buhar: üç ince tül, sırayla yükselip kaybolur */}
            <g className="buhar">
              <path className="surekli" d="M30 44c-8-10 8-16 0-26s6-14 2-20" />
              <path className="surekli" d="M41 46c-7-11 9-17 1-28s5-12 3-18" />
              <path className="surekli" d="M52 44c-8-10 7-15 0-25s6-13 2-19" />
            </g>
            <ellipse className="tabakcik" cx="40" cy="140" rx="36" ry="7" />
            <path className="cam" d="M16 56h48l-6 26c-2 9-2 15 0 24l5 30H17l5-30c2-9 2-15 0-24z" />
            <clipPath id="cay-ic">
              <path d="M18 62h44l-5 21c-2 9-2 14 0 23l4.5 27h-42l4.5-27c2-9 2-14 0-23z" />
            </clipPath>
            <g clipPath="url(#cay-ic)">
              <rect className="cay-dolu" x="10" y="66" width="60" height="72" />
            </g>
            <path className="parilti" d="M24 64l-3 14" />
          </svg>
          <div className="hero-alt">
            <div className="butonlar" data-giris="3">
              <a className="btn btn-cay" href="#randevu">
                <Ikon ad="calendar" />
                Yer ayırt
              </a>
              <WaLink className="btn btn-beyaz">
                <Ikon ad="whatsapp" />
                WhatsApp&apos;tan yaz
              </WaLink>
            </div>
            <div className="bilgi-satir">
              <PuanRozeti />
              <Durum className="hero-durum" />
            </div>
          </div>
        </section>

        <Ozellikler className="ozellikler" id="ozellikler" etiket="Öne çıkanlar" />

        <section id="menu" className="menu" aria-labelledby="h-menu">
          <h2 id="h-menu">Menü</h2>
          <div className="sekmeler" role="tablist" aria-label="Menü kategorileri" id="sekmeler">
            {menu.map(([k], i) => (
              <button
                key={k}
                ref={(el) => {
                  sekmeler.current[i] = el;
                }}
                className="sekme"
                role="tab"
                id={"t-" + slug(k)}
                aria-controls={"p-" + slug(k)}
                aria-selected={i === aktif}
                tabIndex={i === aktif ? 0 : -1}
                onClick={() => gecis(() => setSecili(i))}
                onKeyDown={(e) => tus(e, i)}
              >
                {i === aktif && <span className="sekme-isaret" aria-hidden="true" />}
                {k}
              </button>
            ))}
          </div>
          <div id="paneller">
            {menu.map(([k, urunler], i) => (
              <div className="panel" data-vt="panel" role="tabpanel" id={"p-" + slug(k)} aria-labelledby={"t-" + slug(k)} hidden={i !== aktif} key={k}>
                {S.grupNotlari?.[k] && <p className="panel-not">{S.grupNotlari[k]}</p>}
                <ul className="urunler" data-acil="dizi">
                  {urunler.map((u) => (
                    <li className="urun" key={u.id}>
                      <h3>
                        {u.ad}
                        {u.etiket && <span className="etiket">{u.etiket}</span>}
                      </h3>
                      <FiyatEtiket oge={u} className="f" sor={false} />
                      {u.aciklama && <p>{u.aciklama}</p>}
                      <MenuBilgi o={u} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <FiyatNotu liste={ogeler.menu} className="menu-not" />
          {!F.hicFiyatYok(ogeler.menu) && <p className="menu-not">Fiyatlar Türk lirasıdır, servis ücreti alınmaz.</p>}
        </section>

        <section id="randevu" className="yer" aria-labelledby="h-yer" data-acil="">
          <div className="yer-metin">
            <h2 id="h-yer">{tanim.baslik}</h2>
            <p>{tanim.aciklama}</p>
          </div>
          <RandevuFormu butonSinifi="btn btn-cay" />
        </section>

        <section id="konum" className="konum" aria-labelledby="h-kon">
          <div className="konum-kart">
            <h2 id="h-kon">Bizi bulun</h2>
            <Adres />
            <Durum className="durum-satir" />
            <Saatler />
            <YolLink className="btn btn-mavi">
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
        <InstagramLink metin=" Instagram'da bizi takip edin" />
        <p className="kucuk">
          © <Yil /> {S.ad}
        </p>
        <KvkkLinki />
      </footer>
      <Altbar />
    </>
  );
}

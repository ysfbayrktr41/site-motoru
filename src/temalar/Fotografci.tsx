"use client";

import { useMemo, useRef, useState } from "react";
import { KATEGORILER } from "../kategoriler";
import { gecis } from "../lib/gecis";
import type { Oge } from "../tipler";
import { grupla, sureYazi } from "../lib/bicim";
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
  randevuyaGit,
  sinif,
  KvkkLinki,
} from "../bilesenler/ortak";

/* =====================================================================
   Fotoğrafçı — "kontakt baskı". Hero'da negatif film şeridi, portfolyo
   bir kontakt baskı yaprağı; seçilen kare kırmızı yağlı kalemle işaretlenir.
   Görsel yoksa kareler kategori rengine göre çizilir.
   ===================================================================== */

function Kare({ o, buyuk = false }: { o: Oge; buyuk?: boolean }) {
  if (o.gorsel) {
    return (
      <span
        className={sinif("kare-resim", buyuk && "kare-buyuk")}
        role="img"
        aria-label={o.ad}
        style={{ backgroundImage: `url("${o.gorsel.replace(/"/g, "%22")}")` }}
      />
    );
  }
  return (
    <span
      className={sinif("kare-resim", "kare-cizim", buyuk && "kare-buyuk")}
      style={{ ["--r" as string]: o.renk || "#5E7F86" }}
      aria-hidden="true"
    />
  );
}

export default function Fotografci() {
  const { S, ogeler } = useSite();
  const F = useFiyat();
  const tanim = KATEGORILER.fotografci.randevu!;
  const galeri = useMemo(() => ogeler.galeri || [], [ogeler.galeri]);
  const paketler = grupla(ogeler.hizmet, (h) => h.grup);
  const kategoriler = useMemo(() => Array.from(new Set(galeri.map((g) => g.grup).filter(Boolean))) as string[], [galeri]);
  const [filtre, setFiltre] = useState("");
  const [acik, setAcik] = useState<Oge | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const gorunen = galeri.filter((g) => !filtre || g.grup === filtre);
  const serit = galeri.slice(0, 5);
  // kenar baskısı: film üreticilerinin kare numaraları (24, 24A, 25 …)
  const kareNo = (i: number) => `${12 + Math.floor(i / 2)}${i % 2 ? "A" : ""}`;

  const ac = (o: Oge) => {
    setAcik(o);
    dlg.current?.showModal();
  };

  return (
    <>
      <AtlaLinki />
      <header className="ust">
        <a className="marka" href="#">
          <Ikon ad="camera" />
          <span>{S.kisaAd}</span>
        </a>
        <nav aria-label="Sayfa içi">
          <a href="#portfolyo">Portfolyo</a>
          <a href="#paketler">Paketler</a>
          <a href="#randevu">Randevu</a>
        </nav>
        <TelLink className="ust-tel" aria-label={"Telefon: " + S.telefon}>
          <Ikon ad="phone" />
          <span>{S.telefon}</span>
        </TelLink>
      </header>

      <main id="icerik">
        <section className="hero" aria-labelledby="h1">
          <div className="hero-metin">
            <p className="alt-baslik" data-giris="1">
              {S.altBaslik || "Fotoğraf stüdyosu"}, {S.ilce}
            </p>
            <h1 id="h1" data-giris="b">
              {S.kisaAd}
            </h1>
            <p className="slogan" data-giris="2">
              {S.slogan}
            </p>
            <div className="butonlar" data-giris="3">
              <a className="btn btn-negatif" href="#randevu">
                <Ikon ad="calendar" />
                Çekim randevusu al
              </a>
              <WaLink className="btn btn-cizgi">
                <Ikon ad="whatsapp" />
                WhatsApp&apos;tan yaz
              </WaLink>
            </div>
            <div className="hero-bilgi">
              <PuanRozeti />
              <Durum />
            </div>
          </div>
          {serit.length > 0 && (
            <div className="film" aria-hidden="true" data-giris="4">
              <div className="film-serit">
                {serit.map((o, i) => (
                  <span className="film-kare" key={o.id}>
                    <Kare o={o} />
                    <span className="kenar-no">{kareNo(i)}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        <section id="portfolyo" className="portfolyo" aria-labelledby="h-port">
          <div className="bolum-bas">
            <h2 id="h-port">Portfolyo</h2>
            {kategoriler.length > 1 && (
              <div className="filtre" role="group" aria-label="Kategori seç">
                {["", ...kategoriler].map((k) => (
                  <button
                    key={k || "hepsi"}
                    type="button"
                    className="filtre-cip"
                    aria-pressed={filtre === k}
                    onClick={() => gecis(() => setFiltre(k))}
                  >
                    {k || "Hepsi"}
                  </button>
                ))}
              </div>
            )}
          </div>
          <ul className="kontakt" data-acil="dizi">
            {gorunen.map((o, i) => (
              <li key={o.id} style={{ ["--vt" as string]: "kare-" + String(o.id).replace(/[^a-zA-Z0-9_-]/g, "") }}>
                <button type="button" className="kontakt-kare" onClick={() => ac(o)} aria-label={`${o.ad} — büyüt`}>
                  <Kare o={o} />
                  <svg className="kalem" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path pathLength={100} d="M8 52 C 6 18, 88 6, 93 46 C 97 82, 22 96, 9 62 C 6 50, 20 30, 44 26" />
                  </svg>
                </button>
                <p className="kontakt-alt">
                  <span className="kenar-no">{kareNo(i)}</span>
                  <span>{o.ad}</span>
                </p>
              </li>
            ))}
          </ul>
          <dialog
            ref={dlg}
            className="buyutec"
            onClose={() => setAcik(null)}
            onClick={(e) => e.target === dlg.current && dlg.current?.close()}
          >
            {acik && (
              <figure>
                <Kare o={acik} buyuk />
                <figcaption>
                  <b>{acik.ad}</b>
                  {acik.grup && <span>{acik.grup}</span>}
                </figcaption>
              </figure>
            )}
            <button type="button" className="buyutec-kapat" onClick={() => dlg.current?.close()} aria-label="Kapat">
              <Ikon ad="x" />
            </button>
          </dialog>
        </section>

        <section id="paketler" className="paketler" aria-labelledby="h-pak">
          <h2 id="h-pak">{F.hicFiyatYok(ogeler.hizmet) ? "Paketler" : "Paketler ve fiyatlar"}</h2>
          <p className="aciklama">Tüm paketlerde ham kareler ayıklanır, seçilenler renk düzeltmesiyle teslim edilir.</p>
          <div className="paket-liste">
            {paketler.map(([grup, liste]) => (
              <section className="paket-grup" key={grup}>
                <h3>{grup}</h3>
                <ul>
                  {liste.map((h) => (
                    <li key={h.id}>
                      <div className="paket-satir">
                        <span className="paket-ad">{h.ad}</span>
                        <FiyatEtiket oge={h} className="paket-fiyat" />
                      </div>
                      {(h.sure || h.aciklama) && (
                        <p className="paket-not">{[sureYazi(h.sure), h.aciklama].filter(Boolean).join(" · ")}</p>
                      )}
                      <button type="button" className="rz-git paket-git" onClick={() => randevuyaGit(h.id)}>
                        Bu paketle randevu al
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <section id="randevu" className="cekim" aria-labelledby="h-cek">
          <div className="cekim-metin">
            <h2 id="h-cek">{tanim.baslik}</h2>
            <p>{tanim.aciklama}</p>
            {S.hakkimizda && <p className="hakkinda">{S.hakkimizda}</p>}
          </div>
          <RandevuFormu butonSinifi="btn btn-negatif" />
        </section>

        <section id="konum" className="konum" aria-labelledby="h-kon">
          <div>
            <h2 id="h-kon">Stüdyoya gelin</h2>
            <Adres />
            <Durum className="durum-satir" />
            <Saatler />
            <YolLink className="btn btn-siyanur">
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
        <InstagramLink metin=" Instagram'da son çekimler" />
        <p className="kucuk">
          © <Yil /> {S.ad}
        </p>
        <KvkkLinki />
      </footer>
      <Altbar />
    </>
  );
}

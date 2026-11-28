"use client";

import { useMemo, useState } from "react";
import { KATEGORILER } from "../kategoriler";
import { gecis } from "../lib/gecis";
import { Ikon } from "../bilesenler/Ikon";
import { RandevuFormu } from "../bilesenler/TembelForm";
import { FiyatEtiket } from "../bilesenler/Fiyat";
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
  ilanLinki,
  randevuyaGit,
  sinif,
  useWaForm,
  KvkkLinki,
} from "../bilesenler/ortak";

/* Emlak ofisi — petrol / tabela sarısı, filtrelenebilir ilanlar, yer gösterme randevusu */

const CEPHE: Record<string, string> = { Daire: "#9FB7BD", Villa: "#C9A27E", Dükkan: "#8E9AAF" };

export default function Emlak() {
  const { S, ogeler, randevu } = useSite();
  const tanim = KATEGORILER.emlak.randevu!;
  const ilanlar = useMemo(() => ogeler.ilan || [], [ogeler.ilan]);
  const g = gorsel(S.gorseller?.hero);
  const [tip, setTip] = useState("");
  const [tur, setTur] = useState("");
  const turler = useMemo(() => Array.from(new Set(ilanlar.map((i) => i.emlakTur).filter(Boolean))) as string[], [ilanlar]);
  const gorunen = ilanlar.filter((i) => (!tip || i.tip === tip) && (!tur || i.emlakTur === tur));

  const mulkGonder = useWaForm(
    (d) =>
      `Merhaba, mülkümü ${d.islem === "Satmak" ? "satmak" : "kiraya vermek"} istiyorum, değerleme rica ediyorum.\n` +
      `Tür: ${d.tur}\nMahalle: ${d.mahalle}` +
      (d.oda ? `\nOda: ${d.oda}` : "") +
      (d.m2 ? `\nBrüt: ${d.m2} m²` : "") +
      `\nAd Soyad: ${d.isim}`,
  );

  return (
    <>
      <AtlaLinki />
      <header className="ust">
        <a className="marka" href="#">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="11" cy="16" r="6" />
            <circle cx="11" cy="16" r="2" />
            <path d="M17 16h12M24 16v5M28 16v4" />
          </svg>
          <span>{S.kisaAd}</span>
        </a>
        <nav aria-label="Sayfa içi">
          <a href="#ilanlar">İlanlar</a>
          {randevu.acik && <a href="#randevu">Yer gösterme</a>}
          <a href="#sat-kirala">Mülkünü değerlendir</a>
          <a href="#ofis">Ofis</a>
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
              {S.ad}
            </h1>
            <p className="slogan" data-giris="2">
              {S.slogan}
            </p>
            <div className="butonlar" data-giris="3">
              <TelLink className="btn btn-sari">
                <Ikon ad="phone" />
                Hemen ara
              </TelLink>
              <WaLink className="btn btn-cizgi">
                <Ikon ad="whatsapp" />
                WhatsApp&apos;tan yaz
              </WaLink>
            </div>
          </div>
          <form
            className="arama"
            id="arama"
            data-giris="4"
            aria-label="İlan ara"
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById("ilanlar")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <p className="arama-bas">Ne arıyorsunuz?</p>
            <div className="segment" role="radiogroup" aria-label="İşlem türü">
              {[
                ["", "Tümü"],
                ["Satılık", "Satılık"],
                ["Kiralık", "Kiralık"],
              ].map(([v, e]) => (
                <label key={e}>
                  <input type="radio" name="tip" value={v} checked={tip === v} onChange={() => gecis(() => setTip(v))} />
                  <span>{e}</span>
                </label>
              ))}
            </div>
            <label className="arama-sec">
              Emlak türü
              <select name="tur" value={tur} onChange={(e) => {
                  const v = e.target.value;
                  gecis(() => setTur(v));
                }}>
                <option value="">Hepsi</option>
                {turler.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <button className="btn btn-sari" type="submit">
              İlanları göster
            </button>
          </form>
        </section>

        <Ozellikler className="guven" id="ozellikler" etiket="Neden biz" />

        <section id="ilanlar" className="ilanlar" aria-labelledby="h-ilan">
          <div className="ilan-bas">
            <h2 id="h-ilan">Güncel ilanlar</h2>
            <p className="ilan-sayac" aria-live="polite">
              {gorunen.length} ilan listeleniyor
            </p>
          </div>
          <ul id="ilan-liste" className="ilan-liste" data-acil="dizi">
            {gorunen.map((i) => {
              const arsa = /arsa|tarla/i.test(i.emlakTur || "");
              const kiralik = /kira/i.test(i.tip || "");
              const olcu = [i.oda, i.m2 ? `${i.m2} m²` : "", i.kat ? `Kat: ${i.kat}` : "", ...(i.ozellik || [])].filter(Boolean);
              return (
                <li className="ilan" key={i.id} data-egim="" style={{ ["--vt" as string]: "ilan-" + String(i.id).replace(/[^a-zA-Z0-9_-]/g, "") }}>
                  <div
                    className={sinif("ilan-gorsel", !i.gorsel && "bos", arsa && "arsa")}
                    style={
                      i.gorsel
                        ? { backgroundImage: `url("${i.gorsel.replace(/"/g, "%22")}")` }
                        : { ["--cephe" as string]: CEPHE[i.emlakTur || ""] || "#9FB7BD" }
                    }
                    role={i.gorsel ? "img" : undefined}
                    aria-label={i.gorsel ? i.ad : undefined}
                  >
                    <span className={"etiket " + (kiralik ? "kiralik" : "satilik")}>
                      {String(i.tip || "Satılık").toLocaleUpperCase("tr-TR")}
                    </span>
                    {i.no && <span className="ilan-no">İlan {i.no}</span>}
                  </div>
                  <div className="ilan-govde">
                    <p className="ilan-yer">
                      <Ikon ad="pin" />
                      {[i.mahalle, S.ilce].filter(Boolean).join(", ")} · {i.emlakTur}
                    </p>
                    <h3>
                      <a className="ilan-baslik-link" href={ilanLinki(i)}>
                        {i.ad}
                      </a>
                    </h3>
                    <p className="ilan-fiyat">
                      <FiyatEtiket oge={i} />
                    </p>
                    <ul className="olcu">
                      {olcu.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>
                    <div className="ilan-aksiyon">
                      {randevu.acik ? (
                        <button type="button" className="wa" onClick={() => randevuyaGit(i.id)}>
                          <Ikon ad="calendar" />
                          Görmeye gel
                        </button>
                      ) : null}
                      <WaLink
                        className={randevu.acik ? "detay" : "wa"}
                        mesaj={`Merhaba, ${i.no ? i.no + " numaralı " : ""}"${i.ad}" ilanı hakkında bilgi almak istiyorum.`}
                      >
                        <Ikon ad="whatsapp" />
                        Sor
                      </WaLink>
                      <a className="detay" href={ilanLinki(i)} aria-label={`${i.ad}: ilan ayrıntıları`}>
                        İncele
                      </a>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {gorunen.length === 0 && (
            <p className="bos-mesaj">
              Bu kriterde şu an ilan yok. Aradığınızı yazın, yeni portföy gelince ilk size haber verelim.{" "}
              <WaLink mesaj="Merhaba, aradığım mülk: ">WhatsApp&apos;tan yazın</WaLink>
            </p>
          )}
        </section>

        {randevu.acik && (
          <section id="randevu" className="gosterim" aria-labelledby="h-gos">
            <div className="gosterim-metin">
              <h2 id="h-gos">{tanim.baslik}</h2>
              <p>{tanim.aciklama}</p>
            </div>
            <RandevuFormu butonSinifi="btn btn-petrol" />
          </section>
        )}

        <section id="sat-kirala" className="cta" aria-labelledby="h-cta">
          <div className="tabela" aria-hidden="true">
            <span>SATILIK</span>
            <span>KİRALIK</span>
          </div>
          <div className="cta-metin">
            <h2 id="h-cta">Mülkünüzü satalım ya da kiraya verelim</h2>
            <p>Evinizin, arsanızın değerini ücretsiz çıkaralım. Fotoğraf çekimi, ilan ve gösterim bizden.</p>
          </div>
          <form id="mulk-form" className="form" onSubmit={mulkGonder}>
            <div className="segment segment-koyu" role="radiogroup" aria-label="Ne yapmak istiyorsunuz">
              <label>
                <input type="radio" name="islem" value="Satmak" defaultChecked />
                <span>Satmak istiyorum</span>
              </label>
              <label>
                <input type="radio" name="islem" value="Kiraya vermek" />
                <span>Kiraya vermek istiyorum</span>
              </label>
            </div>
            <div className="form-ikili">
              <label>
                Mülk türü
                <select name="tur">
                  <option>Daire</option>
                  <option>Villa / müstakil</option>
                  <option>Arsa / tarla</option>
                  <option>Dükkan / ofis</option>
                </select>
              </label>
              <label>
                Mahalle
                <input type="text" name="mahalle" required placeholder="Örn. Köseköy" />
              </label>
            </div>
            <div className="form-ikili">
              <label>
                Oda sayısı
                <input type="text" name="oda" placeholder="Örn. 3+1" />
              </label>
              <label>
                Brüt m²
                <input type="number" name="m2" inputMode="numeric" min={1} />
              </label>
            </div>
            <label>
              Ad Soyad
              <input type="text" name="isim" autoComplete="name" required />
            </label>
            <button className="btn btn-petrol" type="submit">
              <Ikon ad="whatsapp" />
              Ücretsiz değerleme iste
            </button>
          </form>
        </section>

        <section id="ofis" className="ofis" aria-labelledby="h-ofis">
          <div className="ofis-metin">
            <h2 id="h-ofis">Ofise uğrayın</h2>
            {S.hakkimizda && <p>{S.hakkimizda}</p>}
            {S.yetkiBelgeNo && <p className="belge">Taşınmaz Ticareti Yetki Belgesi No: {S.yetkiBelgeNo}</p>}
            <Adres satir />
            <Durum className="durum-satir" />
            <Saatler />
            <YolLink className="btn btn-petrol">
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
          © <Yil /> {S.ad}. İlan bilgileri bilgilendirme amaçlıdır; güncel durum için ofisimizi arayın.
        </p>
        <KvkkLinki />
      </footer>
      <Altbar />
    </>
  );
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { isoTarih, uzunTarih } from "../lib/bicim";
import { dk } from "../lib/saat";
import { Ikon } from "../bilesenler/Ikon";
import { FormHata, SiparisTamam, useSiparis } from "../bilesenler/Siparis";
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
  PuanRozeti,
  Saatler,
  TelLink,
  WaLink,
  Yil,
  YolLink,
  gorsel,
  sinif,
  AydinlatmaNotu,
  Tuzak,
  KvkkLinki,
} from "../bilesenler/ortak";

/* Çiçekçi — dönen "aynı gün teslimat" mührü, kemerli buket kartları, sipariş formu */

const OZEL = "Bütçeme göre özel buket";

export default function Cicekci() {
  const { S, ogeler, SAAT, simdi } = useSite();
  const buketler = ogeler.buket || [];
  const g = gorsel(S.gorseller?.hero);
  const sonSaat = S.ayniGunSonSaat || "17:00";
  const [buket, setBuket] = useState("");
  const [tarih, setTarih] = useState("");
  const tarihRef = useRef<HTMLInputElement>(null);
  const sip = useSiparis();

  useEffect(() => {
    if (simdi && !tarih) setTarih(isoTarih(simdi));
  }, [simdi, tarih]);

  // aynı gün teslimat geri sayımı
  let serit = "Aynı gün teslimat için son sipariş saati " + sonSaat;
  if (simdi) {
    const bugun = SAAT[(simdi.getDay() + 6) % 7];
    let son = dk(sonSaat);
    if (bugun && !bugun.gece) son = Math.min(son, dk(bugun.kapanis));
    const m = simdi.getHours() * 60 + simdi.getMinutes();
    if (bugun && m < son) {
      if (m >= dk(bugun.acilis)) {
        const kalan = son - m;
        const sa = Math.floor(kalan / 60);
        serit = `Bugün teslim için ${sa ? sa + " sa " : ""}${kalan % 60} dk içinde sipariş verin`;
      }
    } else {
      serit = "Bugünün siparişleri kapandı. Şimdi verdiğiniz sipariş ilk teslimatta yolda";
    }
  }

  const sec = (ad: string) => {
    setBuket(ad);
    document.getElementById("siparis")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => tarihRef.current?.focus({ preventScroll: true }), 500);
  };

  const gonder = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!f.reportValidity()) return;
    const d: Record<string, string> = {};
    new FormData(f).forEach((v, k) => (d[k] = String(v).trim()));
    const t = uzunTarih(d.tarih);
    sip.gonder({
      tur: "cicek",
      detay: {
        Buket: d.buket,
        "Saat aralığı": d.saat,
        Alıcı: d.alici,
        "Alıcı telefonu": d.aliciTel,
        Adres: d.adres,
        "Kart notu": d.kart,
      },
      ad: d.gonderen,
      telefon: d.telefon,
      teslim: d.tarih || null,
      ozet: `${d.buket} · ${t} (${d.saat}) · Alıcı: ${d.alici}`,
      waMesaj: `Merhaba, siteden çiçek siparişi gönderdim.\nBuket: ${d.buket}\nTeslim: ${t} (${d.saat})\nAlıcı: ${d.alici}\nGönderen: ${d.gonderen}`,
    });
  };

  return (
    <>
      <AtlaLinki />
      <div className="teslim-serit" id="teslim-serit" role="status">
        {serit}
      </div>
      <header className="ust">
        <a className="marka" href="#">
          {S.kisaAd}
        </a>
        <nav aria-label="Sayfa içi">
          <a href="#buketler">Buketler</a>
          <a href="#siparis">Sipariş</a>
          <a href="#konum">Dükkân</a>
        </nav>
      </header>

      <main id="icerik">
        <section className="hero" aria-labelledby="h1" data-dongu="">
          <div className="hero-metin">
            <PuanRozeti />
            <h1 id="h1" data-giris="b">
              <span>{S.kisaAd}</span>
              <small>{S.altBaslik || "çiçek atölyesi"}</small>
            </h1>
            <p className="slogan" data-giris="2">
              {S.slogan}
            </p>
            <div className="butonlar" data-giris="3">
              <a className="btn btn-gul" href="#siparis">
                <Ikon ad="send" />
                Sipariş ver
              </a>
              <WaLink className="btn btn-yaprak">
                <Ikon ad="whatsapp" />
                WhatsApp&apos;tan yaz
              </WaLink>
            </div>
            <Durum className="hero-durum" />
          </div>
          <div className={sinif("muhur-kap", g.className)} style={g.style}>
            <svg className="muhur surekli" viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <path id="daire" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
              </defs>
              <circle cx="100" cy="100" r="96" className="m-zemin" />
              <circle cx="100" cy="100" r="58" className="m-ic" />
              <text className="m-yazi">
                <textPath href="#daire">AYNI GÜN TESLİMAT · AYNI GÜN TESLİMAT ·</textPath>
              </text>
            </svg>
            <span className="muhur-orta" aria-hidden="true">
              <Ikon ad="truck" />
            </span>
            <p className="sr-only">Aynı gün teslimat</p>
          </div>
        </section>

        <section id="buketler" className="buketler" aria-labelledby="h-buket">
          <div className="bas">
            <h2 id="h-buket">Bugün hazırlayabileceklerimiz</h2>
            <p>Çiçekler mevsime göre küçük farklılık gösterebilir. Bütçenize göre özel buket de hazırlarız.</p>
          </div>
          <ul id="buket-liste" className="buket-liste" data-acil="dizi">
            {buketler.map((b) => {
              const r = b.renkler && b.renkler.length ? b.renkler : ["#E86A92"];
              return (
                <li className="buket" key={b.id}>
                  {b.gorsel ? (
                    <div
                      className="buket-gorsel"
                      role="img"
                      aria-label={b.ad}
                      style={{ backgroundImage: `url("${b.gorsel.replace(/"/g, "%22")}")` }}
                    />
                  ) : (
                    <div className="buket-gorsel" aria-hidden="true">
                      <span className="yesil" />
                      <span className="cicekler">
                        {[0, 1, 2, 3, 4].map((j) => (
                          <span className="cicek" key={j} style={{ ["--c" as string]: r[j % r.length] }} />
                        ))}
                      </span>
                      <span className="sargi" />
                    </div>
                  )}
                  <h3>{b.ad}</h3>
                  {b.aciklama && <p>{b.aciklama}</p>}
                  <div className="buket-alt">
                    <FiyatEtiket oge={b} className="f" />
                    <button type="button" onClick={() => sec(b.ad)}>
                      Sipariş ver
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="siparis" className="siparis" aria-labelledby="h-sip">
          <div className="sip-metin">
            <h2 id="h-sip">Sipariş ver</h2>
            <p>
              Son sipariş saati {sonSaat}: bu saate kadar gelen siparişleri aynı gün teslim ediyoruz. Formu doldurun,
              siparişiniz doğrudan bize düşsün.
            </p>
            <ul className="teslim-liste">
              {S.teslimatBolgesi && (
                <li>
                  <Ikon ad="truck" />
                  <span>Teslimat: {S.teslimatBolgesi}</span>
                </li>
              )}
              {S.teslimatUcreti && (
                <li>
                  <Ikon ad="check" />
                  <span>{S.teslimatUcreti}</span>
                </li>
              )}
              <li>
                <Ikon ad="check" />
                <span>Teslim edince fotoğrafını size gönderiyoruz</span>
              </li>
            </ul>
          </div>
          {sip.sonuc ? (
            <SiparisTamam sonuc={sip.sonuc} butonSinifi="btn btn-gul" sifirla={sip.sifirla} />
          ) : (
            <form id="siparis-form" className="form" onSubmit={gonder} data-vt="rz" aria-busy={sip.gonderiliyor || undefined}>
              <Tuzak deger={sip.tuzak} degistir={sip.setTuzak} />
              <label className="genis">
                Buket
                <select name="buket" required value={buket} onChange={(e) => setBuket(e.target.value)}>
                  <option value="">Buket seçin</option>
                  {buketler.map((b) => (
                    <option key={b.id}>{b.ad}</option>
                  ))}
                  <option>{OZEL}</option>
                </select>
              </label>
              <label>
                Teslim tarihi
                <input
                  ref={tarihRef}
                  type="date"
                  name="tarih"
                  required
                  min={simdi ? isoTarih(simdi) : undefined}
                  value={tarih}
                  onChange={(e) => setTarih(e.target.value)}
                />
              </label>
              <label>
                Saat aralığı
                <select name="saat">
                  {["Fark etmez", "09:00–12:00", "12:00–15:00", "15:00–18:00", "18:00–21:00"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Alıcının adı
                <input type="text" name="alici" required maxLength={100} />
              </label>
              <label>
                Alıcının telefonu
                <input type="tel" name="aliciTel" inputMode="tel" placeholder="05xx" maxLength={20} />
              </label>
              <label className="genis">
                Teslimat adresi
                <textarea name="adres" rows={2} required maxLength={300} placeholder="Mahalle, sokak, bina, daire" />
              </label>
              <label className="genis">
                Kart notu<span className="ops">İsteğe bağlı, karta el yazısıyla yazıyoruz</span>
                <textarea name="kart" rows={2} maxLength={200} />
              </label>
              <label>
                Adınız
                <input type="text" name="gonderen" autoComplete="name" required maxLength={100} />
              </label>
              <label>
                Telefonunuz
                <input type="tel" name="telefon" inputMode="tel" autoComplete="tel" required placeholder="05xx xxx xx xx" />
              </label>
              <FormHata hata={sip.hata} yedekWa={sip.yedekWa} butonSinifi="btn btn-gul" />
              <button className="btn btn-gul genis" type="submit" disabled={sip.gonderiliyor}>
                <Ikon ad="send" />
                {sip.gonderiliyor ? "Gönderiliyor…" : "Siparişi gönder"}
              </button>
              <AydinlatmaNotu amac="siparis" className="rz-kvkk genis" />
            </form>
          )}
        </section>

        <section id="konum" className="konum" aria-labelledby="h-kon">
          <div>
            <h2 id="h-kon">Dükkâna uğrayın</h2>
            <Adres />
            <Durum className="durum-satir" />
            <Saatler />
            <YolLink className="btn btn-yaprak">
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
        <InstagramLink metin=" Instagram'da buketlerimiz" />
        <p className="kucuk">
          © <Yil /> {S.ad}
        </p>
        <KvkkLinki />
      </footer>
      <Altbar />
    </>
  );
}

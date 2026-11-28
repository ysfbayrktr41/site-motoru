"use client";

import { useState, type FormEvent } from "react";
import { uzunTarih } from "../lib/bicim";
import { Ikon } from "../bilesenler/Ikon";
import { FormHata, SiparisTamam, useSiparis } from "../bilesenler/Siparis";
import TeslimSecimi from "../bilesenler/TeslimSecimi";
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
  AydinlatmaNotu,
  Tuzak,
  KvkkLinki,
} from "../bilesenler/ortak";

/* Pastane (ve "firin" varyantı) — fistolu kenar, katlı pasta / somun çizimi, vitrin, sipariş formu */

export default function Pastane({ firin = false }: { firin?: boolean }) {
  const { S, ogeler } = useSite();
  const F = useFiyat();
  const urunler = ogeler.urun || [];
  const g = gorsel(S.gorseller?.hero);
  const ps = S.pastaSecenek || {};
  const et = {
    kisi: S.siparisEtiket?.kisi || (firin ? "Miktar" : "Kaç kişilik?"),
    tat: S.siparisEtiket?.tat || (firin ? "Ürün" : "İç tat"),
    tema: S.siparisEtiket?.tema || "Ne için?",
  };
  const minGun = firin ? 1 : 2;

  const [teslim, setTeslim] = useState("Gelip alacağım");
  const sip = useSiparis();
  const [urunId, setUrunId] = useState("");
  const [gun, setGun] = useState("");
  const secilenUrun = urunler.find((u) => u.id === urunId);
  const enAzGun = Math.max(minGun, Math.round(Number(secilenUrun?.hazirlik) || 0));

  const gonder = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!f.reportValidity()) return;
    if (!gun) return sip.hataYaz("Teslim gününü seçin.");
    const d: Record<string, string> = {};
    new FormData(f).forEach((v, k) => (d[k] = String(v).trim()));
    d.tarih = gun;
    const tarih = uzunTarih(d.tarih);
    sip.gonder({
      tur: firin ? "firin" : "pasta",
      detay: {
        ...(secilenUrun ? { Ürün: secilenUrun.ad, _urun_id: secilenUrun.id || "" } : {}),
        [et.kisi]: d.kisi,
        [et.tat]: d.tat,
        [et.tema]: d.tema,
        Teslimat: d.teslim,
        ...(d.adres ? { Adres: d.adres } : {}),
        ...(d.yazi ? { "Pasta üstü yazı": d.yazi } : {}),
        ...(d.not ? { Not: d.not } : {}),
      },
      ad: d.isim,
      telefon: d.telefon,
      teslim: d.tarih || null,
      ozet: `${tarih} · ${secilenUrun ? secilenUrun.ad + " · " : ""}${d.kisi} · ${d.tat} · ${d.teslim}`,
      waMesaj:
        `Merhaba, siteden ${firin ? "sipariş" : "özel pasta siparişi"} gönderdim.\n` +
        (secilenUrun ? `Ürün: ${secilenUrun.ad}\n` : "") +
        `${et.kisi}: ${d.kisi}\n${et.tat}: ${d.tat}\nTeslim: ${tarih} — ${d.teslim}\nAd: ${d.isim}` +
        (firin ? "" : "\n(Örnek fotoğraf varsa ekliyorum.)"),
    });
  };

  const opt = (l?: string[]) => (
    <>
      <option value="">Seçin</option>
      {(l || []).map((x) => (
        <option key={x}>{x}</option>
      ))}
    </>
  );

  return (
    <>
      <AtlaLinki />
      <header className="ust">
        <a className="marka" href="#">
          {S.kisaAd}
        </a>
        <nav aria-label="Sayfa içi">
          <a href="#vitrin">{firin ? "Tezgâh" : "Vitrin"}</a>
          <a href="#ozel">{firin ? "Toplu sipariş" : "Özel pasta"}</a>
          <a href="#konum">Konum</a>
        </nav>
      </header>

      <main id="icerik">
        <section className="hero" aria-labelledby="h1" data-dongu="">
          <div className="hero-metin">
            <PuanRozeti />
            <h1 id="h1" data-giris="b">
              {S.kisaAd}
            </h1>
            <p className="slogan" data-giris="2">
              {S.slogan}
            </p>
            <div className="butonlar" data-giris="3">
              <TelLink className="btn btn-ahududu">
                <Ikon ad="phone" />
                Hemen ara
              </TelLink>
              <a className="btn btn-beyaz" href="#ozel">
                <Ikon ad="calendar" />
                {firin ? "Sipariş ver" : "Pasta siparişi ver"}
              </a>
            </div>
            <Durum className="hero-durum" />
          </div>
          {firin ? (
            <div className={sinif("pasta-sahne", "firin-sahne", g.className)} style={g.style} role="img" aria-label="Somun ve simit çizimi">
              <div className="ekmekler" aria-hidden="true">
                <span className="simit" />
                <span className="somun" />
                <span className="altlik" />
                <span className="ekmek-buhar">
                  <i className="surekli" />
                  <i className="surekli" />
                  <i className="surekli" />
                </span>
              </div>
            </div>
          ) : (
            <div className={sinif("pasta-sahne", g.className)} style={g.style} role="img" aria-label="Katlı pasta çizimi">
              <div className="pasta" aria-hidden="true">
                <span className="mum" />
                <span className="kat kat-3" />
                <span className="kat kat-2" />
                <span className="kat kat-1" />
                <span className="altlik" />
              </div>
            </div>
          )}
        </section>

        <section id="vitrin" className="vitrin" aria-labelledby="h-vit">
          <h2 id="h-vit">{firin ? "Bugün fırından" : "Bugün vitrinde"}</h2>
          <p className="alt-metin">
            {F.hicFiyatYok(urunler) ? "" : "Fiyatlar güncel. "}Ayırtmak için ürünün altındaki bağlantıya dokunun, WhatsApp&apos;tan yazın.</p>
          <ul id="urunler" className="urunler" data-acil="dizi">
            {urunler.map((u) => (
              <li className="urun" key={u.id}>
                {u.gorsel ? (
                  <div
                    className="urun-gorsel"
                    role="img"
                    aria-label={u.ad}
                    style={{ backgroundImage: `url("${u.gorsel.replace(/"/g, "%22")}")` }}
                  />
                ) : (
                  <div className="urun-gorsel bos">
                    <span
                      className={firin ? "dilim dilim-ekmek" : "dilim"}
                      style={{ ["--r" as string]: u.renk || (firin ? "#C98A4B" : "#F08AA0") }}
                      aria-hidden="true"
                    />
                  </div>
                )}
                <h3>{u.ad}</h3>
                {u.aciklama && <p>{u.aciklama}</p>}
                <FiyatEtiket oge={u} className="f" />
                <WaLink mesaj={`Merhaba, ${u.ad} ayırtmak istiyorum. Bugün var mı?`}>Ayırt</WaLink>
              </li>
            ))}
          </ul>
        </section>

        <section id="ozel" className="ozel" aria-labelledby="h-ozel">
          <div className="ozel-ic">
            <div className="ozel-metin">
              <h2 id="h-ozel">{firin ? "Toplu ve özel sipariş" : "Size özel pasta"}</h2>
              {S.ozelSiparisNotu && <p>{S.ozelSiparisNotu}</p>}
              <ol className="adimlar" data-acil="dizi">
                <li>Formu doldurun; siparişiniz doğrudan bize düşer.</li>
                <li>Fiyat ve {firin ? "teslim saatini" : "tasarımı"} size yazalım, onaylayın.</li>
                <li>{firin ? "Siparişiniz sıcak sıcak hazır." : "Pastanız teslim gününde hazır."}</li>
              </ol>
            </div>
            {sip.sonuc ? (
              <SiparisTamam sonuc={sip.sonuc} butonSinifi="btn btn-ahududu" sifirla={sip.sifirla} />
            ) : (
              <form id="pasta-form" className="form" onSubmit={gonder} data-vt="rz" aria-busy={sip.gonderiliyor || undefined}>
              <Tuzak deger={sip.tuzak} degistir={sip.setTuzak} />
                {urunler.length > 0 && (
                  <label className="genis">
                    {firin ? "Tezgâhtan ürün" : "Vitrinden ürün"} <span className="opsiyonel">(isteğe bağlı)</span>
                    <select value={urunId} onChange={(e) => setUrunId(e.target.value)}>
                      <option value="">{firin ? "Listede yok / karışık sipariş" : "Özel tasarım pasta"}</option>
                      {urunler.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.ad}
                          {Number(u.hazirlik) > 0 ? ` · en az ${u.hazirlik} gün önceden` : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label>
                  {et.kisi}
                  <select name="kisi" required>
                    {opt(ps.kisi)}
                  </select>
                </label>
                <label>
                  {et.tat}
                  <select name="tat" required>
                    {opt(ps.tat)}
                  </select>
                </label>
                <label>
                  {et.tema}
                  <select name="tema" required>
                    {opt(ps.tema)}
                  </select>
                </label>
                <fieldset className="genis">
                  <legend>
                    Teslim günü{" "}
                    <span className="opsiyonel">
                      {gun ? uzunTarih(gun) : `en erken ${enAzGun === 1 ? "yarın" : enAzGun + " gün sonra"}`}
                    </span>
                  </legend>
                  <TeslimSecimi enAzGun={enAzGun} gun={gun} sec={setGun} yenile={sip.hata.length} />
                </fieldset>
                <fieldset className="genis">
                  <legend>Teslimat</legend>
                  {["Gelip alacağım", "Adrese teslim"].map((t) => (
                    <label className="radyo" key={t}>
                      <input type="radio" name="teslim" value={t} checked={teslim === t} onChange={() => setTeslim(t)} /> {t}
                    </label>
                  ))}
                </fieldset>
                {teslim === "Adrese teslim" && (
                  <label className="genis">
                    Teslimat adresi
                    <textarea name="adres" rows={2} required maxLength={300} placeholder="Mahalle, sokak, bina, daire" />
                  </label>
                )}
                {!firin && (
                  <label className="genis">
                    <span>
                      Pasta üstü yazı <span className="ops">(isteğe bağlı)</span>
                    </span>
                    <input type="text" name="yazi" maxLength={40} placeholder="Örn. İyi ki doğdun Zeynep" />
                  </label>
                )}
                <label className="genis">
                  <span>
                    Not <span className="ops">({firin ? "adet, saat, dilimleme…" : "renk, figür, alerji…"})</span>
                  </span>
                  <textarea name="not" rows={3} maxLength={300} />
                </label>
                <label>
                  Ad Soyad
                  <input type="text" name="isim" autoComplete="name" required maxLength={100} />
                </label>
                <label>
                  Telefon
                  <input type="tel" name="telefon" inputMode="tel" autoComplete="tel" required placeholder="05xx xxx xx xx" />
                </label>
                <FormHata hata={sip.hata} yedekWa={sip.yedekWa} butonSinifi="btn btn-ahududu" />
                <button className="btn btn-ahududu genis" type="submit" disabled={sip.gonderiliyor}>
                  <Ikon ad="send" />
                  {sip.gonderiliyor ? "Gönderiliyor…" : "Siparişi gönder"}
                </button>
                <AydinlatmaNotu amac="siparis" className="rz-kvkk genis" />
              </form>
            )}
          </div>
        </section>

        <section id="konum" className="konum" aria-labelledby="h-kon">
          <div>
            <h2 id="h-kon">Uğrayın</h2>
            <Adres />
            <Durum className="durum-satir" />
            <Saatler />
            <YolLink className="btn btn-kakao">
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
        <InstagramLink metin={firin ? " Instagram'da fırınımız" : " Instagram'da pastalarımız"} />
        <p className="kucuk">
          © <Yil /> {S.ad}
        </p>
        <KvkkLinki />
      </footer>
      <Altbar />
    </>
  );
}

"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Oge } from "../tipler";
import { telefonDuzenle } from "../lib/bicim";
import { yol } from "../lib/ortam";
import { FiyatEtiket } from "./Fiyat";
import { Ikon } from "./Ikon";
import { useSite } from "./SiteBaglam";
import { FormHata, useSiparis } from "./Siparis";
import { AydinlatmaNotu, TelLink, Tuzak, WaLink, randevuLinki } from "./ortak";
export { ilanLinki } from "./ortak";
import { OnayIsareti } from "./OnayIsareti";

/* /ilan/?ilan=<id ya da ilan no> — emlak ilan detayı, WhatsApp ve "ilgileniyorum" formu */


const ilanEtiketi = (i: Oge) => (i.no ? `${i.no} · ${i.ad}` : i.ad);

export default function IlanSayfasi() {
  const { S, kategori, ogeler, randevu } = useSite();
  const [anahtar, setAnahtar] = useState<string | null>(null);
  useEffect(() => setAnahtar(new URLSearchParams(window.location.search).get("ilan") || ""), []);
  const ilanlar = ogeler.ilan || [];
  const ilan = anahtar ? ilanlar.find((i) => i.no === anahtar || i.id === anahtar) : undefined;

  useEffect(() => {
    if (ilan) document.title = `${ilan.ad} | ${S.ad}`;
  }, [ilan, S.ad]);

  return (
    <div className="rz-sayfa ilan-sayfa">
      <header className="rz-ust">
        <a className="rz-geri" href={yol("/#ilanlar")}>
          <Ikon ad="geri" />
          <span>Tüm ilanlar</span>
        </a>
        <TelLink className="rz-ust-tel">
          <Ikon ad="phone" />
          <span>{S.telefon}</span>
        </TelLink>
      </header>
      <main id="icerik" className="rz-sayfa-ic">
        {kategori !== "emlak" ? (
          <p className="rz-aciklama">Bu sayfa yalnızca emlak sitelerinde kullanılır.</p>
        ) : anahtar === null ? (
          <p className="rz-bilgi">İlan yükleniyor…</p>
        ) : !ilan ? (
          <>
            <h1 className="rz-baslik">İlan bulunamadı</h1>
            <p className="rz-aciklama">
              Bu ilan yayından kaldırılmış olabilir. <a href={yol("/#ilanlar")}>Güncel ilanlara bakın</a> ya da{" "}
              <WaLink mesaj={`Merhaba, ${anahtar} numaralı ilanı soruyorum.`}>WhatsApp&apos;tan sorun</WaLink>.
            </p>
          </>
        ) : (
          <IlanDetay ilan={ilan} randevuAcik={randevu.acik} />
        )}
      </main>
    </div>
  );
}

function IlanDetay({ ilan: i, randevuAcik }: { ilan: Oge; randevuAcik: boolean }) {
  const { S } = useSite();
  const kiralik = /kira/i.test(i.tip || "");
  const olcu = [i.emlakTur, i.oda, i.m2 ? `${i.m2} m²` : "", i.kat ? `Kat: ${i.kat}` : ""].filter(Boolean) as string[];
  const waMesaj = `Merhaba, ${i.no ? i.no + " numaralı " : ""}"${i.ad}" ilanı hakkında bilgi almak istiyorum.`;
  return (
    <article className="ilan-d" aria-labelledby="ilan-bas">
      <div
        className={"ilan-d-gorsel" + (i.gorsel ? "" : " bos")}
        style={i.gorsel ? { backgroundImage: `url("${i.gorsel.replace(/"/g, "%22")}")` } : undefined}
        role={i.gorsel ? "img" : undefined}
        aria-label={i.gorsel ? i.ad : undefined}
      >
        <span className={"etiket " + (kiralik ? "kiralik" : "satilik")}>{String(i.tip || "Satılık").toLocaleUpperCase("tr-TR")}</span>
        {i.no && <span className="ilan-no">İlan {i.no}</span>}
      </div>
      <p className="ilan-yer">
        <Ikon ad="pin" />
        {[i.mahalle, S.ilce, S.il].filter(Boolean).join(", ")}
      </p>
      <h1 id="ilan-bas" className="rz-baslik">
        {i.ad}
      </h1>
      <p className="ilan-d-fiyat">
        <FiyatEtiket oge={i} />
      </p>
      {olcu.length > 0 && (
        <ul className="olcu">
          {olcu.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      )}
      {i.aciklama && <p className="ilan-d-aciklama">{i.aciklama}</p>}
      {i.ozellik?.length ? (
        <ul className="ilan-d-ozellik">
          {i.ozellik.map((o) => (
            <li key={o}>
              <Ikon ad="check" />
              {o}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="ilan-d-butonlar">
        <WaLink className="btn btn-petrol" mesaj={waMesaj}>
          <Ikon ad="whatsapp" />
          WhatsApp&apos;tan sor{i.no ? ` (İlan ${i.no})` : ""}
        </WaLink>
        {randevuAcik && (
          <a className="btn btn-sari" href={randevuLinki(i.id)}>
            <Ikon ad="calendar" />
            Görmeye gel
          </a>
        )}
        {i.link && (
          <a className="rz-baglanti" href={i.link} target="_blank" rel="noopener">
            İlanın diğer sitedeki sayfası
          </a>
        )}
      </div>
      {S.yetkiBelgeNo && <p className="kucuk">Yetki belgesi no: {S.yetkiBelgeNo}</p>}
      <IlgiFormu ilan={i} />
    </article>
  );
}

function IlgiFormu({ ilan }: { ilan: Oge }) {
  const { S } = useSite();
  const sip = useSiparis();
  const [tercih, setTercih] = useState("Beni arayın");
  const gonder = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!f.reportValidity()) return;
    const d: Record<string, string> = {};
    new FormData(f).forEach((v, k) => (d[k] = String(v).trim()));
    sip.gonder({
      tur: "ilan",
      detay: {
        İlan: ilanEtiketi(ilan),
        _ilan_id: ilan.id || "",
        "Dönüş tercihi": tercih,
        ...(d.not ? { Not: d.not } : {}),
      },
      ad: d.isim,
      telefon: d.telefon,
      teslim: null,
      ozet: ilanEtiketi(ilan),
      waMesaj: `Merhaba, siteden "${ilanEtiketi(ilan)}" ilanıyla ilgilendiğimi yazdım. Adım: ${d.isim}, telefonum: ${telefonDuzenle(d.telefon || "")}.`,
    });
  };
  if (sip.sonuc)
    return (
      <div className="rz-kart">
        <div className="rz rz-tamam" role="status" aria-live="polite">
          <OnayIsareti />
          <h3>Talebiniz alındı</h3>
          <p className="rz-ozet">{sip.sonuc.ozet}</p>
          <p>{S.ad} danışmanı size {tercih === "Beni arayın" ? "telefonla" : "WhatsApp'tan"} dönecek.</p>
        </div>
      </div>
    );
  return (
    <section className="rz-kart ilan-ilgi" aria-labelledby="ilgi-bas">
      <form className="form rz" onSubmit={gonder} aria-busy={sip.gonderiliyor || undefined}>
        <h2 id="ilgi-bas" className="rz-ilgi-bas">
          Bu ilanla ilgileniyorum
        </h2>
        <Tuzak deger={sip.tuzak} degistir={sip.setTuzak} />
        <label className="rz-etiket-blok">
          Adınız
          <input type="text" name="isim" autoComplete="name" required maxLength={100} placeholder="Ad Soyad" />
        </label>
        <label className="rz-etiket-blok">
          Telefon
          <input type="tel" name="telefon" inputMode="tel" autoComplete="tel" required placeholder="05xx xxx xx xx" />
        </label>
        <fieldset className="rz-alan">
          <legend>Size nasıl dönelim?</legend>
          <div className="rz-cipler">
            {["Beni arayın", "WhatsApp'tan yazın"].map((t) => (
              <label className="rz-cip" key={t}>
                <input type="radio" name="tercih" value={t} checked={tercih === t} onChange={() => setTercih(t)} />
                <span>{t}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="rz-etiket-blok">
          <span>
            Notunuz <span className="opsiyonel">(isteğe bağlı)</span>
          </span>
          <textarea name="not" rows={2} maxLength={300} placeholder="Ör. Hafta sonu görmek isterim, kredi kullanacağım" />
        </label>
        <FormHata hata={sip.hata} yedekWa={sip.yedekWa} butonSinifi="btn btn-petrol" />
        <button className="btn btn-petrol" type="submit" disabled={sip.gonderiliyor}>
          {sip.gonderiliyor ? "Gönderiliyor…" : "Talebimi gönder"}
        </button>
        <AydinlatmaNotu amac="talep" />
      </form>
    </section>
  );
}

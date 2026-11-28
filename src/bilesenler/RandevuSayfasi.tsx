"use client";

import { useEffect } from "react";
import { KATEGORILER } from "../kategoriler";
import { yol } from "../lib/ortam";
import { Ikon } from "./Ikon";
import { RandevuFormu } from "./RandevuFormu";
import RandevuIptal from "./RandevuIptal";
import { ANA_BUTON } from "./anaButon";
import { useSite } from "./SiteBaglam";
import { Adres, Durum, TelLink, WaLink } from "./ortak";

/* /randevu — paylaşılabilir randevu sayfası (Instagram biyografisine konabilir) */

export default function RandevuSayfasi() {
  const { S, kategori } = useSite();
  const k = KATEGORILER[kategori];
  const tanim = k.randevu;

  // ?oge=<id> ile gelen hizmeti seç
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("oge");
    if (id) window.dispatchEvent(new CustomEvent("rz-sec", { detail: id }));
  }, []);

  return (
    <div className="rz-sayfa">
      <header className="rz-ust">
        <a className="rz-geri" href={yol("/")}>
          <Ikon ad="geri" />
          <span>{S.kisaAd}</span>
        </a>
        <TelLink className="rz-ust-tel">
          <Ikon ad="phone" />
          <span>{S.telefon}</span>
        </TelLink>
      </header>
      <main id="icerik" className="rz-sayfa-ic">
        {tanim ? (
          <>
            <h1 className="rz-baslik">{tanim.baslik}</h1>
            <p className="rz-aciklama">{tanim.aciklama}</p>
            <div className="rz-kart">
              <RandevuFormu butonSinifi={ANA_BUTON[kategori]} />
            </div>
            <RandevuIptal tanim={tanim} butonSinifi={ANA_BUTON[kategori]} />
          </>
        ) : (
          <>
            <h1 className="rz-baslik">Sipariş</h1>
            <p className="rz-aciklama">
              {S.ad} için online randevu yerine sipariş formu kullanılıyor. Ana sayfadaki formdan siparişinizi
              gönderebilirsiniz.
            </p>
            <div className="rz-kart">
              <div className="rz">
                <a className={ANA_BUTON[kategori]} href={yol(k.siparis ? (kategori === "cicekci" ? "/#siparis" : "/#ozel") : "/")}>
                  Sipariş formuna git
                </a>
              </div>
            </div>
          </>
        )}
        <div className="rz-alt-bilgi">
          <Durum className="rz-durum" />
          <Adres satir />
          <p>
            Sorunuz mu var?{" "}
            <WaLink>WhatsApp&apos;tan yazın</WaLink> ya da <TelLink>arayın</TelLink>.
          </p>
        </div>
      </main>
    </div>
  );
}

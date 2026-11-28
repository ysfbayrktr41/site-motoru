"use client";

import type { CSSProperties, FormEvent, ReactNode } from "react";
import { GUNLER, haritaSrc, telHref, waHref, yolHref } from "../lib/bicim";
import { durum, durumYazi, gunIndex } from "../lib/saat";
import { BUILD_NO, yol } from "../lib/ortam";
import { Ikon } from "./Ikon";
import { useSite } from "./SiteBaglam";

/* Şablonlarda tekrar eden küçük parçalar (Ara / WhatsApp / Yol tarifi, saatler, harita...) */

type LinkOzellik = { className?: string; children?: ReactNode; "aria-label"?: string };

export function TelLink({ className, children, ...p }: LinkOzellik) {
  const { S } = useSite();
  return (
    <a className={className} href={telHref(S.telefon)} {...p}>
      {children ?? S.telefon}
    </a>
  );
}

export function WaLink({ className, children, mesaj, ...p }: LinkOzellik & { mesaj?: string }) {
  const { S } = useSite();
  return (
    <a className={className} href={waHref(S, mesaj)} target="_blank" rel="noopener" {...p}>
      {children}
    </a>
  );
}

export function YolLink({ className, children }: LinkOzellik) {
  const { S } = useSite();
  return (
    <a className={className} href={yolHref(S)} target="_blank" rel="noopener">
      {children}
    </a>
  );
}

export function PuanRozeti({ className = "rozet" }: { className?: string }) {
  const { S } = useSite();
  // Puan, doğrulanabilir bir Google profil linki olmadan gösterilmez (yer tutucu puan yayına çıkmaz)
  if (!S.puan || !S.googleYorumLink) return null;
  const p = Number(S.puan).toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <a
      className={className}
      data-puan=""
      href={S.googleYorumLink}
      target="_blank"
      rel="noopener"
      aria-label={`Google'da 5 üzerinden ${p} puan, ${S.yorumSayisi || 0} yorum`}
    >
      <Ikon ad="star" className="puan-yildiz" />
      <span>
        Google&apos;da <b>{p} ★</b> · {Number(S.yorumSayisi || 0).toLocaleString("tr-TR")} yorum
      </span>
    </a>
  );
}

/** "Şu an açık · kapanış 20:00" — ziyaretçinin cihaz saatine göre, yüklendikten sonra çizilir */
export function Durum({ className }: { className?: string }) {
  const { SAAT, simdi } = useSite();
  if (!simdi) return <p className={className} data-durum="" />;
  const d = durum(SAAT, simdi);
  return (
    <p className={[className, d.acik ? "is-acik" : "is-kapali"].filter(Boolean).join(" ")} data-durum="">
      <span className="durum-nokta" aria-hidden="true" />
      <span>{durumYazi(d)}</span>
    </p>
  );
}

export function Saatler() {
  const { SAAT, simdi } = useSite();
  const gi = simdi ? gunIndex(simdi) : -1;
  return (
    <div data-saatler="">
      <ul className="saatler">
        {GUNLER.map((g, i) => {
          const s = SAAT[i];
          const bugun = i === gi;
          return (
            <li key={g} className={bugun ? "bugun" : undefined} aria-current={bugun ? "date" : undefined}>
              <span className="gun">
                {g}
                {bugun && (
                  <>
                    {" "}
                    <em className="bugun-etiket">bugün</em>
                  </>
                )}
              </span>
              <span className="saat">{s ? `${s.acilis} – ${s.kapanis}` : "Kapalı"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Harita({ className = "" }: { className?: string }) {
  const { S } = useSite();
  return (
    <div className={("harita " + className).trim()} data-harita="">
      <iframe
        src={haritaSrc(S)}
        loading="lazy"
        title={`${S.ad} konumu, Google Haritalar`}
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  );
}

export function Adres({ satir = false }: { satir?: boolean }) {
  const { S } = useSite();
  return (
    <address>
      <Ikon ad="pin" />
      <span>
        {S.adres}
        {satir ? ", " : <br />}
        {S.ilce} / {S.il}
      </span>
    </address>
  );
}

export function Ozellikler({ className, id, etiket }: { className: string; id?: string; etiket?: string }) {
  const { S } = useSite();
  if (!S.ozellikler?.length) return null;
  return (
    <ul className={className} id={id} aria-label={etiket}>
      {S.ozellikler.map((o) => (
        <li key={o}>
          <Ikon ad="check" />
          {o}
        </li>
      ))}
    </ul>
  );
}

export function InstagramLink({ metin = " Instagram" }: { metin?: string }) {
  const { S } = useSite();
  if (!S.instagram) return null;
  return (
    <p>
      <a href={S.instagram} target="_blank" rel="noopener">
        <Ikon ad="instagram" />
        {metin}
      </a>
    </p>
  );
}

export function Yil() {
  const { simdi } = useSite();
  return <>{(simdi || new Date()).getFullYear()}</>;
}

/** Hızlı iletişim çubuğu (sadece mobilde görünür) */
export function Altbar() {
  return (
    <nav className="altbar" aria-label="Hızlı iletişim">
      <TelLink>
        <Ikon ad="phone" />
        Ara
      </TelLink>
      <WaLink>
        <Ikon ad="whatsapp" />
        WhatsApp
      </WaLink>
      <YolLink>
        <Ikon ad="yol" />
        Yol tarifi
      </YolLink>
    </nav>
  );
}

export function AtlaLinki() {
  return (
    <a className="skip" href="#icerik">
      İçeriğe geç
    </a>
  );
}

/** Opsiyonel görsel: varsa CSS değişkeni ve has-gorsel sınıfı */
export function gorsel(url?: string): { className: string; style?: CSSProperties } {
  if (!url) return { className: "" };
  return { className: "has-gorsel", style: { ["--gorsel" as string]: `url("${url.replace(/"/g, "%22")}")` } };
}

export const sinif = (...s: (string | false | undefined | null)[]) => s.filter(Boolean).join(" ");

/** Müşterinin randevusunu sorgulayıp iptal edebileceği adres (WhatsApp mesajına tam adres yazılır) */
export function randevuIptalLinki(kod: string): string {
  const y = yol("/randevu/") + "?kod=" + encodeURIComponent(kod) + "#iptal";
  return typeof window === "undefined" ? y : window.location.origin + y;
}

/**
 * Görünmez "tuzak" alanı: insanlar görmez, botlar doldurur. Doluysa form hiçbir şey
 * göndermeden "alındı" der. (Sunucu ayrıca telefon / site başına hız sınırı uygular.)
 */
export function Tuzak({ deger, degistir }: { deger: string; degistir: (v: string) => void }) {
  return (
    <div className="rz-tuzak" aria-hidden="true">
      <label>
        Web siteniz
        <input type="text" name="web_sitesi" tabIndex={-1} autoComplete="off" value={deger} onChange={(e) => degistir(e.target.value)} />
      </label>
    </div>
  );
}

/**
 * KVKK aydınlatma bağlantısı. Onay kutusu DEĞİLDİR: aydınlatma bilgilendirmedir ve
 * talep, sözleşmenin kurulması için gereken veriyle sınırlıdır (açık rıza gerekmez).
 */
export function AydinlatmaNotu({ amac, className = "rz-kvkk" }: { amac: "talep" | "siparis"; className?: string }) {
  const { S } = useSite();
  return (
    <p className={className}>
      Adınız ve telefonunuz yalnızca bu {amac === "siparis" ? "sipariş" : "talep"} için {S.ad} tarafından kullanılır.{" "}
      <a href={yol("/kvkk/")} target="_blank" rel="noopener">
        Kişisel verilerin işlenmesi hakkında aydınlatma metni
      </a>
    </p>
  );
}

/**
 * Sağlık kategorilerinde (diş, veteriner) zorunlu künye: içeriğin son güncelleme tarihi
 * ve içerikten sorumlu kişi / iletişim (Sağlık Hizmetlerinde Tanıtım Yönetmeliği, 12.11.2025).
 */
export function SaglikKunye() {
  const { S, guncellendi } = useSite();
  // canlı içerik tarihi yoksa build tarihi (BUILD_NO = build anı, ms); geliştirme ortamında yazılmaz
  const tarih = guncellendi ? new Date(guncellendi) : new Date(Number(BUILD_NO) > 1e12 ? Number(BUILD_NO) : NaN);
  const yazi = Number.isNaN(tarih.getTime())
    ? ""
    : tarih.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" });
  return (
    <p className="kucuk saglik-kunye">
      {yazi && (
        <>
          Son güncelleme: <time dateTime={tarih.toISOString().slice(0, 10)}>{yazi}</time>.{" "}
        </>
      )}
      İçerikten sorumlu: {S.icerikSorumlusu || S.unvan || S.ad}
      {S.eposta ? <> · <a href={"mailto:" + S.eposta}>{S.eposta}</a></> : <> · {S.telefon}</>}.{" "}
      <a href={yol("/kvkk/")}>KVKK aydınlatma metni</a>
    </p>
  );
}

/** Alt bilgideki KVKK bağlantısı (sağlık sitelerinde SaglikKunye bunu da içerir) */
export function KvkkLinki() {
  return (
    <p className="kucuk">
      <a href={yol("/kvkk/")}>KVKK aydınlatma metni</a>
    </p>
  );
}

/** Emlak ilan detay adresi (ilan no varsa onunla, yoksa id ile) */
export const ilanLinki = (i: { no?: string; id?: string }) => yol("/ilan/") + "?ilan=" + encodeURIComponent(i.no || i.id || "");

/** Randevu sayfası linki (isteğe bağlı hizmet seçili gelir) */
export const randevuLinki = (ogeId?: string) => yol("/randevu/") + (ogeId ? `?oge=${encodeURIComponent(ogeId)}` : "");

/** Sayfa içindeki randevu formunda hizmeti seçip forma kaydırır */
export function randevuyaGit(ogeId?: string) {
  window.dispatchEvent(new CustomEvent("rz-sec", { detail: ogeId }));
  document.getElementById("randevu")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Sadece WhatsApp'a mesaj hazırlayan formlar için (fiyat sor, değerleme iste) */
export function useWaForm(uret: (d: Record<string, string>) => string) {
  const { S } = useSite();
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!f.reportValidity()) return;
    const d: Record<string, string> = {};
    new FormData(f).forEach((v, k) => (d[k] = String(v).trim()));
    window.open(waHref(S, uret(d)), "_blank", "noopener");
  };
}

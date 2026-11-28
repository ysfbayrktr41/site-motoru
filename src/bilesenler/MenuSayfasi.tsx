"use client";

import { QR_MENU } from "../kategoriler";
import { grupla } from "../lib/bicim";
import { yol } from "../lib/ortam";
import { useFiyat } from "./Fiyat";
import { Ikon } from "./Ikon";
import { useSite } from "./SiteBaglam";
import { Durum, TelLink, WaLink } from "./ortak";

/* /menu — QR menü: sade, hızlı, büyük yazı. Masadaki karttaki QR kodu buraya açılır. */

const slug = (s: string) =>
  s.toLocaleLowerCase("tr-TR").replace(/[^a-z0-9çğıöşü]+/g, "-").replace(/^-|-$/g, "") || "grup";

export default function MenuSayfasi() {
  const { S, kategori, ogeler } = useSite();
  const F = useFiyat();
  const menuVar = QR_MENU.includes(kategori);
  const liste = (kategori === "kafe" || kategori === "restoran" ? ogeler.menu : ogeler.urun) || [];
  const gruplar = grupla(liste, (o) => o.grup || (kategori === "pastane" || kategori === "firin" ? "Ürünler" : undefined));
  const alerjenVar = liste.some((o) => o.alerjenler?.length);

  return (
    <div className="qm">
      <header className="qm-ust">
        <a className="qm-ad" href={yol("/")}>
          {S.ad}
        </a>
        <TelLink className="qm-tel" aria-label={"Telefon: " + S.telefon}>
          <Ikon ad="phone" />
          <span>{S.telefon}</span>
        </TelLink>
      </header>
      <main id="icerik" className="qm-ic">
        <h1>Menü</h1>
        <Durum className="qm-durum" />
        {!menuVar || liste.length === 0 ? (
          <p className="qm-bos">
            Menü şu an burada yayında değil. <a href={yol("/")}>Ana sayfaya dönün</a> ya da <WaLink>WhatsApp&apos;tan sorun</WaLink>.
          </p>
        ) : (
          <>
            {gruplar.length > 1 && (
              <nav className="qm-gruplar" aria-label="Menü bölümleri">
                {gruplar.map(([g]) => (
                  <a key={g} href={"#m-" + slug(g)}>
                    {g}
                  </a>
                ))}
              </nav>
            )}
            {gruplar.map(([g, l]) => (
              <section key={g} id={"m-" + slug(g)} className="qm-grup" aria-labelledby={"mh-" + slug(g)}>
                <h2 id={"mh-" + slug(g)}>{g}</h2>
                {S.grupNotlari?.[g] && <p className="qm-not">{S.grupNotlari[g]}</p>}
                <ul>
                  {l.map((o) => (
                    <li key={o.id} className="qm-satir">
                      <span className="qm-urun">{o.ad}</span>
                      <span className="qm-fiyat">{F.yaz(o)}</span>
                      {o.aciklama && <p className="qm-aciklama">{o.aciklama}</p>}
                      {(o.alerjenler?.length || o.kalori) && (
                        <p className="qm-bilgi">
                          {o.alerjenler?.length ? <span>Alerjen: {o.alerjenler.join(", ")}</span> : null}
                          {o.kalori ? <span>{Number(o.kalori).toLocaleString("tr-TR")} kcal</span> : null}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <footer className="qm-alt">
              {!F.hicFiyatYok(liste) && <p>Fiyatlar Türk lirasıdır ve KDV dahildir.</p>}
              <p>
                {alerjenVar
                  ? "Alerjen bilgisi işletmenin beyanıdır; alerjiniz varsa sipariş verirken mutlaka söyleyin."
                  : "Alerjiniz varsa sipariş verirken lütfen söyleyin; içerik bilgisi verelim."}
              </p>
              <p>
                <a href={yol("/")}>{S.ad} ana sayfa</a>
              </p>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}

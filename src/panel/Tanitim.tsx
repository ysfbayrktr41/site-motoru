"use client";

import { useMemo, useState, type FormEvent } from "react";
import { KATEGORILER, QR_MENU, tanitimSerbest } from "../kategoriler";
import { SITE } from "../site";
import type { Icerik, Kampanya, Yorum } from "../tipler";
import { hataMesaji } from "../lib/donustur";
import { yol } from "../lib/ortam";
import { qrSvg } from "../lib/qr";
import { basHarfler } from "../bilesenler/Ekler";

/* "Tanıtım ve paylaşım" sekmesi: Google İşletme Profili linki, QR menü kartı,
   kampanya bandı ve müşteri yorumları. Kayıtlar sites.ayarlar içine yazılır. */

type Kaydet = (parca: Partial<Icerik>) => Promise<void>;

/** Sitenin tam adresi (siteAdresi yazılmamışsa paneli açan alan adı) */
export function siteKoku(): string {
  const a = SITE.seo.siteAdresi?.replace(/\/+$/, "");
  if (a) return a + yol("/").replace(/\/$/, "");
  return typeof window === "undefined" ? "" : window.location.origin + yol("/").replace(/\/$/, "");
}

function Kopyala({ metin, etiket = "Kopyala" }: { metin: string; etiket?: string }) {
  const [tamam, setTamam] = useState(false);
  return (
    <button
      type="button"
      className="pnl-btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(metin);
        } catch {
          // eski tarayıcı: seçip kopyalatma
          window.prompt("Kopyalayın:", metin);
        }
        setTamam(true);
        window.setTimeout(() => setTamam(false), 2000);
      }}
    >
      {tamam ? "Kopyalandı" : etiket}
    </button>
  );
}

function GoogleProfil() {
  const kat = KATEGORILER[SITE.kategori];
  const kok = siteKoku();
  const randevu = kat.randevu ? kok + "/randevu/" : kat.siparis ? kok + (SITE.kategori === "cicekci" ? "/#siparis" : "/#ozel") : kok + "/";
  const menu = QR_MENU.includes(SITE.kategori) ? kok + "/menu/" : null;
  const linkAdi = kat.randevu ? `${kat.randevu.kayitAdi} linki` : kat.siparis ? "sipariş linki" : "site linki";
  return (
    <fieldset className="pnl-grup">
      <legend>Google İşletme Profili</legend>
      <p className="pnl-soluk pnl-kucuk">
        Google Haritalar&apos;da işletmenize &quot;Randevu al&quot; / &quot;Sipariş ver&quot; düğmesi eklemek için bu linki
        kullanın.
      </p>
      <div className="pnl-link-satir">
        <code>{randevu}</code>
        <Kopyala metin={randevu} etiket={`${linkAdi.charAt(0).toLocaleUpperCase("tr-TR") + linkAdi.slice(1)}nı kopyala`} />
      </div>
      {menu && (
        <div className="pnl-link-satir">
          <code>{menu}</code>
          <Kopyala metin={menu} etiket="Menü linkini kopyala" />
        </div>
      )}
      <ol className="pnl-adimlar pnl-kucuk">
        <li>
          <a href="https://business.google.com/" target="_blank" rel="noopener">business.google.com</a> adresine işletmenin
          Google hesabıyla girin (ya da Google&apos;da işletmenizin adını aratıp çıkan yönetim kutusunu açın).
        </li>
        <li>
          <b>Profili düzenle &gt; İşletme bilgileri</b> içinde web sitesi alanına <code>{kok + "/"}</code> yazın.
        </li>
        <li>
          {kat.randevu ? (
            <>
              <b>Randevular</b> (bazı hesaplarda &quot;Rezervasyonlar&quot; / &quot;Randevu bağlantıları&quot;) bölümüne yukarıdaki
              linki yapıştırın.
            </>
          ) : (
            <>Sipariş / &quot;Online sipariş&quot; bağlantısı alanı varsa yukarıdaki linki yapıştırın.</>
          )}
          {menu && <> Menü alanına menü linkini ekleyin.</>}
        </li>
        <li>Kaydedin. Google onayı birkaç dakika ile birkaç gün sürebilir.</li>
      </ol>
      <p className="pnl-soluk pnl-kucuk">Aynı linki Instagram biyografinize ve WhatsApp Business profilinize de koyabilirsiniz.</p>
    </fieldset>
  );
}

/* ------------------------------ QR menü ------------------------------ */

function masaKartiHtml(svg: string, ad: string, url: string, renk: string): string {
  const k = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${k(ad)} – QR menü kartı</title><style>
@page{size:105mm 148mm;margin:0}
*{box-sizing:border-box}html,body{margin:0}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#111}
.kart{width:105mm;height:148mm;padding:10mm 9mm;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;border-top:6mm solid ${k(renk)}}
h1{font-size:20pt;line-height:1.1;margin:0}
.ust p{margin:2mm 0 0;font-size:11pt;color:#444}
.qr{width:70mm;height:70mm}.qr svg{width:100%;height:100%}
.alt{font-size:12pt;font-weight:600}.alt small{display:block;margin-top:2mm;font-weight:400;font-size:8.5pt;color:#555;word-break:break-all}
@media screen{body{background:#ddd;padding:8mm}.kart{background:#fff;margin:auto;box-shadow:0 2px 12px rgba(0,0,0,.2)}.ipucu{text-align:center;font-size:12px;color:#333;margin:0 0 6mm}}
@media print{.ipucu{display:none}}
</style></head><body><p class="ipucu">Yazdırırken kâğıt boyutunu A6 seçin (A4'e basacaksanız "Ölçek: 100%" ile dört kart sığar; kenarından kesin).</p>
<div class="kart"><div class="ust"><h1>${k(ad)}</h1><p>Menümüz telefonunuzda</p></div><div class="qr">${svg}</div>
<div class="alt">Kameranızla okutun<small>${k(url)}</small></div></div>
<script>window.addEventListener("load",function(){setTimeout(function(){window.print()},300)})</script></body></html>`;
}

function QrMenu({ icerik }: { icerik: Icerik }) {
  const url = siteKoku() + "/menu/";
  const svg = useMemo(() => (url ? qrSvg(url) : ""), [url]);
  const indir = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    a.download = `${SITE.slug}-menu-qr.svg`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const yazdir = () => {
    const w = window.open("", "_blank");
    if (!w) return alert("Açılır pencere engellendi. Tarayıcıda bu site için açılır pencereye izin verin.");
    w.document.write(masaKartiHtml(svg, icerik.ad, url, KATEGORILER[SITE.kategori].renk));
    w.document.close();
  };
  return (
    <fieldset className="pnl-grup">
      <legend>QR menü</legend>
      <p className="pnl-soluk pnl-kucuk">
        Masalara koyacağınız karttaki QR kodu okutulunca <code>{url}</code> açılır: büyük yazılı, hızlı açılan sade menü.
        Menüde yaptığınız değişiklik (fiyat, alerjen) QR&apos;ı değiştirmeden anında görünür.
      </p>
      <div className="pnl-qr">
        {/* kendi ürettiğimiz SVG; dışarıdan metin içermez */}
        <div className="pnl-qr-resim" dangerouslySetInnerHTML={{ __html: svg }} />
        <div className="pnl-qr-araclar">
          <button type="button" className="pnl-btn pnl-btn-ana" onClick={yazdir}>
            A6 masa kartını yazdır
          </button>
          <button type="button" className="pnl-btn" onClick={indir}>
            QR kodunu indir (SVG)
          </button>
          <a className="pnl-baglanti" href={yol("/menu/")} target="_blank" rel="noopener">
            Menü sayfasını aç
          </a>
        </div>
      </div>
      {!SITE.seo.siteAdresi && (
        <p className="pnl-uyari pnl-kucuk">
          site.config.ts&apos;te <code>seo.siteAdresi</code> yazılı değil; QR şu an bu paneli açtığınız adrese göre üretildi.
          Kartı alan adınız yayına girdikten sonra yazdırın.
        </p>
      )}
    </fieldset>
  );
}

/* --------------------------- kampanya bandı --------------------------- */

function KampanyaDuzen({ icerik, kaydet, temkinli }: { icerik: Icerik; kaydet: Kaydet; temkinli: boolean }) {
  const [k, setK] = useState<Kampanya>(icerik.kampanya || { acik: false, metin: "" });
  const [onay, setOnay] = useState(!!icerik.kampanya?.acik);
  const [bekle, setBekle] = useState(false);
  const [mesaj, setMesaj] = useState("");
  const d = (p: Partial<Kampanya>) => setK((x) => ({ ...x, ...p }));
  const gonder = async (e: FormEvent) => {
    e.preventDefault();
    setMesaj("");
    const y: Kampanya = {
      acik: k.acik,
      metin: k.metin.trim().slice(0, 160),
      link: k.link?.trim() || undefined,
      linkMetin: k.linkMetin?.trim() || undefined,
      bas: k.bas || undefined,
      bit: k.bit || undefined,
    };
    if (y.acik && !y.metin) return setMesaj("Bant metnini yazın.");
    if (y.bas && y.bit && y.bit < y.bas) return setMesaj("Bitiş tarihi başlangıçtan önce olamaz.");
    if (y.link && !/^(https?:\/\/|\/|#)/i.test(y.link)) return setMesaj("Link https:// ile ya da / veya # ile başlamalı.");
    if (y.acik && temkinli && !onay) return setMesaj("Açmadan önce sağlık tanıtım uyarısını okuyup onaylayın.");
    setBekle(true);
    try {
      await kaydet({ kampanya: y });
      setMesaj(y.acik ? "Kaydedildi. Bant sitede görünür (tarih aralığı varsa o günlerde)." : "Kaydedildi. Bant kapalı.");
    } catch (err) {
      setMesaj(hataMesaji(err, { panel: true }));
    } finally {
      setBekle(false);
    }
  };
  return (
    <form onSubmit={gonder}>
      <fieldset className="pnl-grup">
      <legend>Kampanya / duyuru bandı</legend>
      <p className="pnl-soluk pnl-kucuk">Sitenin en üstünde ince bir şerit. Ör. &quot;Bayram boyunca açığız&quot;, &quot;Yeni sezon menümüz hazır&quot;.</p>
      {temkinli && (
        <div className="pnl-uyari pnl-kucuk">
          <b>Sağlık tanıtım kuralları:</b> Veteriner hekimlikte indirim, kampanya ve &quot;en iyi / en ucuz&quot; gibi
          karşılaştırmalı ifadeler meslek kurallarına aykırı sayılabilir. Bandı yalnızca bilgilendirme (çalışma saati, aşı
          günü, tatil duyurusu) için kullanın.
          <label className="pnl-onay">
            <input type="checkbox" checked={onay} onChange={(e) => setOnay(e.target.checked)} />
            <span>Okudum; bandı yalnızca bilgilendirme için kullanacağım.</span>
          </label>
        </div>
      )}
      <label className="pnl-onay">
        <input type="checkbox" checked={k.acik} onChange={(e) => d({ acik: e.target.checked })} />
        <span>Bant sitede görünsün</span>
      </label>
      <label>
        <span>Metin</span>
        <input type="text" maxLength={160} value={k.metin} onChange={(e) => d({ metin: e.target.value })} placeholder="Ör. Kasım boyunca hafta içi 10:00–12:00 arası öğrenci saatleri" />
      </label>
      <div className="pnl-ikili">
        <label>
          <span>Link (isteğe bağlı)</span>
          <input type="text" value={k.link || ""} onChange={(e) => d({ link: e.target.value })} placeholder="/randevu/ ya da https://…" />
        </label>
        <label>
          <span>Link yazısı</span>
          <input type="text" maxLength={40} value={k.linkMetin || ""} onChange={(e) => d({ linkMetin: e.target.value })} placeholder="Ayrıntılar" />
        </label>
      </div>
      <div className="pnl-ikili">
        <label>
          <span>Başlangıç (boş: hemen)</span>
          <input type="date" value={k.bas || ""} onChange={(e) => d({ bas: e.target.value })} />
        </label>
        <label>
          <span>Bitiş (boş: süresiz)</span>
          <input type="date" value={k.bit || ""} onChange={(e) => d({ bit: e.target.value })} />
        </label>
      </div>
      <p className="pnl-soluk pnl-kucuk">
        <b>İndirim yazacaksanız:</b> &quot;%20 indirim&quot; ya da &quot;önceki fiyat / şimdi&quot; gibi ifadelerde, Ticaret
        Bakanlığı&apos;nın Ticari Reklam ve Haksız Ticari Uygulamalar Yönetmeliği&apos;ne göre önceki fiyat, indirimden önceki
        belirli bir dönemdeki en düşük satış fiyatınız olmalıdır ve indirimin geçerlilik süresi belirtilmelidir. Güncel
        kuralı yayınlamadan önce kontrol edin; emin değilseniz indirim oranı yerine duyuru metni kullanın.
      </p>
      {mesaj && <p className="pnl-soluk" role="status">{mesaj}</p>}
      <div>
        <button type="submit" className="pnl-btn pnl-btn-ana" disabled={bekle}>
          {bekle ? "Kaydediliyor…" : "Bandı kaydet"}
        </button>
      </div>
      </fieldset>
    </form>
  );
}

/* ------------------------------ yorumlar ------------------------------ */

const bosYorum = (): Yorum => ({ ad: "", metin: "", tarih: new Date().toISOString().slice(0, 7) });

function YorumDuzen({ icerik, kaydet, temkinli }: { icerik: Icerik; kaydet: Kaydet; temkinli: boolean }) {
  const [liste, setListe] = useState<Yorum[]>(icerik.yorumlar || []);
  const [onay, setOnay] = useState(!!icerik.yorumlar?.length);
  const [bekle, setBekle] = useState(false);
  const [mesaj, setMesaj] = useState("");
  const g = (i: number, p: Partial<Yorum>) => setListe((l) => l.map((y, j) => (j === i ? { ...y, ...p } : y)));
  const gonder = async (e: FormEvent) => {
    e.preventDefault();
    setMesaj("");
    const temiz = liste
      // tam ad veritabanına yazılmaz (site verisi herkese açıktır): yalnızca baş harfler saklanır
      .map((y) => ({ ad: basHarfler(y.ad).slice(0, 20), metin: y.metin.trim().slice(0, 500), tarih: y.tarih || undefined, puan: y.puan || undefined }))
      .filter((y) => y.ad || y.metin);
    if (temiz.some((y) => !y.ad || !y.metin)) return setMesaj("Her yorumda ad ve metin dolu olmalı.");
    if (temiz.length && temkinli && !onay) return setMesaj("Yayınlamadan önce sağlık tanıtım uyarısını onaylayın.");
    setBekle(true);
    try {
      await kaydet({ yorumlar: temiz });
      setListe(temiz);
      setMesaj(temiz.length ? "Yorumlar kaydedildi; sitede \"Müşterilerimiz ne diyor\" bölümünde görünür." : "Yorum bölümü kapatıldı.");
    } catch (err) {
      setMesaj(hataMesaji(err, { panel: true }));
    } finally {
      setBekle(false);
    }
  };
  return (
    <form onSubmit={gonder}>
      <fieldset className="pnl-grup">
      <legend>Müşteri yorumları</legend>
      <p className="pnl-soluk pnl-kucuk">
        Müşterinizin size yazdığı (WhatsApp, Google, defter) yorumları izin alarak ekleyin. Adın yalnızca baş harfleri kaydedilir ve
        sitede öyle görünür (&quot;A. K.&quot;) ve altında Google&apos;daki tüm yorumlara link çıkar. Uydurma ya da para karşılığı yorum
        yayınlamak yasaktır (haksız ticari uygulama). Liste boşsa bölüm sitede görünmez.
      </p>
      {temkinli && (
        <div className="pnl-uyari pnl-kucuk">
          <b>Sağlık tanıtım kuralları:</b> Tedavi sonucunu öven ya da başarı vaat eden hasta/hayvan sahibi yorumları sağlık
          tanıtım kurallarına aykırı sayılabilir. Yalnızca hizmet deneyimine (ilgi, temizlik, randevu düzeni) dair yorumlar
          ekleyin.
          <label className="pnl-onay">
            <input type="checkbox" checked={onay} onChange={(e) => setOnay(e.target.checked)} />
            <span>Okudum; tedavi sonucu içeren yorum eklemeyeceğim.</span>
          </label>
        </div>
      )}
      <ol className="pnl-yorumlar">
        {liste.map((y, i) => (
          <li key={i} className="pnl-yorum">
            <div className="pnl-ikili">
              <label>
                <span>Müşterinin adı (baş harfleri kaydedilir)</span>
                <input type="text" maxLength={60} value={y.ad} onChange={(e) => g(i, { ad: e.target.value })} placeholder="Ayşe Kaya (sitede: A. K.)" />
              </label>
              <label>
                <span>Tarih (ay)</span>
                <input type="month" value={y.tarih?.slice(0, 7) || ""} onChange={(e) => g(i, { tarih: e.target.value })} />
              </label>
            </div>
            <label>
              <span>Yorum</span>
              <textarea rows={3} maxLength={500} value={y.metin} onChange={(e) => g(i, { metin: e.target.value })} />
            </label>
            <div className="pnl-yorum-alt">
              <label>
                <span>Puan (isteğe bağlı)</span>
                <select value={y.puan || ""} onChange={(e) => g(i, { puan: e.target.value ? Number(e.target.value) : undefined })}>
                  <option value="">Yok</option>
                  {[5, 4, 3, 2, 1].map((p) => (
                    <option key={p} value={p}>
                      {"★".repeat(p)}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="pnl-btn pnl-btn-sil" onClick={() => setListe((l) => l.filter((_, j) => j !== i))}>
                Sil
              </button>
            </div>
          </li>
        ))}
      </ol>
      {liste.length < 12 && (
        <div>
          <button type="button" className="pnl-btn" onClick={() => setListe((l) => [...l, bosYorum()])}>
            + Yorum ekle
          </button>
        </div>
      )}
      <p className="pnl-soluk pnl-kucuk">Bu yorumlar Google arama sonuçlarına yıldız olarak eklenmez (Google bunu kendi sitesindeki yorumlarla yapar).</p>
      {mesaj && <p className="pnl-soluk" role="status">{mesaj}</p>}
      <div>
        <button type="submit" className="pnl-btn pnl-btn-ana" disabled={bekle}>
          {bekle ? "Kaydediliyor…" : "Yorumları kaydet"}
        </button>
      </div>
      </fieldset>
    </form>
  );
}

export default function Tanitim({ icerik, kaydet }: { icerik: Icerik; kaydet: Kaydet }) {
  const k = SITE.kategori;
  const serbest = tanitimSerbest(k);
  const temkinli = KATEGORILER[k].saglik === "temkinli";
  return (
    <section className="pnl-bolum" aria-labelledby="pnl-tan-bas">
      <div className="pnl-bolum-bas">
        <h2 id="pnl-tan-bas">Tanıtım ve paylaşım</h2>
      </div>
      <div className="pnl-form">
        <GoogleProfil />
        {QR_MENU.includes(k) && <QrMenu icerik={icerik} />}
        {serbest ? (
          <>
            <KampanyaDuzen icerik={icerik} kaydet={kaydet} temkinli={temkinli} />
            <YorumDuzen icerik={icerik} kaydet={kaydet} temkinli={temkinli} />
          </>
        ) : (
          <p className="pnl-uyari pnl-kucuk">
            Kampanya bandı ve müşteri yorumları diş kliniklerinde kapalıdır: Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme
            Faaliyetleri Hakkında Yönetmelik indirim, kampanya ve hasta yorumu yayınlamayı yasaklar.
          </p>
        )}
      </div>
    </section>
  );
}

"use client";

import { KATEGORILER } from "../kategoriler";
import { AYDINLATMA_SURUMU } from "../lib/kvkk";
import { yol } from "../lib/ortam";
import { Ikon } from "./Ikon";
import { useSite } from "./SiteBaglam";
import { TelLink } from "./ortak";

/* =====================================================================
   /kvkk/ — KVKK m.10 aydınlatma metni. İşletmenin unvanı ve iletişim
   bilgileri config'ten / panelden gelir; formlarda yalnızca bağlantı
   olarak verilir (onay kutusu değildir).

   GENEL ŞABLONDUR: yayına almadan önce işletmeye özel olarak bir
   hukukçuya kontrol ettirin (README > KVKK).
   ===================================================================== */

export default function KvkkSayfasi() {
  const { S, kategori } = useSite();
  const k = KATEGORILER[kategori];
  const r = k.randevu;
  const sorumlu = S.unvan || S.ad;
  const saklama = S.kvkkSaklama || "talebin tarihinden itibaren 1 yıl";

  const veriler = ["Adınız soyadınız", "telefon numaranız"];
  if (r) {
    veriler.push(`${r.kayitAdi} talep ettiğiniz gün ve saat`, "seçtiğiniz hizmet(ler)");
    if (r.kisiSor) veriler.push("kişi sayısı");
    r.ekAlanlar.forEach((a) => veriler.push(a.etiket.toLocaleLowerCase("tr-TR")));
  }
  if (k.siparis) {
    veriler.push("sipariş ayrıntıları ve teslim tarihi");
    if (kategori === "cicekci") veriler.push("teslimat adresi ve alıcı adı");
  }
  veriler.push("forma kendi isteğinizle yazdığınız not");

  return (
    <div className="rz-sayfa kvkk-sayfa">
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
        <h1 className="rz-baslik">Kişisel verilerin işlenmesi hakkında aydınlatma metni</h1>
        <div className="rz-kart kvkk-metin">
          <p>
            6698 sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;) 10. maddesi uyarınca, bu web sitesindeki
            formlar aracılığıyla paylaştığınız kişisel veriler hakkında sizi bilgilendirmek isteriz.
          </p>

          <h2>1. Veri sorumlusu</h2>
          <p>
            <b>{sorumlu}</b>
            <br />
            {S.adres}, {S.ilce} / {S.il}
            <br />
            Telefon: {S.telefon}
            {S.eposta && (
              <>
                <br />
                E-posta: <a href={"mailto:" + S.eposta}>{S.eposta}</a>
              </>
            )}
          </p>

          <h2>2. Hangi verileri işliyoruz</h2>
          <p>Yalnızca formda sizin yazdıklarınızı işleriz: {veriler.join(", ")}.</p>
          <p>
            Kimlik numarası, sağlık bilgisi gibi özel nitelikli veriler istemeyiz; lütfen not alanına da yazmayın.
          </p>

          <h2>3. Amaç ve hukuki sebep</h2>
          <p>
            Verileriniz; {r ? `${r.kayitAdi} talebinizi almak, uygun saati ayarlamak, talebinizi onaylamak ya da değişiklik için sizinle iletişime geçmek` : "talebinizi almak"}
            {k.siparis ? ", siparişinizi hazırlamak ve teslim etmek" : ""} amacıyla, KVKK m.5/2-c (bir sözleşmenin kurulması veya
            ifasıyla doğrudan ilgili olması) hukuki sebebine dayanarak işlenir. Aynı numaradan çok sayıda talep gönderilmesini
            engellemek gibi kötüye kullanım önlemleri KVKK m.5/2-f (meşru menfaat) kapsamındadır.
          </p>
          <p>
            Açık rızanıza dayanan bir işleme yapmıyoruz: bu bilgilerle size reklam, kampanya ya da pazarlama mesajı
            gönderilmez.
          </p>

          <h2>4. Toplama yöntemi</h2>
          <p>
            Veriler bu sitedeki {r ? `${r.kayitAdi}` : ""}
            {r && k.siparis ? " ve " : ""}
            {k.siparis ? "sipariş" : ""} formu aracılığıyla elektronik ortamda, sizin tarafınızdan doldurularak toplanır.
            WhatsApp ya da telefonla bize ulaşırsanız o kanal üzerinden paylaştığınız bilgiler de aynı amaçla kullanılır.
          </p>

          <h2>5. Kimlere aktarılır</h2>
          <p>
            Verileriniz üçüncü kişilerle paylaşılmaz, satılmaz. Form kayıtları, sitenin veritabanı hizmetini sağlayan bulut
            altyapısında (Supabase; sunucular Avrupa Birliği&apos;nde) saklanır; bu nedenle KVKK m.9 kapsamında yurt dışında
            barındırma söz konusudur. Sitedeki harita Google Haritalar&apos;dan yüklenir; bu hizmet tarayıcınızın IP adresini görebilir. Yazı
            tipleri sitenin kendi sunucusundan gelir, üçüncü bir tarafa istek gönderilmez. Yasal zorunluluk hâlinde yetkili kamu kurumlarıyla paylaşılabilir.
          </p>

          <h2>6. Saklama süresi</h2>
          <p>Kayıtlar {saklama} saklanır, sonra silinir ya da anonim hâle getirilir.</p>

          <h2>7. Haklarınız (KVKK m.11)</h2>
          <p>
            Verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, amacına uygun kullanılıp kullanılmadığını öğrenme,
            aktarıldığı kişileri bilme, eksik ya da yanlışsa düzeltilmesini, KVKK m.7 şartlarıyla silinmesini isteme, bu
            işlemlerin aktarılan kişilere bildirilmesini isteme, otomatik sistemlerle analiz sonucu aleyhinize bir sonuç
            çıkmasına itiraz etme ve kanuna aykırı işleme nedeniyle zarara uğramanız hâlinde zararın giderilmesini talep etme
            haklarına sahipsiniz.
          </p>
          <p>
            Başvurularınızı yukarıdaki {S.eposta ? "e-posta ya da " : ""}adrese yazılı olarak iletebilirsiniz. Başvurunuz en geç
            30 gün içinde ücretsiz sonuçlandırılır.
          </p>

          <h2>8. Çerezler</h2>
          <p>
            Bu site çerez (cookie) kullanmaz ve ziyaretçileri izlemez. Yalnızca işletme sahibinin yönetim paneli oturumu,
            kendi tarayıcısının yerel hafızasında (localStorage) tutulur.
          </p>

          <p className="rz-bilgi kucuk">Metin sürümü: {AYDINLATMA_SURUMU}</p>
        </div>
      </main>
    </div>
  );
}

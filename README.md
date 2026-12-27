# Site Motoru

**One codebase that generates fast, statically exported websites for small local businesses (hair salons, barbers, cafés, restaurants, bakeries, real estate, dental and veterinary clinics…), each with online booking or ordering and an owner admin panel.**

**[Live demo](https://ysfbayrktr41.github.io/site-motoru/)**: a hair salon, a café and a bakery built from this code. No sign-up; data stays in your browser.

- **Stack:** Next.js 15 (static export) · React 19 · TypeScript · Supabase (Postgres, Auth, Storage)
- **Multi-tenant by design:** a single Supabase project serves every business; row-level security (18 RLS policies) and `security definer` RPCs ensure each owner only sees their own bookings and orders, while the public site can only call narrow functions such as `randevu_olustur` (create booking).
- **Booking engine:** slot capacity, per-staff scheduling, minimum notice, cancellation by code, daily order capacity with advisory locks against double booking.
- **12 category themes**, QR menu with its own QR encoder, KVKK (Turkish GDPR) notice generated from business data, SEO files (sitemap, robots, JSON-LD), self-hosted fonts.
- **No server needed:** each client build is a static `out/` folder uploaded over FTP; without Supabase keys it runs in a localStorage **demo mode**.

<p>
  <img src="onizleme/randevu-personel-secimi.png" width="220" alt="Booking: service, staff and slot selection">
  <img src="onizleme/qr-menu-sayfasi.png" width="220" alt="QR menu page">
  <img src="onizleme/panel-qr-menu-karti.png" width="220" alt="Owner panel: printable QR menu card">
</p>

> Freelance project by Yusuf Bayraktar. Source is published as a portfolio sample; all rights reserved (no open-source license).
> Documentation below is in Turkish.

---


Kocaeli'deki küçük işletmeler için tek kod tabanından site üreten Next.js projesi. Her müşteri için ayrı bir build alınır; çıkan `out/` klasörü FTP ile müşterinin kendi hostingine (cPanel `public_html`) yüklenir. Sunucuda Node gerekmez.

Sitede dinamik olan her şey (yönetim paneli girişi, içerik düzenleme, online randevu, sipariş) tarayıcıdan doğrudan **Supabase**'e gider. Tek bir Supabase projesi bütün müşterilere hizmet eder; her işletme sahibi yalnızca kendi verisini görür.

| Adres | Ne var |
|---|---|
| `/` | İşletmenin sitesi (kategoriye özel tema) |
| `/randevu/` | Paylaşılabilir online randevu sayfası (Instagram biyografisine konabilir) |
| `/panel/` | İşletme sahibinin yönetim paneli |
| `/kvkk/` | KVKK aydınlatma metni (işletme bilgileriyle otomatik) |
| `/randevu/?kod=…` | Müşterinin randevusunu kodla görüp iptal ettiği bölüm (`#iptal`) |
| `/menu/` | QR menü (kafe, restoran, pastane, fırın): sade, büyük yazılı, hızlı |
| `/ilan/?ilan=…` | Emlak ilan detayı (ilan no ya da id), WhatsApp ve "ilgileniyorum" formu |

## Kategoriler

| `kategori` | Tema | Online işlem |
|---|---|---|
| `kuafor` | Kemer çerçeve, erik / pudra (güzellik salonu da bunu kullanır) | Randevu (hizmet + süre) |
| `berber` | Tabela fiyat listesi, dönen berber direği | Sıra / randevu |
| `kafe` | Çini deseni, tabak, sekmeli menü | Kahvaltı rezervasyonu (kişi + masa tercihi) |
| `restoran` | Izgara ve kor, kasap kâğıdı menü | Masa rezervasyonu (kişi sayısı) |
| `pastane` | Fistolu kenar, katlı pasta çizimi, vitrin | Özel pasta **sipariş** formu |
| `firin` | Pastane temasının somun / simit varyantı | Toplu **sipariş** formu |
| `emlak` | Petrol / tabela sarısı, filtreli ilanlar | Yer gösterme randevusu (ilan seçilir) |
| `terzi` | Denim doku, kayan mezura | Prova randevusu (panelden açılıp kapanır) + "fiyat sor" |
| `cicekci` | Aynı gün teslimat mührü, buket kartları | Çiçek **sipariş** formu |
| `fotografci` | Negatif film şeridi, kontakt baskı portfolyo | Çekim randevusu (paket seçilir) |
| `dis` | Diş şeması (FDI numaralı), çam yeşili / mine | Muayene randevusu |
| `veteriner` | Kaşeli aşı karnesi, orman yeşili / hardal | Muayene randevusu (hayvanın türü ve adı) |

Her kategoride Ara / WhatsApp / Yol tarifi butonları, "şu an açık" bilgisi, çalışma saatleri, Google harita ve Google puanı rozeti var. Görseller isteğe bağlıdır; boşsa CSS ile çizilmiş kategori görseli çıkar.

Hazır örnek ayarlar `ornekler/` klasöründe. Birini denemek için:

```bash
npm run ornek -- veteriner
```

---

## Önce: Supabase olmadan denemek (demo modu)

`.env.local` dosyası yoksa ya da Supabase alanları boşsa site **demo modunda** çalışır:

- Veriler bu tarayıcının hafızasında (localStorage) tutulur, başka cihaz görmez.
- `/panel/` sayfasında şifre yerine **"Demo olarak gir"** butonu çıkar.
- Siteden gönderdiğiniz randevu ve siparişler aynı tarayıcıda panele düşer. Panelde birkaç örnek kayıt hazır gelir.

```bash
npm install
npm run dev
```

Tarayıcıda `http://localhost:3000` (site), `/randevu/` ve `/panel/` adreslerini açın. Müşteriye göstermek için demo modunda bile build alıp yükleyebilirsiniz, ama gerçek kullanımda Supabase şarttır: demo modunda müşterinin randevuları işletme sahibine ulaşmaz.

### Otomatik testler

Playwright testleri canlı demonun derlenmiş halini gerçek tarayıcıda dener: müşteri randevu alır, işletme panelden onaylar, aynı saati isteyen fazla müşteri geri çevrilir, kodla iptal edilen saat yeniden açılır. GitHub'da her gönderimde çalışır; test geçmezse demo yayınlanmaz.

```bash
npm run vitrin
npx playwright install chromium
npm test
```

Bilgisayardaki Edge ya da Chrome ile çalıştırmak için ikinci satırı atlayıp `PW_CHANNEL` değişkenini `msedge` ya da `chrome` yapın. Testler demo modunu dener; Supabase tarafındaki kurallar (`schema.sql`) bu testlerin kapsamında değildir.

Gereken: [Node.js](https://nodejs.org) 18.18 veya üstü (20 ya da 22 LTS önerilir).

---

## Kurulum: adım adım

### 1) Supabase hesabı ve veritabanı (bir kere yapılır)

1. [supabase.com](https://supabase.com) adresinde ücretsiz hesap açın, **New project** ile proje oluşturun. Bölge olarak Avrupa'da bir yer seçin (ör. Frankfurt). Veritabanı şifresini bir yere kaydedin.
2. Soldaki menüden **SQL Editor > New query** açın.
3. Bu projedeki `supabase/schema.sql` dosyasının **tamamını** kopyalayıp yapıştırın ve **Run** deyin. "Success" görmelisiniz. (Dosya tekrar çalıştırılabilir; güncelleme gelirse aynı şekilde yeniden çalıştırın. Mevcut siteler, kullanıcı bağlantıları ve randevular silinmez.) Fotoğraf yükleme için gereken Storage kovası da bu adımda kurulur.
4. **Project Settings > API** (yeni arayüzde **API Keys** ve **Data API**) sayfasından iki bilgiyi alın:
   - **Project URL** — `https://xxxx.supabase.co`
   - **anon public** anahtarı (yeni arayüzde **Publishable key**)
5. **Authentication > Sign In / Providers > Email** bölümünde "Allow new users to sign up" (kayıt olmaya izin ver) seçeneğini **kapatın**. Kullanıcıları siz oluşturacaksınız; yabancılar kayıt olamasın.

> **service_role / secret anahtarı** asla bu projeye, `.env` dosyasına ya da müşteriye verilmez. Sadece Supabase panelinde kalır.

### 2) Müşteriye kullanıcı açın ve siteyi ona bağlayın

1. **Authentication > Users > Add user > Create new user**: müşterinin e-postası ve sizin belirlediğiniz bir şifre. **Auto Confirm User** işaretli olsun.
2. **SQL Editor**'de şu satırı müşterinin bilgileriyle çalıştırın (`slug` küçük harf, rakam ve tire; `site.config.ts`'deki ile **birebir aynı** olmalı):

```sql
insert into public.sites (slug, kategori, owner_user_id)
values ('selin-ada-kuafor', 'kuafor',
        (select id from auth.users where email = 'selin@ornek.com'));
```

Randevu ayarları satırı otomatik oluşur. Şifreyi müşteriye güvenli bir yoldan (yüz yüze, telefonla) verin. Şifre unutulursa aynı **Users** ekranından yenisini tanımlarsınız.

### 3) `site.config.ts` dosyasını düzenleyin

1. Kategoriye uygun örneği kopyalayın: `npm run ornek -- kuafor` (mevcut dosya örnekten farklıysa önce `site.config.yedek-....ts.txt` olarak yedeklenir).
2. `site.config.ts`'yi açıp doldurun:
   - `slug`: 2. adımdaki ile aynı.
   - `icerik`: ad, slogan, telefon, WhatsApp (`905321234567` biçiminde, başında 90), adres, `haritaSorgu` (Google Haritalar'daki tam işletme adı en iyisi), Google puanı.
   - `saatler`: 7 satır, Pazartesi'den Pazar'a. `"09:00-20:00"` ya da `"Kapalı"`. Gece yarısını geçerse `"09:00-01:00"`.
   - `ogeler`: hizmetler / menü / ürünler / ilanlar / buketler / galeri. `sure` dakikadır ve randevu takviminde o kadar yer tutar.
   - `randevu`: slot aralığı, aynı anda kaç müşteri (`kapasite`: koltuk, masa, hekim sayısı), kaç gün ileri, en az kaç dakika önceden.
   - `seo`: Google'da görünen başlık ve açıklama. Başlığa ilçe ve hizmeti yazın ("İzmit Kadın Kuaförü"). Alan adı belliyse `siteAdresi: "https://alanadi.com"` yazın: link önizlemesi, `sitemap.xml` ve `robots.txt` bununla üretilir.
   - KVKK için (isteğe bağlı, panelden de girilir): `icerik.unvan` (vergi levhasındaki unvan; şahıs işletmesinde ad soyad), `icerik.eposta`, `icerik.kvkkSaklama` (boşsa "talebin tarihinden itibaren 1 yıl").
   - Diş kliniği ve veteriner: `icerik.icerikSorumlusu` **zorunlu gibi düşünün** (ör. `"Dt. Ayşe Kaya, Mesul Müdür"`); sitenin altında "Son güncelleme" tarihiyle birlikte görünür.
3. Fotoğraf eklemek isterseniz `public/img/` içine koyun ve yolu `"/img/salon.jpg"` olarak yazın (1600 px'i geçmesin, JPG/WebP) ya da müşteri panelden **Fotoğraf yükle** ile kendisi yüklesin (aşağıda "Fotoğraf yükleme"). Müşterinin kendi fotoğraflarını, izin alarak kullanın.

Panelden yapılan değişiklikler (metin, fiyat, saat, liste) veritabanına kaydedilir ve sitede `site.config.ts`'nin üstüne yazılır. Sayfa önce config içeriğiyle açılır (Google bunu görür), bir saniye içinde güncel içerik gelir. **Müşteri panele ilk girdiğinde** config içeriği otomatik olarak veritabanına kopyalanır; ondan sonra listeler ve saatler panelden yönetilir.

### 4) Ortam değişkenleri ve build

`.env.example` dosyasını `.env.local` adıyla kopyalayıp doldurun:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...   (anon / publishable anahtar)
NEXT_PUBLIC_BASE_PATH=
```

Sonra:

```bash
npm install
npm run build
```

Build sonunda proje klasöründe `out/` oluşur. `npm run build` bittiğinde `scripts/seo-dosyalari.mjs` kendiliğinden çalışır ve `seo.siteAdresi` yazılıysa `out/sitemap.xml` ile `out/robots.txt` dosyalarını üretir (terminalde "seo-dosyalari: ..." satırı). Yerelde denemek için: `npm run onizle` (adres terminalde yazar).

Not: Bu iki anahtar herkese açık olabilir; sitenin JavaScript'ine gömülür. Güvenliği veritabanındaki RLS kuralları sağlar (aşağıda nasıl test edeceğiniz var). Tek Supabase projesi kullandığınız için `.env.local` bütün müşterilerde aynı kalır; değişen sadece `site.config.ts`.

### 5) cPanel'e yükleme (FTP)

1. FileZilla ile müşterinin FTP bilgilerine bağlanın (cPanel > FTP Accounts). **Sunucu > Gizli dosyaları göster** seçeneğini açın.
2. `out/` klasörünün **içindekileri** (klasörün kendisini değil) `public_html/` içine sürükleyin. Eski bir site varsa önce yedeğini alın.
3. `.htaccess` dosyasının da yüklendiğinden emin olun (`out/.htaccess`; yoksa `public/.htaccess`'i elle yükleyin).
4. Kontrol: `alanadi.com`, `alanadi.com/randevu/`, `alanadi.com/panel/` açılmalı. `alanadi.com/panel` (sonunda / olmadan) da `/panel/`'e yönlenmeli.

`/panel` ve `/randevu` neden 404 vermiyor: `next.config.mjs` içinde `trailingSlash: true` var; build her sayfayı `panel/index.html` gibi klasör olarak üretir. Apache klasördeki `index.html`'i kendisi açar. `.htaccess` ayrıca sonunda `/` olmayan adresi yönlendirir, `404.html`'i hata sayfası yapar ve önbellek ayarlarını verir. SSL varsa `.htaccess`'teki HTTPS yönlendirme satırlarının başındaki `#` işaretini kaldırın.

Site alt klasörde olacaksa (ör. `alanadi.com/site/`): `.env.local`'e `NEXT_PUBLIC_BASE_PATH=/site` yazın, build alın, `out/` içeriğini `public_html/site/` içine yükleyin ve `.htaccess`'teki `/404.html` yolunu `/site/404.html` yapın.

Yayından sonra:
- Telefonda Ara, WhatsApp, Yol tarifi butonlarını deneyin.
- Kendi numaranızla bir randevu / sipariş gönderin, panelde göründüğünü ve "Onayla" + "Onay mesajı gönder" akışını kontrol edin. Sonra kaydı iptal edin.
- Site linkini müşterinin **Google İşletme Profili**'ne, `/randevu/` linkini Instagram biyografisine ekleyin.
- `siteAdresi` yazdıysanız Google Search Console'a `https://alanadi.com/sitemap.xml` adresini ekleyin.

### 6) Yeni müşteri ekleme akışı

Her yeni müşteri için:

1. Supabase'de kullanıcı oluşturun + `sites` satırını ekleyin (2. adım).
2. Projeyi müşteri adına kopyalayın ya da aynı klasörde `site.config.ts`'yi değiştirin. Önerilen düzen: her müşterinin ayarını `musteriler/selin-ada.ts` gibi ayrı dosyada saklayın; build alacağınız zaman içeriğini `site.config.ts`'ye kopyalayın. (`musteriler/` klasörü TypeScript kontrolüne girer; dosyalarda `import type { SiteConfig } from "../src/tipler";` satırı olsun.)
3. `npm run build` → `out/` → o müşterinin FTP'sine yükleyin.
4. Panel adresini, e-postasını ve şifresini müşteriye verin; ilk girişte birlikte bakın.

Kodda bir düzeltme yaptığınızda müşterilerin sitesini güncellemek için aynı müşteri ayarıyla yeniden build alıp yüklemeniz yeterli. Panelden girilen içerik veritabanında olduğu için kaybolmaz.

---

## Panelde neler var

- **Randevular / Rezervasyonlar**: onay bekleyen, bugün, yaklaşan, geçmiş, iptal. Onayla, iptal et, geri al. "Onay mesajı gönder" müşterinin WhatsApp'ını hazır mesajla açar (mesajda müşterinin iptal bağlantısı da olur). Müşteri kendi kodu ile iptal ettiyse kart "Müşteri iptal etti" rozeti ve yeni kayıt rozetiyle görünür. Çalışma saatleri / tatil yüzünden dışarıda kalan ileri tarihli randevular listenin üstünde, WhatsApp'tan haber verme kısayoluyla gösterilir. Yeni kayıtlar kırmızı rozetle işaretlenir, sekme başlığında sayısı görünür; panel açıkken liste her dakika ve sekmeye dönüldüğünde yenilenir.
- **Özet**: son 30 günde gelen randevu / sipariş sayısı, onay / iptal, en çok seçilen hizmetler, en yoğun gün ve saatler.
- **Siparişler** (pastane, fırın, çiçekçi): yeni / hazırlanıyor / teslim edildi / iptal, WhatsApp'tan yazma.
- **Bilgiler**: ad, slogan, iletişim, adres, Google puanı, kapak fotoğrafı (yükle ya da yol yaz), KVKK bilgileri (unvan, e-posta, saklama süresi) ve kategoriye özel metinler.
- **Hizmetler / Menü / Vitrin / İlanlar / Buketler / Paketler / Portfolyo**: ekle, düzenle, sırala, sil.
- **Çalışma saatleri** ve **Randevu ayarları**: online randevuyu aç/kapat, slot aralığı, kapasite, varsayılan süre, kaç gün ileri, en geç ne zaman, tatil günleri (yaklaşan **resmi tatiller tek dokunuşla**; dini bayramlar 2026–2027 için `src/lib/tatiller.ts`'de, sonraki yıllar oraya eklenir), formun üstündeki not. Saat değişikliği ya da kapatılan gün mevcut randevulara denk gelirse liste ve WhatsApp kısayolu çıkar; randevular kendiliğinden iptal edilmez.
- **Takvim**: "Bütün günü kapat" o gün randevu varsa kaç tane olduğunu sorar, kapattıktan sonra müşterilerin listesini haber verme kısayoluyla gösterir.

SEO başlığı ve açıklaması build sırasında `site.config.ts`'den alınır; panelden değişmez.

## Randevu nasıl çalışır, çifte rezervasyon nasıl önlenir

- **Birden fazla hizmet**: kuaför, berber, diş, veteriner, fotoğrafçı ve terzide müşteri birden fazla hizmet seçebilir (en fazla 6, toplam en fazla 720 dk). Formda toplam süre ve (fiyatlar görünürse) toplam fiyat canlı görünür; boş saatler toplam süreye göre hesaplanır. Toplam süreyi `randevu_olustur()` **sunucuda** `items.sure_dk` değerlerinden hesaplar; istemciden gelen süreye güvenmez. Kapatmak / açmak için `site.config.ts` içinde `randevu: { ..., cokluHizmet: false }`.
- **Kapalı saatler ve telefon randevusu**: panelde "Takvim / saat kapat" sekmesinden boş saate dokunarak kapatılır, aralık ya da bütün gün kapatılabilir, telefonla gelen randevu elle eklenir. Bunlar `appointments` tablosunda `kaynak = 'blok' / 'elle'` satırlarıdır; aynı çakışma kısıtına girer, sitede dolu görünür.
- **Fiyat gösterimi**: `icerik.fiyatGosterimi` (`"goster"`, `"baslayan"`, `"gizle"`; panel > Bilgiler). Tek kalemde listedeki "Fiyat gösterimi" alanıyla değiştirilir. Diş ve veteriner örneklerinde varsayılan `"gizle"`.

- `kapasite` kadar "kaynak" vardır (koltuk, masa, hekim). Her randevu bir kaynağı `[saat, saat + süre)` aralığında kaplar.
- Sitedeki saat listesi, `dolu_araliklar()` fonksiyonundan gelen dolu aralıklarla hesaplanır. Bu fonksiyon sadece tarih, saat ve kaynak numarası döndürür; isim, telefon gibi kişisel veri döndürmez.
- Talep `randevu_olustur()` fonksiyonuyla eklenir. Fonksiyon sunucuda yeniden kontrol eder: site yayında mı, randevu açık mı, telefon geçerli mi (05xx, +90, boşluklu yazımlar aynı sayılır; `+`/`00` ile yazılan yabancı numara kabul), tarih aralıkta mı, gün kapalı mı, saat çalışma saatlerinin ve slot düzeninin içinde mi, çok mu yakın. Kötüye kullanım sınırları: aynı numaradan en fazla 3 bekleyen gelecek talep ve günde 5 talep; site başına 10 dakikada en fazla 30 talep (bot seli). Formda ayrıca görünmez bir "tuzak" alanı var: bot doldurursa hiçbir şey kaydedilmez. Aynı gün için gelen talepler sıraya alınır (advisory lock).
- İki kişi aynı anda aynı saate basarsa biri kaydolur, diğerine "10:30 az önce başka bir müşteriye verildi" yazar ve **en yakın 3 boş saat** dokunulabilir öneri olarak çıkar.
- Her site talebine tahmin edilemez 8 karakterlik bir **randevu kodu** verilir (ör. `K7PM-3XQA`). Müşteri onay ekranında ve WhatsApp mesajında görür; `/randevu/?kod=…` bağlantısında kod + telefonunun son 4 hanesiyle randevusunu görür ve iptal eder. Bu fonksiyonlar ad / telefon döndürmez.
- Son garanti veritabanı kısıtı: `randevu_cakisma_yok` (exclusion constraint). Aynı sitede aynı kaynağa, iptal edilmemiş, zamanı kesişen iki kayıt **hiçbir yoldan** yazılamaz.
- Bekleyen talepler de saati tutar; işletme iptal ederse saat tekrar açılır.

## Güvenlik ve RLS testi

Kurallar (`supabase/schema.sql`):

- Ziyaretçi (anon anahtar): yayındaki sitenin içeriğini okur; randevu ve sipariş tablolarında **hiçbir yetkisi yoktur** (okuyamaz, doğrudan ekleyemez). Talepler yalnızca `randevu_olustur` / `siparis_olustur` fonksiyonlarıyla eklenir.
- Giriş yapmış işletme sahibi: yalnızca `owner_user_id` kendisi olan sitenin içeriğini, randevularını ve siparişlerini okur / günceller. Randevu ve siparişte sadece durum, görüldü ve not alanlarını değiştirebilir.
- Site eklemek, sahibini değiştirmek, yayından almak sadece SQL Editor'den (siz) yapılır.

Kendiniz test edin (terminalde; `URL` ve `ANON` yerine kendi değerlerinizi yazın):

```bash
URL=https://xxxx.supabase.co
ANON=anon_veya_publishable_anahtar

# 1) Randevuları okumayı dene → "permission denied" (401/403) dönmeli
curl "$URL/rest/v1/appointments?select=*" -H "apikey: $ANON"

# 2) Doğrudan randevu eklemeyi dene → hata dönmeli
curl -X POST "$URL/rest/v1/appointments" -H "apikey: $ANON" -H "Content-Type: application/json" \
  -d '{"site_id":"00000000-0000-0000-0000-000000000000","tarih":"2030-01-01","saat":"10:00","sure_dk":30,"musteri_ad":"Test","telefon":"05320000000"}'

# 3) Dolu saatler → sadece tarih / saat / kaynak_no görünmeli, isim ve telefon olmamalı
curl -X POST "$URL/rest/v1/rpc/dolu_araliklar" -H "apikey: $ANON" -H "Content-Type: application/json" \
  -d '{"p_slug":"selin-ada-kuafor","p_bas":"2026-01-01","p_bit":"2026-02-28"}'

# 4) Siparişleri okumayı dene → hata dönmeli
curl "$URL/rest/v1/orders?select=*" -H "apikey: $ANON"
```

Sahipler arası test: iki ayrı test kullanıcısı ve iki site açın. A kullanıcısıyla `/panel/`'e girin ve B'nin sitesinin build'ini açtığınızda "Bu hesap ... sitesine bağlı değil" uyarısını gördüğünüzü, A'nın panelinde B'nin randevularının hiç görünmediğini kontrol edin. SQL Editor'den de kontrol edebilirsiniz:

```sql
-- B kullanıcısı gibi davran ve A'nın randevularını saymayı dene → 0 olmalı
begin;
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', (select id from auth.users where email='b@ornek.com'), 'role','authenticated')::text, true);
select count(*) from appointments where site_id = (select id from sites where slug = 'a-sitesi');
rollback;
```

Ayrıca Supabase panelindeki **Advisors > Security Advisor** uyarı listesine bakın; tablolarda RLS kapalı uyarısı olmamalı.

## Güncelleme notu: schema.sql sürüm 4 (bir kez çalıştırın)

Sürüm 4 ile gelenler: personel bazlı randevu (`randevu_olustur` yeni `p_personel` parametresi), pastane / fırın günlük sipariş kapasitesi ve hazırlık süresi (`siparis_olustur`, yeni `dolu_teslim_gunleri`), emlak "Bu ilanla ilgileniyorum" talepleri (`orders.tur = 'ilan'`). **Supabase > SQL Editor**'de `supabase/schema.sql`'in tamamını bir kez daha çalıştırın; veri silinmez (sürüm 3 + örnek canlı veri üstüne iki kez çalıştırılıp denendi).

Çalıştırmadan önce: site çalışır; personel seçimi yapılmışsa randevu "Veritabanı güncel değil" hatasıyla WhatsApp'a yönlendirir ("Fark etmez" eski kurala göre alınır), günlük kapasite sunucuda uygulanmaz, ilan talepleri gönderilemez. Kontrol: `select public.sema_surumu();` → `4`.

## Yeni özellikler (panelden)

- **Yarın için WhatsApp hatırlatma** (Randevular sekmesinin üstü): yarının randevuları ve her biri için hazır mesajlı "WhatsApp ile hatırlat" düğmesi. Mesajda tarih, saat, hizmet, adres ve iptal linki var. "Gönderildi" işareti yalnızca o cihazda tutulur.
- **Tanıtım ve paylaşım** sekmesi:
  - *Google İşletme Profili*: kopyalanabilir randevu / sipariş / menü linki ve kısa nasıl yapılır.
  - *QR menü* (kafe, restoran, pastane, fırın): QR kodu (bağımlılıksız, `src/lib/qr.ts`), SVG indirme ve yazdırılabilir A6 masa kartı. `seo.siteAdresi` yazılı olmalı.
  - *Kampanya / duyuru bandı*: aç-kapa, metin, isteğe bağlı link, başlangıç-bitiş tarihi. İndirim / "önceki fiyat" için mevzuat uyarısı panelde yazar. Diş kliniğinde kapalı; veterinerde uyarı onaylanınca açılır.
  - *Müşteri yorumları*: işletme elle girer (ad → yalnızca baş harfleri saklanır, metin, ay, isteğe bağlı puan). Sitede "Google'daki tüm yorumlar" linki çıkar. JSON-LD'ye yorum / puan **eklenmez**. Diş kliniğinde kapalı.
- **Galeri** (her kategoride "Galeri" listesi; fotoğrafçıda portfolyo zaten var): sitede ızgara + büyütme penceresi (klavye ←/→/Esc, kaydırma, hareket azaltma tercihine uyar).
- **Menü alerjen ve kalori**: menü / vitrin öğelerinde 14 alerjen (işaretleme) ve kalori; sitede ve `/menu/`'de görünür.
- **Pastane / fırın teslim**: ürün başına "Hazırlık süresi (gün)", Bilgiler sekmesinde "Günlük sipariş kapasitesi". Formda teslim günü kutucukları; hazırlıktan önceki ve dolu günler seçilemez (sunucu da kontrol eder). Siparişler sekmesinde **Günlük görünüm** (gün başına sayı / kapasite).
- **Emlak**: ilan kartında "İncele" → `/ilan/?ilan=NO`; ilan başına WhatsApp (ilan no'lu mesaj) ve "Bu ilanla ilgileniyorum" formu. Panelde **İlan talepleri** sekmesi ve "İlan bazlı" görünüm.
- **Personel** sekmesi (kuaför/güzellik, berber, diş, veteriner, fotoğrafçı, terzi): ad, unvan, yaptığı hizmetler, isteğe bağlı kendi çalışma saatleri. Formda "Kiminle?" (Fark etmez / kişi). Randevudaki `kaynak_no` = personelin kalıcı numarası; çakışma kısıtı kişi başına geçerli. Takvimde saat kapatırken ve Randevular'da kişi filtresi var. Liste boşsa eski "kapasite" davranışı sürer.

Yeni alanların hepsi isteğe bağlıdır; mevcut `site.config.ts` / `musteriler/` dosyalarında değişiklik gerekmez (`icerik.kampanya`, `icerik.yorumlar`, `icerik.personel`, `icerik.siparisKapasite`, öğede `alerjenler`, `kalori`, `hazirlik`).

## Performans notları

- Sitenin JavaScript'ine yalnızca bu müşterinin teması girer: `npm run dev` / `npm run build` önce `scripts/tema-sec.mjs`'i çalıştırıp `src/temalar/secili.tsx`'i yazar. **`next build`'i doğrudan çağırmayın; `npm run build` kullanın** (kategori uyuşmazsa build anlaşılır bir hatayla durur).
- Ana sayfadaki randevu formu, bölüm ekrana yaklaşınca ayrı parça olarak yüklenir. Demo / Supabase veri katmanından yalnızca kullanılan iner.
- Yazı tipleri yerelde (`public/fonts/`, woff2, Türkçe karakterli, SIL OFL lisansları yanında). Google Fonts'a istek gitmez.

## Önceki güncelleme notu: schema.sql sürüm 3

Bu sürümle gelenler veritabanında yeni fonksiyon ve sütun ister. **Supabase > SQL Editor > New query**'ye `supabase/schema.sql` dosyasının tamamını yapıştırıp **Run** deyin. Mevcut `sites` satırı, kullanıcı bağlantısı ve randevular korunur (dosya PostgreSQL 16 üzerinde eski sürümün üstüne iki kez çalıştırılıp denendi).

Çalıştırmadan önce de siteler çalışır, ama:

- Ziyaretçi randevusu eski fonksiyonla alınır (çoklu hizmet tek satır olarak yazılır, iptal kodu olmaz).
- Panelin üstünde sarı **"Veritabanı güncel değil"** şeridi görünür; saat kapatma, müşteri iptal kodu ve fotoğraf yükleme çalışmaz.

(Sürüm 4'ü çalıştırınca bu adımlar da dahildir.)

## Supabase uyku (ücretsiz plan) ve yedek

Ücretsiz plandaki proje, bir hafta boyunca yeterli veritabanı etkinliği görmezse **duraklatılır** ([Supabase: Project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)); duraklatılan proje panelden **Resume project** ile geri açılır, veriler kaybolmaz. Duraklatıldığında:

- Site açılır (içerik `site.config.ts`'den gelir). Randevu / sipariş formunun yerinde "Online randevu sistemine şu an ulaşılamıyor. Size uygun günü ve saati WhatsApp'tan yazın…" mesajı, WhatsApp butonu ve "Tekrar dene" görünür. Form gönderilirken hata olursa seçilen gün / saat hazır mesajla WhatsApp'a aktarılır.
- Panel girişte "Sunucu şu an yanıt vermiyor… uyku moduna geçmiş olabilir" der.

**Uyanık tutmak (GitHub Actions, ücretsiz):** hazır iş dosyası `ci/supabase-uyanik.yml`; günde iki kez veritabanına çok hafif bir istek (`sema_surumu()`) atar. GitHub bu dosyayı yalnızca deponun kökündeki `.github/workflows/` klasöründe çalıştırır:

1. GitHub'da **private** bir depo açın (public depoda 60 gün commit olmazsa GitHub zamanlanmış işleri kapatır). En kolayı: depoda **Add file > Create new file**, dosya adı kutusuna `.github/workflows/supabase-uyanik.yml` yazın ve `ci/supabase-uyanik.yml`'in içeriğini yapıştırıp **Commit** deyin. (Projenin tamamını yüklerseniz de dosyayı o klasöre kopyalayın; `.env.local`'i yüklemeyin, `.gitignore`'da zaten var.)
2. **Settings > Secrets and variables > Actions > New repository secret**: `SUPABASE_URL` (`https://xxxx.supabase.co`) ve `SUPABASE_ANON_KEY` (anon / publishable anahtar; **service_role asla**).
3. **Actions > Supabase uyanık > Run workflow** ile bir kez elle çalıştırın; yeşil tik ve "Supabase uyanık." görmelisiniz. Kırmızıysa e-posta bildirimi gelir.

Alternatif: [cron-job.org](https://cron-job.org) gibi bir servisle günde bir `POST https://xxxx.supabase.co/rest/v1/rpc/sema_surumu` isteği (başlık: `apikey: <anon anahtar>`, gövde `{}`).

**Ne zaman ücretli plan:** Canlı (para ödeyen) müşteri sayısı 3–5'i geçince ya da bir müşteri randevularını tamamen siteye taşıyınca **Pro plana** geçin (25 USD/ay'dan; duraklatma yok, günlük otomatik yedek). Bu maliyeti yıllık bakım ücretine yansıtın.

**Yedek (ücretsiz planda otomatik yedek yok):** Haftada bir alın.

- Kolay yol: **Table Editor**'da `sites`, `items`, `opening_hours`, `appointment_settings`, `appointments`, `orders` tablolarını tek tek açıp **Export > Export to CSV**.
- Tam yedek (bilgisayarda PostgreSQL istemcisi kuruluysa; sürümü sunucudan eski olmasın): Supabase'de **Connect** butonundaki "Session pooler" bağlantı adresini alın ve
  ```bash
  pg_dump "postgresql://postgres.xxxx:SIFRE@aws-0-eu-central-1.pooler.supabase.com:5432/postgres" --schema=public -F c -f yedek-2026-11-23.dump
  ```
  Yedek dosyası müşteri telefonları içerir: şifreli bir klasörde saklayın, kimseyle paylaşmayın.

## Fotoğraf yükleme (Supabase Storage)

Panelde "Kapak fotoğrafı" ve ürün / ilan / buket / portfolyo satırlarındaki **Fotoğraf** alanında **Fotoğraf yükle** butonu vardır. Fotoğraf telefonda / tarayıcıda yüklemeden önce küçültülür (en uzun kenar 1600 px, WebP; desteklenmiyorsa JPEG; ~400 KB altı; konum gibi EXIF bilgileri taşınmaz) ve `site-gorselleri` kovasına `<site id>/<dosya>` olarak yazılır. Herkes okuyabilir; her sahip yalnızca kendi sitesinin klasörüne yazabilir / silebilir (`storage.objects` politikaları `schema.sql`'de).

`schema.sql` kovayı ve politikaları kendisi kurar. Run sonrası çıktıda "Storage ayarlanamadı" uyarısı görürseniz elle kurun:

1. **Storage > New bucket**: ad `site-gorselleri`, **Public bucket** açık, "Restrict file size" 1 MB, "Allowed MIME types" `image/jpeg, image/png, image/webp`.
2. `schema.sql`'in "STORAGE" bölümündeki dört `create policy ... on storage.objects` satırını SQL Editor'de tek tek çalıştırın.

Storage kurulmamışsa panel "Fotoğraf yükleme henüz kurulmadı" der; yol yazmak (`/img/...`) her zaman çalışır. Demo modunda fotoğraf bu tarayıcıda saklanır (küçük boyutlu).

## KVKK

- Her sitede `/kvkk/` aydınlatma metni sayfası var. Veri sorumlusu olarak `icerik.unvan` (boşsa işletme adı), adres, telefon ve varsa `icerik.eposta` yazılır; işlenen veriler kategoriye göre (ör. veterinerde "hayvanın türü ve adı", çiçekçide teslimat adresi) listelenir. Alt bilgide ve formların altında bu sayfaya bağlantı var.
- Formda **onay kutusu yok**, bilerek: aydınlatma bir bilgilendirmedir, onaya bağlanmaz (KVKK İlke Kararı 2026/347, RG 24.03.2026: aydınlatma ve açık rıza ayrı olmalı). Randevu / sipariş verisi talebin yerine getirilmesi için işlenir (KVKK m.5/2-c); pazarlama mesajı gönderilmediği için açık rıza istenmez. İleride kampanya / SMS izni eklenirse ayrı, isteğe bağlı bir kutu olmalı.
- Hangi metin sürümü gösterilerek alındığı her kayda yazılır (`appointments.ek._aydinlatma`, `orders.detay._aydinlatma`; panelde görünmez). Metni değiştirirseniz `src/lib/kvkk.ts`'deki sürümü artırın.
- Site **çerez kullanmaz**. Panel oturumu ve demo verileri tarayıcının localStorage'ında durur (yalnızca işletme sahibinin tarayıcısında). Google Haritalar IP adresini görebilir; metinde yazıyor. Yazı tipleri sitenin kendi sunucusundan gelir.
- Veritabanı Supabase'de (kurulumda AB bölgesi seçin, ör. Frankfurt); metinde yurt dışında barındırma olarak belirtildi. Farklı bölge seçtiyseniz `src/bilesenler/KvkkSayfasi.tsx`'i düzeltin.
- **Metin genel bir şablondur. Her işletme için yayına almadan önce bir hukukçuya kontrol ettirin**; özellikle saklama süresi, yurt dışına aktarım ve sizin "veri işleyen" rolünüz (müşteri sözleşmesine veri işleme maddesi) için.

## Sağlık kategorileri (diş kliniği, veteriner)

Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme Faaliyetleri Hakkında Yönetmelik (RG 12.11.2025) ücret / indirim / kampanya anlatımını ve hasta teşekkür yorumlarını kısıtlar, sitede son güncelleme tarihi ve içerikten sorumlu kişinin bulunmasını ister.

- **Diş kliniği**: fiyatlar sitede hiç görünmez (panelde "Fiyat gösterimi" kilitli; fiyat yazsanız bile siteye çıkmaz). Randevu formundaki not alanı "Sağlık bilgisi yazmayın" der.
- **Veteriner**: aynı temkinli varsayılan (fiyat gizli) ama işletme açabilir; meslek kurallarını işletmeyle konuşun.
- Her iki kategoride alt bilgide "Son güncelleme: <tarih>. İçerikten sorumlu: <icerikSorumlusu>" satırı var. Tarih, panelde içerik en son ne zaman değiştiyse odur (yoksa build tarihi). Panelde "İçerikten sorumlu kişi" boşsa Bilgiler kaydedilmez.
- Google puanı rozetinin bu yönetmelik kapsamında nasıl değerlendirileceği net değil: puanı 0 yaparsanız rozet gizlenir; işletmeye riski söyleyin.
- `src/kategoriler.ts` > `saglik: "kilitli" | "temkinli"`; ileride kampanya / yorum bölümü eklenirse `tanitimSerbest()` ile bu kategorilerde kapalı tutulmalı.

## SEO

- `sitemap.xml` ve `robots.txt` build sonunda üretilir (`seo.siteAdresi` gerekli). `robots.txt` `/panel/`'i kapatır.
- Ana sayfada LocalBusiness JSON-LD: ad, adres, telefon, çalışma saatleri (`openingHoursSpecification`; gece yarısını geçen saatler dahil), harita bağlantısı, görsel. **Puan (`aggregateRating`) bilerek yok**: Google, işletmenin kendi sitesinde kendisi hakkındaki puanı yıldız olarak göstermez ve başka siteden (Google Haritalar) alınan puanın işaretlenmesini kurala aykırı sayar ([Google: Review snippet](https://developers.google.com/search/docs/appearance/structured-data/review-snippet)). Puan rozeti sayfada görsel olarak kalır.
- Link önizlemesi (WhatsApp, Instagram): `icerik.gorseller.paylasim` (yoksa kapak) kullanılır; ikisi de boşsa kategoriye hazır 1200×630 görsel (`public/og/<kategori>.png`, tema renkleriyle). Önizleme için `siteAdresi` gerekli.
- `/randevu/` ve `/kvkk/` kendi canonical adresini taşır.

## Gerçek hayat senaryoları (nasıl davranır)

| Durum | Ne olur |
|---|---|
| Supabase uyudu / internet yok | Site açılır; formun yerinde sakin bir WhatsApp yönlendirmesi ve "Tekrar dene"; bağlantı gelince kendiliğinden yeniden dener. Panel üstte "İnternet bağlantısı yok" şeridi gösterir. |
| `schema.sql` güncellenmedi | Ziyaretçi randevusu eski fonksiyonla alınır; panelde "Veritabanı güncel değil" şeridi. |
| İki kişi aynı saate | Biri kaydolur, diğerine en yakın 3 boş saat önerilir (veritabanı kısıtı çifte kaydı her yoldan engeller). |
| Çift tıklama / yavaş 3G | Buton "Gönderiliyor…" olur, ikinci gönderim engellenir; 20 sn'de yanıt yoksa "Talebiniz ulaşmış olabilir, WhatsApp'tan teyit edin" der. |
| Aynı telefondan çok talep / bot | Telefon başına ve site başına sınır; görünmez tuzak alanı. |
| Müşteri gelemeyecek | Onay ekranındaki / WhatsApp mesajındaki kodla `/randevu/#iptal`'den iptal eder; saat hemen boşalır, panelde rozet. |
| Gün kapatılırken randevu var | Kaç randevu olduğu sorulur; kapattıktan sonra müşteri listesi + WhatsApp kısayolu. Randevular kendiliğinden iptal edilmez. |
| Çalışma saatleri değişti | Dışarıda kalan ileri tarihli randevular Çalışma saatleri ve Randevular sekmesinde listelenir. |
| Ziyaretçi yurtdışında | Bugün / yarın, "şu an açık", boş saatler İstanbul saatine göre; "Saatler Türkiye saatiyle (GMT+3)" notu. Gece yarısını geçen saatler ve ay / yıl geçişi doğru. |
| Panelde oturum süresi doldu | Panel kapanmaz; üstte giriş penceresi açılır, kaydedilmemiş değişiklik kaybolmaz, girişten sonra tekrar "Kaydet". |
| Panel iki cihazda açık | Randevu işlemleri satır satır, çakışmaz. Listeler (hizmet / ürün) başka cihazda değiştiyse kaydetmeden önce fark edilir: "Bu liste başka bir cihazda değiştirilmiş… sayfayı yenileyin". Bilgiler ve saatlerde son kaydeden geçerlidir. |

## E-posta / SMS bildirimi eklemek (isteğe bağlı)

Bu proje sunucu kullanmadığı için e-posta ya da SMS göndermez. İşletme sahibi yeni talepleri panelde rozetle görür, müşteri "talebiniz alındı" ekranını ve WhatsApp'tan haber verme butonunu görür. Anlık bildirim isterseniz Supabase tarafında eklenebilir, site koduna dokunmak gerekmez:

1. Bir e-posta servisi seçin (ör. Resend, Brevo) ve API anahtarını alın.
2. Supabase'de **Edge Functions** ile küçük bir fonksiyon yazın (`supabase functions new yeni-randevu`). Fonksiyon gelen kaydı okur, `sites.owner_user_id` üzerinden sahibin e-postasını bulur ve servise gönderir. API anahtarını **Edge Functions > Secrets**'a koyun, koda yazmayın.
3. **Database > Webhooks > Create a new hook**: tablo `appointments` (ve/veya `orders`), olay **Insert**, tür **Supabase Edge Functions**, fonksiyon `yeni-randevu`.

SMS için aynı yapı Netgsm, İleti Merkezi gibi bir servisle kurulur. Telegram botu da ucuz ve hızlı bir seçenektir.

## Bilinmesi gerekenler

- Fotoğraflar panelden yüklenebilir (Supabase Storage) ya da `public/img/` klasörüne konup yolu yazılır.
- "Şu an açık", takvim ve boş saatler İstanbul saatine göre çizilir (ziyaretçinin cihaz saat diliminden bağımsız); sunucu da İstanbul saatiyle kontrol eder. Cihazın saati elle yanlış ayarlanmışsa ekrandaki "bugün" kayabilir, sunucu yine reddeder.
- Müşteri panele hiç girmeden önce sunucu, kendi varsayılan randevu ayarlarını (30 dk slot, 1 kapasite) kullanır. Siteyi yayınladıktan sonra **panele bir kere girin**; config içeriği ve ayarlar veritabanına kopyalanır.
- Panelde silinen bir hizmetin geçmiş randevuları silinmez; randevuda hizmet adı yazılı kalır.
- Demo modunun verileri sadece o tarayıcıdadır; gerçek müşteriler için kullanılmaz.
- Diş kliniği ve veteriner sitelerinde meslek birliklerinin reklam kurallarına dikkat edin: "en iyi", "garantili", kampanya / indirim dili ve önce-sonra fotoğrafı kullanmayın. Fiyat yazmak istemezseniz fiyat alanını boş bırakın.
- Yazı tipleri yerelde barındırılır (`public/fonts/`). Google Fonts'ta olup sunucuda bulunmayan aileler en yakın açık lisanslı aileyle değiştirildi (ör. Bodoni Moda → Gloock, Jost → Poppins); listesi `public/fonts/<kategori>.css`'te.
- `npm install` sırasında bir sürüm bulunamazsa (`ETARGET`), `package.json`'daki ilgili sürümü bir üst yama sürümüyle değiştirin (ör. `next` için `npm view next@15.5 version` ile listeleyin).

## Klasör yapısı

```
site.config.ts          ← müşteri ayarları (her build için bu değişir)
ornekler/               ← 12 kategori için hazır ayarlar
app/                    ← sayfalar: (site)/ ana sayfa + randevu, panel/
src/temalar/            ← kategori temaları (Kuafor.tsx, Berber.tsx, ...)
src/bilesenler/         ← ortak parçalar, randevu formu, sipariş
src/panel/              ← yönetim paneli
src/lib/                ← Supabase istemcisi, demo modu, saat / randevu hesapları
public/tema/            ← tema CSS'leri (her site yalnızca kendi temasını yükler)
public/fonts/           ← yerel yazı tipleri (woff2) + kategori @font-face CSS'leri + OFL lisansları
scripts/tema-sec.mjs    ← build öncesi seçili temayı yazar (src/temalar/secili.tsx)
public/.htaccess        ← cPanel / Apache ayarları
supabase/schema.sql     ← tablolar, RLS, fonksiyonlar, Storage politikaları
scripts/seo-dosyalari.mjs ← build sonrası sitemap.xml + robots.txt
public/og/              ← kategori başına hazır link önizleme görseli (1200×630)
ci/supabase-uyanik.yml  ← Supabase uyanık tutma (GitHub Actions; deponun .github/workflows/ klasörüne kopyalanır)
```

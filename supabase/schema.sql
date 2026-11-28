-- =====================================================================
--  SİTE MOTORU — Supabase veritabanı şeması
--  Tek Supabase projesi TÜM müşterilere hizmet eder (çok kiracılı).
--
--  Kurulum: Supabase > SQL Editor > New query > bu dosyanın tamamını
--  yapıştırın > Run. Tekrar çalıştırılabilir (idempotent yazıldı).
--
--  Güvenlik özeti
--  * anon (ziyaretçi): yayındaki sitenin içeriğini okur; randevu/sipariş
--    talebini SADECE randevu_olustur / siparis_olustur fonksiyonlarıyla
--    ekler. Hiçbir randevu/sipariş satırını OKUYAMAZ.
--  * authenticated (işletme sahibi): yalnızca sites.owner_user_id kendisi
--    olan sitenin içeriğini, randevularını ve siparişlerini okur/günceller.
--  * Yeni site eklemek, site sahibini değiştirmek, siteyi yayından almak
--    sadece SQL Editor'den (yönetici) yapılır.
-- =====================================================================

create extension if not exists btree_gist;   -- çakışan randevuyu engelleyen kısıt için
create extension if not exists pgcrypto;     -- gen_random_uuid()

-- ---------------------------------------------------------------------
--  TABLOLAR
-- ---------------------------------------------------------------------

create table if not exists public.sites (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,59}$'),
  kategori       text not null check (kategori in
                   ('kuafor','berber','kafe','restoran','pastane','firin','emlak',
                    'terzi','cicekci','fotografci','dis','veteriner')),
  owner_user_id  uuid references auth.users(id) on delete set null,
  yayinda        boolean not null default true,
  -- Panelden düzenlenen metinler (ad, slogan, telefon, adres...). "__tohum": true
  -- olduğunda site, liste ve saatleri config yerine veritabanından okur.
  ayarlar        jsonb not null default '{}'::jsonb check (pg_column_size(ayarlar) < 65536),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- Hizmetler, menü ürünleri, vitrin ürünleri, ilanlar, buketler, galeri kareleri
create table if not exists public.items (
  id          uuid primary key default gen_random_uuid(),
  site_id     uuid not null references public.sites(id) on delete cascade,
  tur         text not null check (tur in ('hizmet','menu','urun','ilan','buket','galeri')),
  sira        integer not null default 0,
  grup        text check (char_length(grup) <= 80),
  ad          text not null check (char_length(ad) between 1 and 160),
  fiyat       text check (char_length(fiyat) <= 60),
  aciklama    text check (char_length(aciklama) <= 600),
  sure_dk     integer check (sure_dk is null or sure_dk between 5 and 720),
  aktif       boolean not null default true,
  ek          jsonb not null default '{}'::jsonb check (pg_column_size(ek) < 8192),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists items_site_tur_sira on public.items (site_id, tur, sira);

-- Çalışma saatleri. gun: 0 = Pazartesi … 6 = Pazar.
-- kapanis <= acilis ise gece yarısını geçer (ör. 09:00 – 01:00).
create table if not exists public.opening_hours (
  site_id  uuid not null references public.sites(id) on delete cascade,
  gun      smallint not null check (gun between 0 and 6),
  acilis   time,
  kapanis  time,
  kapali   boolean not null default false,
  primary key (site_id, gun),
  check (kapali or (acilis is not null and kapanis is not null))
);

create table if not exists public.appointment_settings (
  site_id             uuid primary key references public.sites(id) on delete cascade,
  acik                boolean not null default true,
  slot_dk             integer not null default 30  check (slot_dk between 5 and 240),
  kapasite            integer not null default 1   check (kapasite between 1 and 50),
  varsayilan_sure_dk  integer not null default 30  check (varsayilan_sure_dk between 5 and 720),
  ileri_gun           integer not null default 30  check (ileri_gun between 0 and 365),
  min_onceden_dk      integer not null default 60  check (min_onceden_dk between 0 and 10080),
  kapali_tarihler     date[] not null default '{}',
  form_notu           text check (char_length(form_notu) <= 300),
  updated_at          timestamptz not null default now()
);

create table if not exists public.appointments (
  id            uuid primary key default gen_random_uuid(),
  site_id       uuid not null references public.sites(id) on delete cascade,
  oge_id        uuid references public.items(id) on delete set null,
  hizmet_ad     text check (char_length(hizmet_ad) <= 200),
  tarih         date not null,
  saat          time not null,
  sure_dk       integer not null check (sure_dk between 5 and 720),
  -- hangi koltuk / masa / hekim (1..kapasite). randevu_olustur() atar.
  kaynak_no     smallint not null default 1 check (kaynak_no between 1 and 50),
  kisi_sayisi   smallint check (kisi_sayisi is null or kisi_sayisi between 1 and 500),
  musteri_ad    text not null check (char_length(musteri_ad) between 2 and 100),
  telefon       text not null check (char_length(telefon) between 10 and 20),
  musteri_notu  text check (char_length(musteri_notu) <= 500),
  ek            jsonb not null default '{}'::jsonb check (pg_column_size(ek) < 2048),
  durum         text not null default 'bekliyor' check (durum in ('bekliyor','onaylandi','iptal')),
  goruldu       boolean not null default false,
  isletme_notu  text check (char_length(isletme_notu) <= 500),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  aralik        tsrange generated always as
                  (tsrange(tarih + saat, tarih + saat + sure_dk * interval '1 minute', '[)')) stored
);

-- ÇİFTE REZERVASYON GARANTİSİ: aynı sitede, aynı kaynakta (koltuk/masa),
-- iptal edilmemiş iki randevunun zaman aralığı kesişemez.
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'randevu_cakisma_yok') then
    alter table public.appointments
      add constraint randevu_cakisma_yok
      exclude using gist (site_id with =, kaynak_no with =, aralik with &&)
      where (durum <> 'iptal');
  end if;
end $$;
create index if not exists appointments_site_tarih on public.appointments (site_id, tarih, saat);

-- ---------------------------------------------------------------------
--  SÜRÜM 2 EKLERİ (mevcut veritabanına güvenle uygulanır)
--  * hizmetler: randevuda seçilen hizmetlerin anlık görüntüsü
--    [{ "id": uuid|null, "ad": "...", "sure_dk": 30, "fiyat": "450", "fiyat_tipi": null }]
--    hizmet_ad (tek satır özet) ve oge_id (ilk hizmet) geriye dönük uyum için dolmaya devam eder.
--  * kaynak: 'site' (ziyaretçi talebi), 'elle' (işletmenin girdiği telefon randevusu),
--    'blok' (işletmenin kapattığı saat). Bloklar da aynı tabloda durur, böylece
--    randevu_cakisma_yok kısıtı kapalı saatler için de geçerlidir.
-- ---------------------------------------------------------------------

alter table public.appointments add column if not exists hizmetler jsonb not null default '[]'::jsonb;
alter table public.appointments add column if not exists kaynak text not null default 'site';

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'appointments_hizmetler_kontrol') then
    alter table public.appointments add constraint appointments_hizmetler_kontrol
      check (jsonb_typeof(hizmetler) = 'array' and pg_column_size(hizmetler) < 4096);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'appointments_kaynak_kontrol') then
    alter table public.appointments add constraint appointments_kaynak_kontrol
      check (kaynak in ('site', 'elle', 'blok'));
  end if;
end $$;

-- Bloklarda müşteri adı / telefon yok; telefon randevusunda telefon isteğe bağlı.
alter table public.appointments drop constraint if exists appointments_musteri_ad_check;
alter table public.appointments drop constraint if exists appointments_telefon_check;
alter table public.appointments alter column musteri_ad drop not null;
alter table public.appointments alter column telefon drop not null;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'appointments_kisi_kontrol') then
    alter table public.appointments add constraint appointments_kisi_kontrol check (
      (kaynak = 'blok' or (musteri_ad is not null and char_length(musteri_ad) between 2 and 100))
      and (telefon is null or char_length(telefon) between 10 and 20)
      and (kaynak <> 'site' or telefon is not null)
    );
  end if;
end $$;

-- ---------------------------------------------------------------------
--  SÜRÜM 3 EKLERİ (mevcut veritabanına güvenle uygulanır; veri silinmez)
--  * kod: müşterinin randevusunu sorgulayıp iptal edebilmesi için tahmin
--    edilemez kısa kod (8 karakter, ~40 bit) — telefonun son 4 hanesiyle birlikte istenir.
--  * musteri_iptal_at: müşteri kendi kodu ile iptal ettiyse zamanı (panelde görünür).
-- ---------------------------------------------------------------------

alter table public.appointments add column if not exists kod text;
alter table public.appointments add column if not exists musteri_iptal_at timestamptz;
create unique index if not exists appointments_kod on public.appointments (kod) where kod is not null;
create index if not exists appointments_site_olusturma on public.appointments (site_id, created_at);

create table if not exists public.orders (
  id             uuid primary key default gen_random_uuid(),
  site_id        uuid not null references public.sites(id) on delete cascade,
  tur            text not null check (tur in ('pasta','firin','cicek','genel')),
  detay          jsonb not null default '{}'::jsonb check (pg_column_size(detay) < 4096),
  musteri_ad     text not null check (char_length(musteri_ad) between 2 and 100),
  telefon        text not null check (char_length(telefon) between 10 and 20),
  teslim_tarihi  date,
  durum          text not null default 'yeni' check (durum in ('yeni','hazirlaniyor','tamamlandi','iptal')),
  goruldu        boolean not null default false,
  isletme_notu   text check (char_length(isletme_notu) <= 500),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists orders_site_tarih on public.orders (site_id, created_at desc);

-- ---------------------------------------------------------------------
--  SÜRÜM 4 EKLERİ (mevcut veritabanına güvenle uygulanır; veri silinmez)
--  * orders.tur 'ilan': emlak sitesinde "Bu ilanla ilgileniyorum" talebi
--  * teslim gününe göre sipariş sayımı (pastane / fırın günlük kapasite)
--  * personel bazlı randevu: sites.ayarlar->'personel' ([{no, ad, hizmetler, saatler}]),
--    randevudaki kaynak_no = personel.no (çakışma kısıtı aynen geçerli)
--  * kampanya bandı, müşteri yorumları, galeri: sites.ayarlar / items (şema değişmez)
-- ---------------------------------------------------------------------

alter table public.orders drop constraint if exists orders_tur_check;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'orders_tur_kontrol') then
    alter table public.orders add constraint orders_tur_kontrol
      check (tur in ('pasta','firin','cicek','genel','ilan'));
  end if;
end $$;
create index if not exists orders_site_teslim on public.orders (site_id, teslim_tarihi) where teslim_tarihi is not null;

-- ---------------------------------------------------------------------
--  TETİKLEYİCİLER
-- ---------------------------------------------------------------------

create or replace function public.guncellendi()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['sites','items','appointment_settings','appointments','orders'] loop
    execute format('drop trigger if exists %I_guncellendi on public.%I', t, t);
    execute format('create trigger %I_guncellendi before update on public.%I
                    for each row execute function public.guncellendi()', t, t);
  end loop;
end $$;

-- Yeni site eklenince varsayılan randevu ayarı satırı oluşsun
create or replace function public.site_eklendi()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.appointment_settings (site_id) values (new.id) on conflict do nothing;
  return new;
end $$;

drop trigger if exists sites_eklendi on public.sites;
create trigger sites_eklendi after insert on public.sites
  for each row execute function public.site_eklendi();

-- ---------------------------------------------------------------------
--  YARDIMCI: oturumdaki kullanıcı bu sitenin sahibi mi?
-- ---------------------------------------------------------------------

create or replace function public.site_sahibi_mi(p_site uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.sites s
    where s.id = p_site and s.owner_user_id = (select auth.uid())
  );
$$;

create or replace function public.site_yayinda_mi(p_site uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.sites s where s.id = p_site and s.yayinda);
$$;

-- Telefonu karşılaştırılabilir biçime indirger: "0532 111 22 33", "+90 532 111 22 33",
-- "905321112233" → "5321112233". Yabancı numaralarda rakamlar (baştaki 00 atılır).
create or replace function public.tel_normal(p text)
returns text language plpgsql immutable set search_path = '' as $$
declare r text := regexp_replace(coalesce(p, ''), '\D', '', 'g');
begin
  if left(r, 2) = '00' then r := substr(r, 3); end if;
  if char_length(r) = 12 and left(r, 2) = '90' then r := substr(r, 3); end if;
  if char_length(r) = 11 and left(r, 1) = '0' then r := substr(r, 2); end if;
  return r;
end $$;

-- Türkiye numarası (cep 5xx, sabit 2xx-4xx, 850) ya da + / 00 ile yazılmış yabancı numara
create or replace function public.tel_gecerli(p text)
returns boolean language sql immutable set search_path = '' as $$
  select public.tel_normal(p) ~ '^(5[0-9]{9}|[2-4][0-9]{9}|8[58]0[0-9]{7})$'
      or (coalesce(p, '') ~ '^\s*(\+|00)' and public.tel_normal(p) !~ '^90'
          and char_length(public.tel_normal(p)) between 8 and 15);
$$;

-- Tahmin edilemez randevu kodu: 8 karakter, 32 harfli alfabe (0/O ve 1/I karışmasın diye yok).
-- Kaynak: gen_random_uuid() (güçlü rastgele). 32^8 ≈ 1,1 trilyon olasılık.
create or replace function public.randevu_kodu()
returns text language plpgsql volatile set search_path = '' as $$
declare
  a constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  b bytea := uuid_send(gen_random_uuid());
  k text := '';
  i integer;
begin
  -- uuid'nin sürüm/variant baytlarını (6 ve 8) atla
  for i in 0 .. 15 loop
    continue when i in (6, 8);
    k := k || substr(a, (get_byte(b, i) % 32) + 1, 1);
    exit when char_length(k) = 8;
  end loop;
  return k;
end $$;

-- Sitenin personel listesindeki en büyük numara (kaynak_no); personel yoksa 0
create or replace function public.personel_en_buyuk(p_site uuid)
returns integer language sql stable set search_path = '' as $$
  select coalesce(max((e.value->>'no')::int), 0)
  from public.sites s,
       jsonb_array_elements(case when jsonb_typeof(s.ayarlar->'personel') = 'array'
                                 then s.ayarlar->'personel' else '[]'::jsonb end) as e(value)
  where s.id = p_site and (e.value->>'no') ~ '^[0-9]{1,2}$';
$$;

-- Veritabanı şema sürümü (panel, schema.sql'in çalıştırılıp çalıştırılmadığını buradan anlar)
create or replace function public.sema_surumu()
returns integer language sql immutable set search_path = '' as $$ select 4 $$;

-- ---------------------------------------------------------------------
--  YETKİLER (önce hepsini kapat, sonra gerekeni aç)
-- ---------------------------------------------------------------------

revoke all on public.sites, public.items, public.opening_hours, public.appointment_settings,
              public.appointments, public.orders from anon, authenticated;

-- okuma (satırları RLS süzer)
grant select (id, slug, kategori, yayinda, ayarlar) on public.sites to anon, authenticated;
grant select on public.items, public.opening_hours, public.appointment_settings to anon, authenticated;
grant select on public.appointments, public.orders to authenticated;

-- işletme sahibinin yazabildikleri
grant update (ayarlar) on public.sites to authenticated;
grant insert, update, delete on public.items, public.opening_hours to authenticated;
grant insert, update on public.appointment_settings to authenticated;
grant update (durum, goruldu, isletme_notu) on public.appointments to authenticated;
grant update (durum, goruldu, isletme_notu) on public.orders to authenticated;
grant delete on public.appointments, public.orders to authenticated;
-- DİKKAT: anon'a appointments/orders için HİÇBİR tablo yetkisi verilmez.
-- Talepler aşağıdaki security definer fonksiyonlarla eklenir.

-- ---------------------------------------------------------------------
--  ROW LEVEL SECURITY
-- ---------------------------------------------------------------------

alter table public.sites                enable row level security;
alter table public.items                enable row level security;
alter table public.opening_hours        enable row level security;
alter table public.appointment_settings enable row level security;
alter table public.appointments         enable row level security;
alter table public.orders               enable row level security;

drop policy if exists sites_okuma on public.sites;
create policy sites_okuma on public.sites for select to anon, authenticated
  using (yayinda or owner_user_id = (select auth.uid()));

drop policy if exists sites_sahip_guncelle on public.sites;
create policy sites_sahip_guncelle on public.sites for update to authenticated
  using (owner_user_id = (select auth.uid()))
  with check (owner_user_id = (select auth.uid()));

-- items / opening_hours / appointment_settings: herkes yayındakini okur, sahip yazar
drop policy if exists items_okuma on public.items;
create policy items_okuma on public.items for select to anon, authenticated
  using ((aktif and public.site_yayinda_mi(site_id)) or public.site_sahibi_mi(site_id));

drop policy if exists items_sahip on public.items;
create policy items_sahip on public.items for all to authenticated
  using (public.site_sahibi_mi(site_id)) with check (public.site_sahibi_mi(site_id));

drop policy if exists saatler_okuma on public.opening_hours;
create policy saatler_okuma on public.opening_hours for select to anon, authenticated
  using (public.site_yayinda_mi(site_id) or public.site_sahibi_mi(site_id));

drop policy if exists saatler_sahip on public.opening_hours;
create policy saatler_sahip on public.opening_hours for all to authenticated
  using (public.site_sahibi_mi(site_id)) with check (public.site_sahibi_mi(site_id));

drop policy if exists randevu_ayar_okuma on public.appointment_settings;
create policy randevu_ayar_okuma on public.appointment_settings for select to anon, authenticated
  using (public.site_yayinda_mi(site_id) or public.site_sahibi_mi(site_id));

drop policy if exists randevu_ayar_sahip on public.appointment_settings;
create policy randevu_ayar_sahip on public.appointment_settings for all to authenticated
  using (public.site_sahibi_mi(site_id)) with check (public.site_sahibi_mi(site_id));

-- appointments / orders: SADECE site sahibi görür ve günceller. Ekleme politikası yok.
drop policy if exists randevular_sahip_okuma on public.appointments;
create policy randevular_sahip_okuma on public.appointments for select to authenticated
  using (public.site_sahibi_mi(site_id));
drop policy if exists randevular_sahip_guncelle on public.appointments;
create policy randevular_sahip_guncelle on public.appointments for update to authenticated
  using (public.site_sahibi_mi(site_id)) with check (public.site_sahibi_mi(site_id));
drop policy if exists randevular_sahip_sil on public.appointments;
create policy randevular_sahip_sil on public.appointments for delete to authenticated
  using (public.site_sahibi_mi(site_id));

drop policy if exists siparisler_sahip_okuma on public.orders;
create policy siparisler_sahip_okuma on public.orders for select to authenticated
  using (public.site_sahibi_mi(site_id));
drop policy if exists siparisler_sahip_guncelle on public.orders;
create policy siparisler_sahip_guncelle on public.orders for update to authenticated
  using (public.site_sahibi_mi(site_id)) with check (public.site_sahibi_mi(site_id));
drop policy if exists siparisler_sahip_sil on public.orders;
create policy siparisler_sahip_sil on public.orders for delete to authenticated
  using (public.site_sahibi_mi(site_id));

-- ---------------------------------------------------------------------
--  RPC: yayındaki sitenin tüm public verisi (tek istekte)
-- ---------------------------------------------------------------------

create or replace function public.site_verisi(p_slug text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'site_id', s.id,
    'kategori', s.kategori,
    'ayarlar', s.ayarlar,
    -- içeriğin son güncellenme zamanı (sağlık sitelerinde "Son güncelleme" satırı için)
    'guncellendi', greatest(s.updated_at,
                            (select max(i.updated_at) from public.items i where i.site_id = s.id)),
    'items', coalesce((
        select jsonb_agg(jsonb_build_object(
                 'id', i.id, 'tur', i.tur, 'grup', i.grup, 'ad', i.ad, 'fiyat', i.fiyat,
                 'aciklama', i.aciklama, 'sure_dk', i.sure_dk, 'ek', i.ek)
               order by i.tur, i.sira, i.created_at)
        from public.items i where i.site_id = s.id and i.aktif), '[]'::jsonb),
    'saatler', coalesce((
        select jsonb_agg(jsonb_build_object(
                 'gun', h.gun, 'acilis', to_char(h.acilis, 'HH24:MI'),
                 'kapanis', to_char(h.kapanis, 'HH24:MI'), 'kapali', h.kapali) order by h.gun)
        from public.opening_hours h where h.site_id = s.id), '[]'::jsonb),
    'randevu', (
        select jsonb_build_object(
                 'acik', a.acik, 'slot_dk', a.slot_dk, 'kapasite', a.kapasite,
                 'varsayilan_sure_dk', a.varsayilan_sure_dk, 'ileri_gun', a.ileri_gun,
                 'min_onceden_dk', a.min_onceden_dk, 'kapali_tarihler', a.kapali_tarihler, 'form_notu', a.form_notu)
        from public.appointment_settings a where a.site_id = s.id)
  )
  from public.sites s
  where s.slug = p_slug and s.yayinda;
$$;

-- ---------------------------------------------------------------------
--  RPC: dolu saat aralıkları (kişisel veri YOK: sadece tarih, saat, kaynak)
-- ---------------------------------------------------------------------

create or replace function public.dolu_araliklar(p_slug text, p_bas date, p_bit date)
returns table (tarih date, baslangic text, bitis text, kaynak_no smallint)
language sql stable security definer set search_path = '' as $$
  select a.tarih,
         to_char(a.saat, 'HH24:MI'),
         case when a.tarih + a.saat + a.sure_dk * interval '1 minute' >= a.tarih + 1
              then '24:00' else to_char(a.saat + a.sure_dk * interval '1 minute', 'HH24:MI') end,
         a.kaynak_no
  from public.appointments a
  join public.sites s on s.id = a.site_id
  where s.slug = p_slug and s.yayinda
    and a.durum <> 'iptal'
    and a.tarih between p_bas and least(p_bit, p_bas + 62)
  order by a.tarih, a.saat;
$$;

-- ---------------------------------------------------------------------
--  RPC: randevu talebi oluştur (ziyaretçi). Bütün kuralları sunucuda uygular.
--  p_hizmetler: [{"id": "<items.id>", "ad": "..."}] (en fazla 6). Toplam süre
--  İSTEMCİYE GÜVENİLMEDEN items.sure_dk değerlerinden hesaplanır.
--  Hata kodları (message): site_yok, randevu_kapali, bilgi_eksik, telefon_gecersiz,
--  tarih_gecersiz, gun_kapali, saat_gecersiz, cok_yakin, cok_fazla_talep, yogun, dolu,
--  hizmet_cok, sure_cok, hizmet_gecersiz
--  Kötüye kullanım sınırları: aynı telefondan en fazla 3 bekleyen gelecek talep ve
--  günde en fazla 5 talep; site başına 10 dakikada en fazla 30 talep.
-- ---------------------------------------------------------------------

-- eski tek hizmetli imza (sürüm 1) kaldırılır
drop function if exists public.randevu_olustur(text, uuid, text, date, time, integer, text, text, text, jsonb);

-- sürüm 4: p_personel eklendi (eski 9 parametreli imza kaldırılır; eski istemci aynı adlarla çağırmaya devam eder)
drop function if exists public.randevu_olustur(text, jsonb, date, time, integer, text, text, text, jsonb);

create or replace function public.randevu_olustur(
  p_slug text, p_hizmetler jsonb, p_tarih date, p_saat time,
  p_kisi integer, p_ad text, p_telefon text, p_not text, p_ek jsonb default '{}'::jsonb,
  p_personel integer default null
) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_site    public.sites%rowtype;
  v_ayar    public.appointment_settings%rowtype;
  v_saat    public.opening_hours%rowtype;
  v_simdi   timestamp := (now() at time zone 'Europe/Istanbul');
  v_sure    integer;
  v_hizmet  text := null;
  v_oge     uuid := null;
  v_liste   jsonb := '[]'::jsonb;
  v_girdi   jsonb := coalesce(p_hizmetler, '[]'::jsonb);
  v_el      jsonb;
  v_idtxt   text;
  v_tur     text;
  v_tohum   boolean;
  v_toplam  integer := 0;
  i_id      uuid;
  i_ad      text;
  i_sure    integer;
  i_fiyat   text;
  i_tip     text;
  v_bas     timestamp;
  v_bit     timestamp;
  v_acilis  integer;
  v_kapanis integer;
  v_dk      integer;
  v_tel     text := public.tel_normal(p_telefon);
  v_id      uuid;
  v_kod     text;
  k         integer;
  v_personel jsonb := '[]'::jsonb;
  v_p       jsonb;
  v_no      integer;
  v_m       text[];
  v_pa      integer;
  v_pk      integer;
  v_saatdk  integer;
  v_adaylar integer[] := '{}';
begin
  select * into v_site from public.sites where slug = p_slug and yayinda;
  if not found then raise exception 'site_yok'; end if;

  select * into v_ayar from public.appointment_settings where site_id = v_site.id;
  if not found or not v_ayar.acik then raise exception 'randevu_kapali'; end if;

  -- personel bazlı randevu (yalnızca bu kategorilerde; liste panelden sites.ayarlar'a yazılır)
  if v_site.kategori in ('kuafor','berber','dis','veteriner','fotografci','terzi')
     and jsonb_typeof(v_site.ayarlar->'personel') = 'array' then
    v_personel := v_site.ayarlar->'personel';
  end if;
  if p_personel is not null and (p_personel < 1 or p_personel > 50) then raise exception 'bilgi_eksik'; end if;

  if char_length(btrim(coalesce(p_ad, ''))) < 2 or p_tarih is null or p_saat is null then
    raise exception 'bilgi_eksik';
  end if;
  if not public.tel_gecerli(p_telefon) or char_length(btrim(p_telefon)) > 20 then
    raise exception 'telefon_gecersiz';
  end if;

  if p_tarih < v_simdi::date or p_tarih > v_simdi::date + v_ayar.ileri_gun then
    raise exception 'tarih_gecersiz';
  end if;
  if p_tarih = any (v_ayar.kapali_tarihler) then raise exception 'gun_kapali'; end if;

  -- ---- hizmetler ve toplam süre ----
  if jsonb_typeof(v_girdi) = 'null' then v_girdi := '[]'::jsonb; end if;
  if jsonb_typeof(v_girdi) <> 'array' then raise exception 'bilgi_eksik'; end if;
  if jsonb_array_length(v_girdi) > 6 then raise exception 'hizmet_cok'; end if;
  v_tur   := case when v_site.kategori = 'emlak' then 'ilan' else 'hizmet' end;
  -- panele hiç girilmemişse (tohum yok) liste veritabanında değildir: varsayılan süre kullanılır
  v_tohum := coalesce(v_site.ayarlar->>'__tohum', '') = 'true';

  for v_el in select e.value from jsonb_array_elements(v_girdi) as e(value) loop
    if jsonb_typeof(v_el) = 'string' then v_el := jsonb_build_object('id', v_el #>> '{}'); end if;
    if jsonb_typeof(v_el) <> 'object' then raise exception 'bilgi_eksik'; end if;
    v_idtxt := btrim(coalesce(v_el->>'id', ''));
    i_id := null;
    if v_idtxt ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      select i.id,
             case when i.tur = 'ilan' then coalesce(nullif(i.ek->>'no', '') || ' · ', '') || i.ad else i.ad end,
             coalesce(i.sure_dk, v_ayar.varsayilan_sure_dk), i.fiyat, nullif(i.ek->>'fiyatTipi', '')
        into i_id, i_ad, i_sure, i_fiyat, i_tip
        from public.items i
       where i.id = v_idtxt::uuid and i.site_id = v_site.id and i.tur = v_tur and i.aktif;
    end if;

    if i_id is not null then
      -- aynı hizmet iki kez gelirse bir kez say
      if v_liste @> jsonb_build_array(jsonb_build_object('id', i_id)) then continue; end if;
    elsif v_tohum then
      -- liste veritabanında ama bu hizmet yok (silinmiş / sahte): kabul etme
      raise exception 'hizmet_gecersiz';
    else
      i_ad := nullif(left(btrim(coalesce(v_el->>'ad', '')), 120), '');
      if i_ad is null then raise exception 'bilgi_eksik'; end if;
      i_sure := v_ayar.varsayilan_sure_dk; i_fiyat := null; i_tip := null;
    end if;

    v_liste  := v_liste || jsonb_build_array(jsonb_build_object(
                  'id', i_id, 'ad', i_ad, 'sure_dk', i_sure, 'fiyat', i_fiyat, 'fiyat_tipi', i_tip));
    v_toplam := v_toplam + i_sure;
    if v_oge is null then v_oge := i_id; end if;
  end loop;

  if jsonb_array_length(v_liste) = 0 then
    v_sure := v_ayar.varsayilan_sure_dk;
  else
    v_sure := v_toplam;
    select left(string_agg(e.value->>'ad', ', '), 200) into v_hizmet from jsonb_array_elements(v_liste) as e(value);
  end if;
  if v_sure > 720 then raise exception 'sure_cok'; end if;

  v_bas := p_tarih + p_saat;
  v_bit := v_bas + v_sure * interval '1 minute';
  if v_bas < v_simdi + v_ayar.min_onceden_dk * interval '1 minute' then raise exception 'cok_yakin'; end if;

  -- çalışma saatleri (tanımlıysa)
  if exists (select 1 from public.opening_hours where site_id = v_site.id) then
    select * into v_saat from public.opening_hours
     where site_id = v_site.id and gun = extract(isodow from p_tarih)::int - 1;
    if not found or v_saat.kapali then raise exception 'gun_kapali'; end if;
    v_acilis  := extract(hour from v_saat.acilis)::int * 60 + extract(minute from v_saat.acilis)::int;
    v_kapanis := extract(hour from v_saat.kapanis)::int * 60 + extract(minute from v_saat.kapanis)::int;
    if v_kapanis <= v_acilis then v_kapanis := 24 * 60; end if;
    v_dk := extract(hour from p_saat)::int * 60 + extract(minute from p_saat)::int;
    if v_dk < v_acilis or v_dk + v_sure > v_kapanis or (v_dk - v_acilis) % v_ayar.slot_dk <> 0 then
      raise exception 'saat_gecersiz';
    end if;
  end if;

  -- kötüye kullanım sınırları (aynı telefon: 3 bekleyen gelecek talep, günde 5 talep)
  if (select count(*) from public.appointments a
       where a.site_id = v_site.id and a.kaynak = 'site' and a.durum = 'bekliyor' and a.tarih >= v_simdi::date
         and public.tel_normal(a.telefon) = v_tel) >= 3
     or (select count(*) from public.appointments a
          where a.site_id = v_site.id and a.kaynak = 'site'
            and a.created_at >= (v_simdi::date)::timestamp at time zone 'Europe/Istanbul'
            and public.tel_normal(a.telefon) = v_tel) >= 5 then
    raise exception 'cok_fazla_talep';
  end if;
  -- site geneli sel koruması (bot): 10 dakikada en fazla 30 talep
  if (select count(*) from public.appointments a
       where a.site_id = v_site.id and a.kaynak = 'site' and a.created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'yogun';
  end if;

  -- aynı gün için gelen talepleri sıraya sok (yarış durumunu önler)
  perform pg_advisory_xact_lock(hashtextextended(v_site.id::text || p_tarih::text, 0));

  -- müşterinin sorgulama / iptal kodu (çakışırsa yenisi)
  loop
    v_kod := public.randevu_kodu();
    exit when not exists (select 1 from public.appointments a where a.kod = v_kod);
  end loop;

  -- aday kaynaklar: personel varsa seçilen hizmetleri yapan ve o saatte çalışan kişiler, yoksa 1..kapasite
  v_saatdk := extract(hour from p_saat)::int * 60 + extract(minute from p_saat)::int;
  if jsonb_array_length(v_personel) > 0 then
    for v_p in
      select e.value from jsonb_array_elements(v_personel) as e(value)
       where jsonb_typeof(e.value) = 'object' and (e.value->>'no') ~ '^[0-9]{1,2}$'
         and btrim(coalesce(e.value->>'ad', '')) <> ''
       order by (e.value->>'no')::int
    loop
      v_no := (v_p->>'no')::int;
      continue when v_no < 1 or v_no > 50 or (p_personel is not null and v_no <> p_personel);
      -- hizmet listesi doluysa seçilen her hizmet bu kişinin listesinde olmalı (ada göre)
      if jsonb_typeof(v_p->'hizmetler') = 'array' and jsonb_array_length(v_p->'hizmetler') > 0 then
        continue when exists (select 1 from jsonb_array_elements(v_liste) as h(value)
                               where not ((v_p->'hizmetler') ? (h.value->>'ad')));
      end if;
      -- kişinin kendi çalışma saatleri (7 satır, Pzt..Paz); "Kapalı" ya da okunamayan gün: çalışmıyor
      if jsonb_typeof(v_p->'saatler') = 'array' and jsonb_array_length(v_p->'saatler') = 7 then
        v_m := regexp_match(coalesce(v_p->'saatler'->>(extract(isodow from p_tarih)::int - 1), ''),
                            '^\s*([0-9]{1,2})[:.]([0-9]{2})\s*[-–]\s*([0-9]{1,2})[:.]([0-9]{2})\s*$');
        continue when v_m is null;
        v_pa := v_m[1]::int * 60 + v_m[2]::int;
        v_pk := v_m[3]::int * 60 + v_m[4]::int;
        if v_pk <= v_pa then v_pk := 24 * 60; end if;
        continue when v_saatdk < v_pa or v_saatdk + v_sure > v_pk;
      end if;
      v_adaylar := v_adaylar || v_no;
    end loop;
    if cardinality(v_adaylar) = 0 then
      if p_personel is not null then raise exception 'personel_uygun_degil'; end if;
      raise exception 'dolu';
    end if;
  else
    -- personel listesi yokken kişi seçilemez
    if p_personel is not null then raise exception 'personel_uygun_degil'; end if;
    v_adaylar := array(select generate_series(1, v_ayar.kapasite));
  end if;

  foreach k in array v_adaylar loop
    if not exists (
      select 1 from public.appointments a
       where a.site_id = v_site.id and a.kaynak_no = k and a.durum <> 'iptal'
         and a.aralik && tsrange(v_bas, v_bit, '[)')
    ) then
      begin
        insert into public.appointments
          (site_id, oge_id, hizmet_ad, hizmetler, tarih, saat, sure_dk, kaynak_no, kisi_sayisi,
           musteri_ad, telefon, musteri_notu, ek, kaynak, kod)
        values
          (v_site.id, v_oge, v_hizmet, v_liste, p_tarih, p_saat, v_sure, k,
           case when p_kisi between 1 and 500 then p_kisi else null end,
           left(btrim(p_ad), 100), left(btrim(p_telefon), 20),
           nullif(left(btrim(coalesce(p_not, '')), 500), ''),
           case when jsonb_typeof(p_ek) = 'object' and pg_column_size(p_ek) < 2000 then p_ek else '{}'::jsonb end,
           'site', v_kod)
        returning id into v_id;
        return jsonb_build_object('id', v_id, 'tarih', p_tarih, 'saat', to_char(p_saat, 'HH24:MI'),
                                  'sure_dk', v_sure, 'hizmet_ad', v_hizmet, 'hizmetler', v_liste, 'kod', v_kod,
                                  'kaynak_no', k);
      exception when exclusion_violation then
        -- bu kaynak tam o anda doldu; sıradakini dene
        null;
      end;
    end if;
  end loop;

  raise exception 'dolu';
end $$;

-- ---------------------------------------------------------------------
--  PANEL: saat kapatma / açma ve telefon randevusu (yalnızca site sahibi)
--  Kapalı saatler appointments tablosunda kaynak = 'blok' satırlarıdır;
--  dolu_araliklar() bunları da (kişisel veri olmadan) döndürür ve
--  randevu_olustur() / randevu_cakisma_yok bunlarla çakışan kaydı reddeder.
--  Hata kodları: yetki_yok, bilgi_eksik, tarih_gecersiz, dolu
-- ---------------------------------------------------------------------

-- iç yardımcı: [bas, bit) dakika aralığını 720 dk'lık parçalar halinde blok olarak yazar
create or replace function public.blok_parca_ekle(
  p_site uuid, p_tarih date, p_kaynak integer, p_bas integer, p_bit integer, p_not text
) returns integer
language plpgsql volatile set search_path = '' as $$
declare
  t integer := p_bas;
  n integer := 0;
  s integer;
begin
  while p_bit - t >= 5 loop
    s := least(720, p_bit - t);
    insert into public.appointments
      (site_id, tarih, saat, sure_dk, kaynak_no, kaynak, durum, goruldu, isletme_notu)
    values
      (p_site, p_tarih, make_time(t / 60, t % 60, 0), s, p_kaynak, 'blok', 'onaylandi', true, p_not);
    t := t + s;
    n := n + 1;
  end loop;
  return n;
end $$;

create or replace function public.saat_kapat(
  p_site uuid, p_tarih date, p_bas time, p_bit time, p_kaynak integer default null,
  p_not text default null, p_ad text default null, p_telefon text default null
) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ayar   public.appointment_settings%rowtype;
  v_bugun  date := (now() at time zone 'Europe/Istanbul')::date;
  v_bas    integer := extract(hour from p_bas)::int * 60 + extract(minute from p_bas)::int;
  v_bit    integer;
  v_not    text := nullif(left(btrim(coalesce(p_not, '')), 500), '');
  v_ad     text := nullif(left(btrim(coalesce(p_ad, '')), 100), '');
  v_tel    text := nullif(btrim(coalesce(p_telefon, '')), '');
  v_tel_r  text := regexp_replace(coalesce(p_telefon, ''), '\D', '', 'g');
  v_eklenen integer := 0;
  v_atlanan integer := 0;
  v_id     uuid;
  r        record;
  t        integer;
  k        integer;
begin
  if not public.site_sahibi_mi(p_site) then raise exception 'yetki_yok'; end if;
  select * into v_ayar from public.appointment_settings where site_id = p_site;
  if not found then
    insert into public.appointment_settings (site_id) values (p_site) on conflict do nothing;
    select * into v_ayar from public.appointment_settings where site_id = p_site;
  end if;
  -- personel bazlı randevu: kaynak numaraları personel.no'dur
  v_ayar.kapasite := greatest(v_ayar.kapasite, public.personel_en_buyuk(p_site));

  if p_tarih is null or p_bas is null or p_bit is null then raise exception 'bilgi_eksik'; end if;
  -- '24:00' gün sonu demektir
  v_bit := case when p_bit = '24:00'::time then 1440
                else extract(hour from p_bit)::int * 60 + extract(minute from p_bit)::int end;
  if v_bit = 0 then v_bit := 1440; end if;
  if v_bit - v_bas < 5 then raise exception 'bilgi_eksik'; end if;
  if p_tarih < v_bugun - 1 or p_tarih > v_bugun + 400 then raise exception 'tarih_gecersiz'; end if;
  if p_kaynak is not null and (p_kaynak < 1 or p_kaynak > v_ayar.kapasite) then raise exception 'bilgi_eksik'; end if;

  perform pg_advisory_xact_lock(hashtextextended(p_site::text || p_tarih::text, 0));

  if v_ad is not null then
    -- TELEFON RANDEVUSU: tek kaynak (seçilen ya da ilk boş), onaylı kayıt
    if char_length(v_ad) < 2 or (v_tel is not null and (char_length(v_tel_r) < 10 or char_length(v_tel_r) > 13)) then
      raise exception 'bilgi_eksik';
    end if;
    if v_bit - v_bas > 720 then raise exception 'bilgi_eksik'; end if;
    for k in 1 .. v_ayar.kapasite loop
      continue when p_kaynak is not null and k <> p_kaynak;
      if not exists (
        select 1 from public.appointments a
         where a.site_id = p_site and a.kaynak_no = k and a.durum <> 'iptal'
           and a.aralik && tsrange(p_tarih + make_time(v_bas / 60, v_bas % 60, 0),
                                   p_tarih + make_time(v_bas / 60, v_bas % 60, 0) + (v_bit - v_bas) * interval '1 minute', '[)')
      ) then
        insert into public.appointments
          (site_id, tarih, saat, sure_dk, kaynak_no, kaynak, durum, goruldu, musteri_ad, telefon, isletme_notu, hizmet_ad)
        values
          (p_site, p_tarih, make_time(v_bas / 60, v_bas % 60, 0), v_bit - v_bas, k, 'elle', 'onaylandi', true,
           v_ad, left(v_tel, 20), v_not, null)
        returning id into v_id;
        return jsonb_build_object('eklenen', 1, 'atlanan', 0, 'id', v_id, 'kaynak_no', k);
      end if;
    end loop;
    raise exception 'dolu';
  end if;

  -- KAPALI BLOK: seçilen kaynak ya da hepsi. Mevcut randevulara dokunulmaz,
  -- aralığın boş kalan kısımları kapatılır.
  for k in 1 .. v_ayar.kapasite loop
    continue when p_kaynak is not null and k <> p_kaynak;
    t := v_bas;
    -- önceki günden taşan kayıtlar (gece yarısını geçen) gün başını kaplar
    select greatest(t, coalesce(max(extract(epoch from (upper(a.aralik) - (p_tarih)::timestamp))::int / 60), 0)) into t
      from public.appointments a
     where a.site_id = p_site and a.kaynak_no = k and a.durum <> 'iptal' and a.tarih < p_tarih
       and a.aralik && tsrange(p_tarih + v_bas * interval '1 minute', p_tarih + v_bit * interval '1 minute', '[)');
    for r in
      select (extract(hour from a.saat)::int * 60 + extract(minute from a.saat)::int) as b,
             (extract(hour from a.saat)::int * 60 + extract(minute from a.saat)::int + a.sure_dk) as s,
             a.kaynak
        from public.appointments a
       where a.site_id = p_site and a.kaynak_no = k and a.durum <> 'iptal' and a.tarih = p_tarih
         and a.aralik && tsrange(p_tarih + v_bas * interval '1 minute', p_tarih + v_bit * interval '1 minute', '[)')
       order by a.saat
    loop
      if r.b > t then v_eklenen := v_eklenen + public.blok_parca_ekle(p_site, p_tarih, k, t, least(r.b, v_bit), v_not); end if;
      if r.kaynak <> 'blok' then v_atlanan := v_atlanan + 1; end if;
      t := greatest(t, r.s);
    end loop;
    if t < v_bit then v_eklenen := v_eklenen + public.blok_parca_ekle(p_site, p_tarih, k, t, v_bit, v_not); end if;
  end loop;

  return jsonb_build_object('eklenen', v_eklenen, 'atlanan', v_atlanan);
end $$;

create or replace function public.saat_ac(
  p_site uuid, p_tarih date, p_bas time, p_bit time, p_kaynak integer default null
) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_bas  integer := extract(hour from p_bas)::int * 60 + extract(minute from p_bas)::int;
  v_bit  integer;
  v_n    integer := 0;
  r      record;
begin
  if not public.site_sahibi_mi(p_site) then raise exception 'yetki_yok'; end if;
  if p_tarih is null or p_bas is null or p_bit is null then raise exception 'bilgi_eksik'; end if;
  v_bit := case when p_bit = '24:00'::time then 1440
                else extract(hour from p_bit)::int * 60 + extract(minute from p_bit)::int end;
  if v_bit = 0 then v_bit := 1440; end if;
  if v_bit <= v_bas then raise exception 'bilgi_eksik'; end if;

  perform pg_advisory_xact_lock(hashtextextended(p_site::text || p_tarih::text, 0));

  for r in
    delete from public.appointments a
     where a.site_id = p_site and a.tarih = p_tarih and a.kaynak = 'blok' and a.durum <> 'iptal'
       and (p_kaynak is null or a.kaynak_no = p_kaynak)
       and a.aralik && tsrange(p_tarih + v_bas * interval '1 minute', p_tarih + v_bit * interval '1 minute', '[)')
    returning a.kaynak_no,
              (extract(hour from a.saat)::int * 60 + extract(minute from a.saat)::int) as b,
              (extract(hour from a.saat)::int * 60 + extract(minute from a.saat)::int + a.sure_dk) as s,
              a.isletme_notu
  loop
    v_n := v_n + 1;
    -- aralığın dışında kalan parçalar kapalı kalır
    if r.b < v_bas then perform public.blok_parca_ekle(p_site, p_tarih, r.kaynak_no, r.b, v_bas, r.isletme_notu); end if;
    if r.s > v_bit then perform public.blok_parca_ekle(p_site, p_tarih, r.kaynak_no, v_bit, r.s, r.isletme_notu); end if;
  end loop;
  return jsonb_build_object('acilan', v_n);
end $$;

-- ---------------------------------------------------------------------
--  RPC: sipariş talebi oluştur (pastane / fırın / çiçekçi)
-- ---------------------------------------------------------------------

create or replace function public.siparis_olustur(
  p_slug text, p_tur text, p_detay jsonb, p_ad text, p_telefon text, p_teslim date
) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_site  public.sites%rowtype;
  v_tel   text := public.tel_normal(p_telefon);
  v_bugun date := (now() at time zone 'Europe/Istanbul')::date;
  v_id    uuid;
  v_kap   integer;
  v_hazir integer := 0;
  v_urun  text := btrim(coalesce(p_detay->>'_urun_id', ''));
begin
  select * into v_site from public.sites where slug = p_slug and yayinda;
  if not found then raise exception 'site_yok'; end if;
  -- emlak: yalnızca "Bu ilanla ilgileniyorum" talebi (tur = 'ilan')
  if v_site.kategori not in ('pastane','firin','cicekci','emlak')
     or (v_site.kategori = 'emlak' and p_tur is distinct from 'ilan') then
    raise exception 'siparis_kapali';
  end if;
  if char_length(btrim(coalesce(p_ad, ''))) < 2 then raise exception 'bilgi_eksik'; end if;
  if not public.tel_gecerli(p_telefon) or char_length(btrim(p_telefon)) > 20 then
    raise exception 'telefon_gecersiz';
  end if;
  if jsonb_typeof(p_detay) <> 'object' or pg_column_size(p_detay) > 4000 then raise exception 'bilgi_eksik'; end if;
  if p_teslim is not null and (p_teslim < v_bugun or p_teslim > v_bugun + 180) then
    raise exception 'tarih_gecersiz';
  end if;
  -- kötüye kullanım sınırları: aynı telefondan 5 yeni sipariş / günde 5 sipariş; sitede 10 dakikada 30
  if (select count(*) from public.orders o
       where o.site_id = v_site.id and o.durum = 'yeni' and public.tel_normal(o.telefon) = v_tel) >= 5
     or (select count(*) from public.orders o
          where o.site_id = v_site.id and o.created_at >= v_bugun::timestamp at time zone 'Europe/Istanbul'
            and public.tel_normal(o.telefon) = v_tel) >= 5 then
    raise exception 'cok_fazla_talep';
  end if;
  if (select count(*) from public.orders o
       where o.site_id = v_site.id and o.created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'yogun';
  end if;

  -- pastane / fırın: ürünün hazırlık süresi ve teslim gününün günlük kapasitesi (sürüm 4)
  if v_site.kategori in ('pastane','firin') and p_teslim is not null then
    if v_urun ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      select case when (i.ek->>'hazirlik') ~ '^[0-9]{1,3}$' then (i.ek->>'hazirlik')::int else 0 end
        into v_hazir
        from public.items i
       where i.id = v_urun::uuid and i.site_id = v_site.id and i.tur = 'urun' and i.aktif;
      if p_teslim < v_bugun + coalesce(v_hazir, 0) then raise exception 'hazirlik_yetmez'; end if;
    end if;
    v_kap := case when (v_site.ayarlar->>'siparisKapasite') ~ '^[0-9]{1,4}$'
                  then (v_site.ayarlar->>'siparisKapasite')::int else 0 end;
    if v_kap > 0 then
      -- aynı teslim günü için gelen siparişleri sıraya sok (yarış durumunu önler)
      perform pg_advisory_xact_lock(hashtextextended('siparis' || v_site.id::text || p_teslim::text, 0));
      if (select count(*) from public.orders o
           where o.site_id = v_site.id and o.teslim_tarihi = p_teslim and o.durum <> 'iptal') >= v_kap then
        raise exception 'teslim_dolu';
      end if;
    end if;
  end if;

  insert into public.orders (site_id, tur, detay, musteri_ad, telefon, teslim_tarihi)
  values (v_site.id,
          case when v_site.kategori = 'emlak' then 'ilan'
               when p_tur in ('pasta','firin','cicek') then p_tur else 'genel' end,
          p_detay, left(btrim(p_ad), 100), left(btrim(p_telefon), 20),
          case when v_site.kategori = 'emlak' then null else p_teslim end)
  returning id into v_id;
  return jsonb_build_object('id', v_id);
end $$;

-- ---------------------------------------------------------------------
--  RPC: pastane / fırın — günlük sipariş kapasitesi dolmuş teslim günleri
--  (kişisel veri YOK: yalnızca tarih). Kapasite yazılmamışsa boş döner.
-- ---------------------------------------------------------------------

create or replace function public.dolu_teslim_gunleri(p_slug text, p_bas date, p_bit date)
returns table (tarih date)
language sql stable security definer set search_path = '' as $$
  select o.teslim_tarihi
  from public.sites s
  join public.orders o on o.site_id = s.id
  where s.slug = p_slug and s.yayinda and s.kategori in ('pastane','firin')
    and (s.ayarlar->>'siparisKapasite') ~ '^[0-9]{1,4}$' and (s.ayarlar->>'siparisKapasite')::int > 0
    and o.durum <> 'iptal'
    and o.teslim_tarihi between p_bas and least(p_bit, p_bas + 62)
  group by o.teslim_tarihi, s.ayarlar
  having count(*) >= (s.ayarlar->>'siparisKapasite')::int
  order by 1;
$$;

-- ---------------------------------------------------------------------
--  RPC: müşteri kendi randevusunu sorgular / iptal eder (ziyaretçi)
--  Randevu kodu + telefonun son 4 hanesi birlikte doğru olmalı. Ad, telefon
--  gibi kişisel veri DÖNDÜRÜLMEZ; yalnızca tarih, saat, hizmet ve durum.
--  Hata kodları: kod_gecersiz, iptal_gecmis
-- ---------------------------------------------------------------------

create or replace function public.randevu_sorgula(p_slug text, p_kod text, p_tel4 text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_kod text := upper(regexp_replace(coalesce(p_kod, ''), '[^A-Za-z0-9]', '', 'g'));
  v_t4  text := regexp_replace(coalesce(p_tel4, ''), '\D', '', 'g');
  r     record;
begin
  if char_length(v_kod) <> 8 or char_length(v_t4) <> 4 then raise exception 'kod_gecersiz'; end if;
  select a.tarih, a.saat, a.sure_dk, a.hizmet_ad, a.durum, a.musteri_iptal_at into r
    from public.appointments a join public.sites s on s.id = a.site_id
   where s.slug = p_slug and s.yayinda and a.kod = v_kod and a.kaynak = 'site'
     and right(public.tel_normal(a.telefon), 4) = v_t4;
  if not found then raise exception 'kod_gecersiz'; end if;
  return jsonb_build_object('tarih', r.tarih, 'saat', to_char(r.saat, 'HH24:MI'), 'sure_dk', r.sure_dk,
                            'hizmet_ad', r.hizmet_ad, 'durum', r.durum,
                            'musteri_iptal', r.musteri_iptal_at is not null,
                            'gecmis', (r.tarih + r.saat) < (now() at time zone 'Europe/Istanbul'));
end $$;

create or replace function public.randevu_iptal_et(p_slug text, p_kod text, p_tel4 text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_kod text := upper(regexp_replace(coalesce(p_kod, ''), '[^A-Za-z0-9]', '', 'g'));
  v_t4  text := regexp_replace(coalesce(p_tel4, ''), '\D', '', 'g');
  r     record;
begin
  if char_length(v_kod) <> 8 or char_length(v_t4) <> 4 then raise exception 'kod_gecersiz'; end if;
  select a.id, a.tarih, a.saat, a.durum into r
    from public.appointments a join public.sites s on s.id = a.site_id
   where s.slug = p_slug and s.yayinda and a.kod = v_kod and a.kaynak = 'site'
     and right(public.tel_normal(a.telefon), 4) = v_t4
   for update of a;
  if not found then raise exception 'kod_gecersiz'; end if;
  if r.durum = 'iptal' or (r.tarih + r.saat) < (now() at time zone 'Europe/Istanbul') then
    raise exception 'iptal_gecmis';
  end if;
  -- saat hemen boşalır; işletme panelde "Müşteri iptal etti" rozetini görür
  update public.appointments
     set durum = 'iptal', musteri_iptal_at = now(), goruldu = false
   where id = r.id;
  return jsonb_build_object('tarih', r.tarih, 'saat', to_char(r.saat, 'HH24:MI'), 'durum', 'iptal');
end $$;

-- ---------------------------------------------------------------------
--  RPC: panel — oturumdaki kullanıcının bu slug'a sahip sitesi
-- ---------------------------------------------------------------------

create or replace function public.sahip_sitesi(p_slug text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', s.id, 'slug', s.slug, 'kategori', s.kategori,
                            'yayinda', s.yayinda, 'ayarlar', s.ayarlar)
  from public.sites s
  where s.slug = p_slug and s.owner_user_id = (select auth.uid());
$$;

-- fonksiyon yetkileri (Supabase yeni fonksiyonlara anon/authenticated'a varsayılan yetki
-- verebildiği için gerekenler açıkça kapatılır)
revoke all on function public.site_verisi(text)                 from public;
revoke all on function public.dolu_araliklar(text, date, date)  from public;
revoke all on function public.randevu_olustur(text, jsonb, date, time, integer, text, text, text, jsonb, integer) from public;
revoke all on function public.siparis_olustur(text, text, jsonb, text, text, date) from public;
revoke all on function public.sahip_sitesi(text)                from public;
revoke all on function public.site_sahibi_mi(uuid)              from public;
revoke all on function public.site_yayinda_mi(uuid)             from public;
revoke all on function public.saat_kapat(uuid, date, time, time, integer, text, text, text) from public, anon;
revoke all on function public.saat_ac(uuid, date, time, time, integer) from public, anon;
revoke all on function public.blok_parca_ekle(uuid, date, integer, integer, integer, text) from public, anon, authenticated;
revoke all on function public.randevu_sorgula(text, text, text)  from public;
revoke all on function public.randevu_iptal_et(text, text, text) from public;
revoke all on function public.randevu_kodu()                     from public, anon, authenticated;
revoke all on function public.tel_normal(text)                   from public;
revoke all on function public.tel_gecerli(text)                  from public;
revoke all on function public.sema_surumu()                      from public;
revoke all on function public.dolu_teslim_gunleri(text, date, date) from public;
revoke all on function public.personel_en_buyuk(uuid)            from public, anon, authenticated;

grant execute on function public.site_verisi(text)                to anon, authenticated;
grant execute on function public.dolu_araliklar(text, date, date) to anon, authenticated;
grant execute on function public.randevu_olustur(text, jsonb, date, time, integer, text, text, text, jsonb, integer) to anon, authenticated;
grant execute on function public.siparis_olustur(text, text, jsonb, text, text, date) to anon, authenticated;
grant execute on function public.sahip_sitesi(text)               to authenticated;
grant execute on function public.site_sahibi_mi(uuid)             to anon, authenticated;
grant execute on function public.site_yayinda_mi(uuid)            to anon, authenticated;
grant execute on function public.saat_kapat(uuid, date, time, time, integer, text, text, text) to authenticated;
grant execute on function public.saat_ac(uuid, date, time, time, integer) to authenticated;
grant execute on function public.randevu_sorgula(text, text, text)  to anon, authenticated;
grant execute on function public.randevu_iptal_et(text, text, text) to anon, authenticated;
grant execute on function public.tel_normal(text)                   to anon, authenticated;
grant execute on function public.tel_gecerli(text)                  to anon, authenticated;
grant execute on function public.sema_surumu()                      to anon, authenticated;
grant execute on function public.dolu_teslim_gunleri(text, date, date) to anon, authenticated;

-- ---------------------------------------------------------------------
--  STORAGE: panelden fotoğraf yükleme (kova: site-gorselleri)
--  * Herkes okuyabilir (sitede görünür; kova "public").
--  * Giriş yapmış sahip yalnızca kendi sitesinin klasörüne yazar / siler:
--    <sites.id>/<dosya>.webp
--  * Dosya en fazla 1 MB, sadece JPEG / PNG / WebP (panel yüklemeden önce
--    ~400 KB'a küçültür).
--  Storage bu projede yoksa ya da yetki vermezse bu bölüm UYARI verip geçer;
--  dosyanın geri kalanı yine uygulanır.
-- ---------------------------------------------------------------------

create or replace function public.gorsel_yolu_sahibi_mi(p_yol text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.sites s
     where s.id::text = split_part(coalesce(p_yol, ''), '/', 1)
       and s.owner_user_id = (select auth.uid())
  ) and coalesce(p_yol, '') ~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]{1,120}$';
$$;
revoke all on function public.gorsel_yolu_sahibi_mi(text) from public;
grant execute on function public.gorsel_yolu_sahibi_mi(text) to authenticated;

do $$
begin
  if to_regclass('storage.buckets') is null or to_regclass('storage.objects') is null then
    raise notice 'Storage şeması yok; fotoğraf yükleme bölümü atlandı.';
    return;
  end if;
  begin
    insert into storage.buckets (id, name, public) values ('site-gorselleri', 'site-gorselleri', true)
    on conflict (id) do update set public = true;
    begin
      execute $q$update storage.buckets set file_size_limit = 1048576,
                 allowed_mime_types = array['image/jpeg','image/png','image/webp']
               where id = 'site-gorselleri'$q$;
    exception when undefined_column then null;  -- eski Storage sürümü: sınırlar uygulamada
    end;

    execute 'drop policy if exists site_gorselleri_okuma on storage.objects';
    -- herkese açık okuma için politika gerekmez (public kova adresi); listeleme yalnızca sahibe
    execute $q$create policy site_gorselleri_okuma on storage.objects for select to authenticated
               using (bucket_id = 'site-gorselleri' and public.gorsel_yolu_sahibi_mi(name))$q$;
    execute 'drop policy if exists site_gorselleri_ekle on storage.objects';
    execute $q$create policy site_gorselleri_ekle on storage.objects for insert to authenticated
               with check (bucket_id = 'site-gorselleri' and public.gorsel_yolu_sahibi_mi(name))$q$;
    execute 'drop policy if exists site_gorselleri_guncelle on storage.objects';
    execute $q$create policy site_gorselleri_guncelle on storage.objects for update to authenticated
               using (bucket_id = 'site-gorselleri' and public.gorsel_yolu_sahibi_mi(name))
               with check (bucket_id = 'site-gorselleri' and public.gorsel_yolu_sahibi_mi(name))$q$;
    execute 'drop policy if exists site_gorselleri_sil on storage.objects';
    execute $q$create policy site_gorselleri_sil on storage.objects for delete to authenticated
               using (bucket_id = 'site-gorselleri' and public.gorsel_yolu_sahibi_mi(name))$q$;
  exception when others then
    raise warning 'Storage ayarlanamadı (%). README > "Fotoğraf yükleme" bölümündeki elle kurulum adımlarını uygulayın.', sqlerrm;
  end;
end $$;

-- =====================================================================
--  YÖNETİCİ İŞLEMLERİ (örnek — kendi bilgilerinizle değiştirip ayrıca çalıştırın)
-- =====================================================================
--
-- 1) Authentication > Users > "Add user" ile müşteriye e-posta + şifre oluşturun
--    ("Auto Confirm User" işaretli olsun).
--
-- 2) Siteyi ekleyip o kullanıcıya bağlayın (slug, site.config.ts'deki slug ile AYNI olmalı):
--
--   insert into public.sites (slug, kategori, owner_user_id)
--   values ('selin-kuafor', 'kuafor',
--           (select id from auth.users where email = 'selin@ornek.com'));
--
-- 3) Sahibini sonradan değiştirmek:
--   update public.sites set owner_user_id = (select id from auth.users where email = 'yeni@ornek.com')
--   where slug = 'selin-kuafor';
--
-- 4) Siteyi geçici olarak yayından almak (içerik ve randevu formu kapanır):
--   update public.sites set yayinda = false where slug = 'selin-kuafor';

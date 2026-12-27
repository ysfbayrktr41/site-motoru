/* Vitrin: solda müşteri sitesi, sağda işletme paneli. İkisi aynı localStorage'ı kullanır;
   müşteri randevu alınca "storage" olayı hem paneli hem bu sayfayı haberdar eder. */
const DUKKANLAR = {
  salon: {
    ad: "a hair salon", slug: "selin-ada-kuafor", musteri: "salon/randevu/", liste: "randevular", ilk: "bekliyor",
    adim1: "On the customer’s phone, pick a service, a day and a time. Enter any name and 0532 000 00 00, then press <b lang='tr'>Randevu talebini gönder</b> (send request).",
    adim2: "Find the booking in the panel and press <b lang='tr'>Onayla</b> (confirm).",
    geldi: "The booking reached the panel. Now confirm it.", bitti: "Confirmed. That is the whole journey, from customer to owner.",
  },
  cafe: {
    ad: "a café", slug: "mavi-cini-kafe", musteri: "cafe/randevu/", liste: "randevular", ilk: "bekliyor",
    adim1: "On the customer’s phone, choose how many people, a day and a time. Enter any name and 0532 000 00 00, then send the request.",
    adim2: "Find the table booking in the panel and press <b lang='tr'>Onayla</b> (confirm).",
    geldi: "The reservation reached the panel. Now confirm it.", bitti: "Confirmed. The table is taken for that time.",
  },
  bakery: {
    ad: "a bakery", slug: "pembe-firin-pastane", musteri: "bakery/", bolum: "ozel", liste: "siparisler", ilk: "yeni",
    adim1: "On the customer’s phone, fill in the cake form and pick a delivery day. Enter any name and 0532 000 00 00, then press <b lang='tr'>Siparişi gönder</b> (send order).",
    adim2: "Find the order in the panel and change its status to <b lang='tr'>Hazırlanıyor</b> (in preparation).",
    geldi: "The order reached the panel. Now change its status.", bitti: "Done. The bakery is working on the order.",
  },
};

const bul = (s) => document.querySelector(s);
const genis = matchMedia("(min-width: 800px)");
const cerceve = { musteri: bul("[data-cerceve=musteri]"), panel: bul("[data-cerceve=panel]") };
const durumYazisi = bul("[data-durum]");
let secili = "salon";
let bilinen = new Set();

const anahtar = () => `site-motoru-demo:${DUKKANLAR[secili].slug}`;

function kayitlar() {
  try {
    return JSON.parse(localStorage.getItem(anahtar()))?.[DUKKANLAR[secili].liste] || [];
  } catch {
    return [];
  }
}

function ilerleme() {
  const d = DUKKANLAR[secili];
  const yeni = bilinen.size ? kayitlar().filter((k) => !bilinen.has(k.id)) : [];
  const bitti = yeni.some((k) => k.durum !== d.ilk && k.durum !== "iptal");
  bul("[data-adim='1']").classList.toggle("tamam", yeni.length > 0);
  bul("[data-adim='2']").classList.toggle("tamam", bitti);
  const yazi = bitti ? d.bitti : yeni.length ? d.geldi : "";
  if (durumYazisi.textContent !== yazi) durumYazisi.textContent = yazi;
}

/** Çerçevedeki site ilk açılışta örnek kayıtları yazar; onları "yeni" saymamak için kimliklerini not ederiz. */
function ornekleriTani() {
  if (!bilinen.size) bilinen = new Set(kayitlar().map((k) => k.id));
}

function cerceveleriYukle() {
  if (!genis.matches) return;
  const d = DUKKANLAR[secili];
  bilinen = new Set();
  // Önce panel: örnek kayıtları o oluşturur, müşteri sayfası hazır veriyi bulur
  cerceve.panel.src = `${secili}/panel/`;
  cerceve.musteri.src = d.musteri;
}

cerceve.musteri.addEventListener("load", () => {
  const belge = cerceve.musteri.contentDocument;
  if (!belge?.body) return;
  belge.documentElement.style.scrollbarWidth = "none"; // telefonda kaydırma çubuğu görünmez
  const bolum = DUKKANLAR[secili].bolum && belge.getElementById(DUKKANLAR[secili].bolum);
  if (bolum) cerceve.musteri.contentWindow.scrollTo({ top: bolum.offsetTop, behavior: "instant" });
});

addEventListener("storage", (e) => {
  if (e.key !== anahtar()) return;
  if (!bilinen.size) ornekleriTani();
  ilerleme();
});

function sec(ad) {
  secili = ad;
  const d = DUKKANLAR[ad];
  document.body.dataset.dukkan = ad;
  try {
    localStorage.setItem(`site-motoru-demo-oturum:${d.slug}`, "1"); // panel demo girişi yapılmış açılsın
  } catch { /* depolama kapalıysa panel kendi giriş düğmesini gösterir */ }
  document.querySelectorAll("[data-sec]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sec === ad)));
  bul("[data-yazi=ad]").textContent = d.ad;
  bul("[data-yazi=adim1]").innerHTML = d.adim1;
  bul("[data-yazi=adim2]").innerHTML = d.adim2;
  document.querySelectorAll("[data-link=musteri]").forEach((a) => (a.href = d.musteri + (d.bolum ? `#${d.bolum}` : "")));
  bul("[data-link=panel]").href = `${ad}/panel/`;
  bul(".gorsel img").src = `img/${ad}.webp`;
  cerceveleriYukle();
  ornekleriTani();
  ilerleme();
}

document.querySelectorAll("[data-sec]").forEach((b) => b.addEventListener("click", () => sec(b.dataset.sec)));
bul("[data-sifirla]").addEventListener("click", () => {
  localStorage.removeItem(anahtar());
  sec(secili);
});
genis.addEventListener("change", () => genis.matches && !cerceve.panel.getAttribute("src") && cerceveleriYukle());

sec(secili);

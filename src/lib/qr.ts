/* =====================================================================
   Bağımlılıksız QR kodu üretici (bayt kipi, hata düzeltme seviyesi M,
   sürüm 1-40 otomatik). ISO/IEC 18004 algoritması; Project Nayuki'nin
   MIT lisanslı "QR Code generator" kütüphanesindeki yapı izlenerek bu
   proje için sıfırdan yazıldı. Panelde QR menü kartı için kullanılır.
   ===================================================================== */

// Seviye M: blok başına hata düzeltme kod sözcüğü ve blok sayısı (indeks = sürüm)
const ECC_BLOK = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
const BLOK_SAYI = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];

const bit = (x: number, i: number) => ((x >>> i) & 1) !== 0;

function hamModul(s: number): number {
  let r = (16 * s + 128) * s + 64;
  if (s >= 2) {
    const n = Math.floor(s / 7) + 2;
    r -= (25 * n - 10) * n - 55;
    if (s >= 7) r -= 36;
  }
  return r;
}
const veriKodSozcugu = (s: number) => Math.floor(hamModul(s) / 8) - ECC_BLOK[s] * BLOK_SAYI[s];

function gfCarp(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

function rsBolen(derece: number): number[] {
  const r = new Array<number>(derece).fill(0);
  r[derece - 1] = 1;
  let kok = 1;
  for (let i = 0; i < derece; i++) {
    for (let j = 0; j < r.length; j++) {
      r[j] = gfCarp(r[j], kok);
      if (j + 1 < r.length) r[j] ^= r[j + 1];
    }
    kok = gfCarp(kok, 0x02);
  }
  return r;
}

function rsKalan(veri: number[], bolen: number[]): number[] {
  const r = new Array<number>(bolen.length).fill(0);
  for (const b of veri) {
    const f = b ^ (r.shift() as number);
    r.push(0);
    bolen.forEach((c, i) => (r[i] ^= gfCarp(c, f)));
  }
  return r;
}

function utf8(metin: string): number[] {
  return Array.from(new TextEncoder().encode(metin));
}

function hizalamaKonumlari(s: number): number[] {
  if (s === 1) return [];
  const n = Math.floor(s / 7) + 2;
  const adim = s === 32 ? 26 : Math.ceil((s * 4 + 4) / (n * 2 - 2)) * 2;
  const out = [6];
  for (let p = s * 4 + 10; out.length < n; p -= adim) out.splice(1, 0, p);
  return out;
}

/** Metni QR matrisine çevirir: true = koyu kare. */
export function qrMatris(metin: string): boolean[][] {
  const bayt = utf8(metin);
  // sürüm seç
  let s = 1;
  for (; s <= 40; s++) {
    const sayacBit = s <= 9 ? 8 : 16;
    if (4 + sayacBit + bayt.length * 8 <= veriKodSozcugu(s) * 8) break;
  }
  if (s > 40) throw new Error("QR için metin çok uzun");
  const kapasite = veriKodSozcugu(s) * 8;

  // bit dizisi
  const bitler: number[] = [];
  const ekle = (deger: number, uzunluk: number) => {
    for (let i = uzunluk - 1; i >= 0; i--) bitler.push((deger >>> i) & 1);
  };
  ekle(0b0100, 4);
  ekle(bayt.length, s <= 9 ? 8 : 16);
  bayt.forEach((b) => ekle(b, 8));
  ekle(0, Math.min(4, kapasite - bitler.length));
  ekle(0, (8 - (bitler.length % 8)) % 8);
  for (let p = 0xec; bitler.length < kapasite; p ^= 0xec ^ 0x11) ekle(p, 8);
  const veri: number[] = [];
  for (let i = 0; i < bitler.length; i += 8) veri.push(bitler.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));

  // hata düzeltme + harmanlama
  const blokSayi = BLOK_SAYI[s];
  const eccUzun = ECC_BLOK[s];
  const hamSozcuk = Math.floor(hamModul(s) / 8);
  const kisaBlok = blokSayi - (hamSozcuk % blokSayi);
  const kisaUzun = Math.floor(hamSozcuk / blokSayi);
  const bolen = rsBolen(eccUzun);
  const bloklar: number[][] = [];
  for (let i = 0, k = 0; i < blokSayi; i++) {
    const d = veri.slice(k, k + kisaUzun - eccUzun + (i < kisaBlok ? 0 : 1));
    k += d.length;
    const e = rsKalan(d, bolen);
    if (i < kisaBlok) d.push(0);
    bloklar.push(d.concat(e));
  }
  const sozcukler: number[] = [];
  for (let i = 0; i < bloklar[0].length; i++)
    bloklar.forEach((b, j) => {
      if (i !== kisaUzun - eccUzun || j >= kisaBlok) sozcukler.push(b[i]);
    });

  // matris
  const n = s * 4 + 17;
  const m: boolean[][] = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const islev: boolean[][] = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const koy = (x: number, y: number, koyu: boolean) => {
    m[y][x] = koyu;
    islev[y][x] = true;
  };
  for (let i = 0; i < n; i++) {
    koy(6, i, i % 2 === 0);
    koy(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]])
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= n || y >= n) continue;
        const u = Math.max(Math.abs(dx), Math.abs(dy));
        koy(x, y, u !== 2 && u !== 4);
      }
  const hk = hizalamaKonumlari(s);
  hk.forEach((ax, i) =>
    hk.forEach((ay, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === hk.length - 1) || (i === hk.length - 1 && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) koy(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }),
  );
  const bicimBitleri = (maske: number) => {
    const d = (0 << 3) | maske; // M = 00
    let r = d;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((d << 10) | r) ^ 0x5412;
    for (let i = 0; i <= 5; i++) koy(8, i, bit(b, i));
    koy(8, 7, bit(b, 6));
    koy(8, 8, bit(b, 7));
    koy(7, 8, bit(b, 8));
    for (let i = 9; i < 15; i++) koy(14 - i, 8, bit(b, i));
    for (let i = 0; i < 8; i++) koy(n - 1 - i, 8, bit(b, i));
    for (let i = 8; i < 15; i++) koy(8, n - 15 + i, bit(b, i));
    koy(8, n - 8, true);
  };
  bicimBitleri(0);
  if (s >= 7) {
    let r = s;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = (s << 12) | r;
    for (let i = 0; i < 18; i++) {
      const a = n - 11 + (i % 3), c = Math.floor(i / 3);
      koy(a, c, bit(b, i));
      koy(c, a, bit(b, i));
    }
  }
  // veri kareleri (zikzak)
  let i = 0;
  for (let sag = n - 1; sag >= 1; sag -= 2) {
    if (sag === 6) sag = 5;
    for (let d = 0; d < n; d++)
      for (let j = 0; j < 2; j++) {
        const x = sag - j;
        const y = ((sag + 1) & 2) === 0 ? n - 1 - d : d;
        if (!islev[y][x] && i < sozcukler.length * 8) {
          m[y][x] = bit(sozcukler[i >>> 3], 7 - (i & 7));
          i++;
        }
      }
  }
  // maske seç (en düşük ceza)
  const maskeUygula = (k: number) => {
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        if (islev[y][x]) continue;
        let t: boolean;
        switch (k) {
          case 0: t = (x + y) % 2 === 0; break;
          case 1: t = y % 2 === 0; break;
          case 2: t = x % 3 === 0; break;
          case 3: t = (x + y) % 3 === 0; break;
          case 4: t = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break;
          case 5: t = ((x * y) % 2) + ((x * y) % 3) === 0; break;
          case 6: t = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0; break;
          default: t = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
        }
        if (t) m[y][x] = !m[y][x];
      }
  };
  let enIyi = 0, enAz = Infinity;
  for (let k = 0; k < 8; k++) {
    maskeUygula(k);
    bicimBitleri(k);
    const c = ceza(m);
    if (c < enAz) {
      enAz = c;
      enIyi = k;
    }
    maskeUygula(k); // geri al (XOR)
  }
  maskeUygula(enIyi);
  bicimBitleri(enIyi);
  return m;
}

/** Maske seçimi için standart ceza puanı (kural 1-4, sadeleştirilmiş kural 3) */
function ceza(m: boolean[][]): number {
  const n = m.length;
  let p = 0, koyu = 0;
  const satir = (al: (i: number, j: number) => boolean) => {
    for (let i = 0; i < n; i++) {
      let run = 1;
      for (let j = 1; j <= n; j++) {
        if (j < n && al(i, j) === al(i, j - 1)) run++;
        else {
          if (run >= 5) p += run - 2;
          run = 1;
        }
      }
      // 1:1:3:1:1 deseni (iki yanında 4 açık)
      for (let j = 0; j + 10 < n; j++) {
        const d = [true, false, true, true, true, false, true];
        const o = (k: number) => al(i, j + k);
        const desen = d.every((v, k) => o(k) === v);
        if (desen && [7, 8, 9, 10].every((k) => !o(k))) p += 40;
        const desen2 = d.every((v, k) => o(k + 4) === v);
        if (desen2 && [0, 1, 2, 3].every((k) => !o(k))) p += 40;
      }
    }
  };
  satir((i, j) => m[i][j]);
  satir((i, j) => m[j][i]);
  for (let y = 0; y < n - 1; y++)
    for (let x = 0; x < n - 1; x++) {
      const c = m[y][x];
      if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3;
    }
  for (const r of m) for (const c of r) if (c) koyu++;
  p += Math.floor(Math.abs(koyu * 20 - n * n * 10) / (n * n)) * 10;
  return p;
}

/** QR kodunu SVG olarak döndürür (kenar: sessiz bölge, kare sayısı) */
export function qrSvg(metin: string, { kenar = 4, renk = "#000", zemin = "#fff" } = {}): string {
  const m = qrMatris(metin);
  const n = m.length + kenar * 2;
  let yol = "";
  m.forEach((r, y) => r.forEach((c, x) => c && (yol += `M${x + kenar},${y + kenar}h1v1h-1z`)));
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR kodu">` +
    `<rect width="${n}" height="${n}" fill="${zemin}"/><path d="${yol}" fill="${renk}"/></svg>`
  );
}

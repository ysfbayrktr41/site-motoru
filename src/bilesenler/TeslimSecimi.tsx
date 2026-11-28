"use client";

import { useEffect, useMemo, useState } from "react";
import { isoTarih, tarihOku } from "../lib/bicim";
import { veri } from "../lib/veri";
import { useSite } from "./SiteBaglam";

/* Pastane / fırın teslim günü: hazırlık süresinden önceki ve kapasitesi dolan günler seçilemez.
   Dolu günler sunucudan yalnızca tarih olarak gelir (kişisel veri yok). */

const GUN_SAYISI = 45;

export default function TeslimSecimi({
  enAzGun,
  gun,
  sec,
  yenile = 0,
}: {
  /** bugünden en az kaç gün sonra */
  enAzGun: number;
  gun: string;
  sec: (iso: string) => void;
  /** değişince dolu günler yeniden alınır (ör. "teslim_dolu" hatasından sonra) */
  yenile?: number;
}) {
  const { simdi } = useSite();
  const [dolu, setDolu] = useState<string[]>([]);
  const gunler = useMemo(() => {
    if (!simdi) return [];
    return Array.from({ length: GUN_SAYISI }, (_, i) => isoTarih(new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() + i, 12)));
  }, [simdi]);
  const ilk = gunler[0], son = gunler[gunler.length - 1];

  useEffect(() => {
    if (!ilk) return;
    let iptal = false;
    veri
      .doluTeslimGunleri(ilk, son)
      .then((d) => !iptal && setDolu(d))
      .catch(() => !iptal && setDolu([]));
    return () => {
      iptal = true;
    };
  }, [ilk, son, yenile]);

  const enErken = gunler[Math.min(enAzGun, gunler.length - 1)] || "";
  const uygun = (iso: string) => iso >= enErken && !dolu.includes(iso);

  // seçili gün artık uygun değilse bırak
  useEffect(() => {
    if (gun && enErken && !uygun(gun)) sec("");
  });

  if (!simdi) return <p className="rz-bilgi">Takvim yükleniyor…</p>;
  return (
    <div className="rz rz-teslim">
    <div className="rz-gunler teslim-gunler" role="radiogroup" aria-label="Teslim günü">
      {gunler.map((iso, i) => {
        const d = tarihOku(iso);
        const ok = uygun(iso);
        const doluMu = dolu.includes(iso) && iso >= enErken;
        return (
          <label className={"rz-gun" + (ok ? "" : " rz-gun-kapali")} key={iso} title={doluMu ? "Bu gün dolu" : undefined}>
            <input type="radio" name="teslim-gunu" value={iso} disabled={!ok} checked={gun === iso} onChange={() => sec(iso)} />
            <span>
              <small>{i === 0 ? "Bugün" : i === 1 ? "Yarın" : d.toLocaleDateString("tr-TR", { weekday: "short" })}</small>
              <b>{d.getDate()}</b>
              <small>{doluMu ? "dolu" : d.toLocaleDateString("tr-TR", { month: "short" })}</small>
            </span>
          </label>
        );
      })}
    </div>
    </div>
  );
}

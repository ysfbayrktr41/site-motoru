import { flushSync } from "react-dom";

/* Sayfa içi durum değişikliğini View Transitions API ile yumuşatır
   (randevu onayı, menü sekmesi, ilan / portfolyo filtresi).
   Tarayıcı desteklemiyorsa ya da hareket azaltma açıksa değişiklik anında olur. */

type VTBelge = Document & { startViewTransition?: (f: () => void) => { finished: Promise<unknown> } };

export function gecis(degistir: () => void) {
  const d = (typeof document !== "undefined" ? document : null) as VTBelge | null;
  if (!d?.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    degistir();
    return;
  }
  // view-transition-name'ler sadece sayfa içi geçişte devreye girsin (sayfalar arası geçişi bozmasın)
  const html = d.documentElement;
  html.classList.add("vt-yerel");
  try {
    d.startViewTransition(() => flushSync(degistir)).finished.finally(() => html.classList.remove("vt-yerel"));
  } catch {
    html.classList.remove("vt-yerel");
    degistir();
  }
}

/** Onay anı: halka dolar, tik çizilir (CSS: .rz-tamam-ikon) */
export function OnayIsareti() {
  return (
    <span className="rz-tamam-ikon" aria-hidden="true">
      <svg viewBox="0 0 52 52">
        <circle className="rz-halka" cx="26" cy="26" r="24" pathLength={1} />
        <path className="rz-tik" d="M15 27l7 7 15-16" pathLength={1} />
      </svg>
    </span>
  );
}

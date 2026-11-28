import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE } from "../../src/site";
import "./panel.css";

export const metadata: Metadata = {
  title: `Yönetim paneli | ${SITE.icerik.ad}`,
  robots: { index: false, follow: false },
};

export default function PanelDuzeni({ children }: { children: ReactNode }) {
  return children;
}

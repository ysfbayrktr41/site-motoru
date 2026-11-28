import SiteSayfasi from "../../src/bilesenler/SiteSayfasi";
import { jsonLd } from "../../src/lib/seo";

export default function AnaSayfa() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd() }} />
      <SiteSayfasi />
    </>
  );
}

import { MapPin, Phone } from "lucide-react";
import { mapUrl, site } from "@/lib/site";

export function Visit() {
  return (
    <section className="visit">
      <div><h2>오시는 길</h2><p>{site.address}<br />전화 {site.phone}</p></div>
      <div className="row">
        <a className="btn primary" href={`tel:${site.phone}`}><Phone aria-hidden size={20} />전화하기</a>
        <a className="btn secondary" href={mapUrl} target="_blank" rel="noreferrer"><MapPin aria-hidden size={20} />지도 보기</a>
      </div>
    </section>
  );
}

import { getImageProps } from "next/image";
import { chartRegions, merry } from "@/data/world";
import { journey } from "@/data/journey";
import { profile } from "@/data/profile";
import { Education } from "@/components/Records";
import { JourneyWorld } from "@/scenes/JourneyWorld";
import "@/app/journey.css";

const poster = { alt: "", loading: "lazy", sizes: "100vw" } as const;
const wide = getImageProps({
  ...poster, src: "/environments/grand-line/world-preview.webp", width: 1280, height: 581,
}).props;
const compact = getImageProps({
  ...poster, src: "/environments/grand-line/world-preview-compact.webp", width: 390, height: 392,
}).props;

export function GrandLine() {
  return <section id="journey" aria-labelledby="journey-title" className="chapter journey">
    <header className="journey-heading wrap">
      <small>CHAPTER 03 / JOURNEY</small>
      <h2 id="journey-title">The Grand Line</h2>
    </header>
    <JourneyWorld poster={<picture className="journey-poster">
      <source media="(max-width: 58rem)" srcSet={compact.srcSet} sizes={compact.sizes} />
      <img {...wide} alt="" />
    </picture>} />
    <div className="wrap journey-chart">
      <details>
        <summary>Chart of the Six Regions</summary>
        <dl>{chartRegions.map(region => <div key={region.id}>
          <dt>{region.name}</dt><dd>{region.description}</dd>
        </div>)}</dl>
      </details>
      <p className="journey-attribution">
        <a href={merry.source}>Going Merry model by Oliver Edwards</a>
        <span> · <a href={merry.license}>CC BY 4.0</a> · Textures resized and re-encoded</span>
      </p>
    </div>
    <div className="journey-ledger">
      <div className="wrap spread" data-scene="journey-ocean">
        <div><h3>Ports of call</h3><p>{profile.birth.date} · Born in {profile.birth.place}</p><Education /></div>
        <ol className="route">{journey.map(stop => <li key={stop.id}><time>{stop.date.value}</time><strong>{stop.title}</strong></li>)}
          <li><em>Next port · To be charted</em></li>
        </ol>
      </div>
    </div>
  </section>;
}

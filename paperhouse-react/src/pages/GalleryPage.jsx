import { galleryItems } from "../data/siteData";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import SafeImage from "../components/SafeImage";

export default function GalleryPage() {
  useDocumentMeta("Gallery | PaperHouse Construction", "View curated images from completed and ongoing PaperHouse projects.");
  return (
    <section className="hero">
      <div className="container">
        <h1>Gallery</h1>
        <p className="lead">A curated visual showcase of our architecture, interiors, and construction delivery.</p>
        <div className="grid grid-3 gallery-grid extra-top">
          {galleryItems.map((src) => (
            <SafeImage key={src} src={src} alt="Gallery project" />
          ))}
        </div>
      </div>
    </section>
  );
}

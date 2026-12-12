import { SITE_IMAGES } from "@/content/siteImages";
import { media } from "@/utils/media";
import { SmartImage } from "@/components/common/SmartImage";
import { Container } from "@/components/common/Container";
import { Reveal } from "@/components/common/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";

type Props = { title?: string; subtitle?: string; category?: string; limit?: number; cinematic?: boolean; };
export function ImageShowcase({ title="Campus Visual Story", subtitle="Real moments, real people, real training at ISNM.", category, limit=12, cinematic=false }: Props) {
  const items = SITE_IMAGES.filter(i => (category ? i.category===category : ["campus","students","graduation","leadership","facilities"].includes(i.category))).slice(0, limit);
  return (
    <section className={`section showcase ${cinematic ? "showcase--cinematic":""}`}>
      <Container>
        <Reveal><SectionHeading eyebrow="ISNM in Pictures" title={title} subtitle={subtitle} align="center" /></Reveal>
        <div className="showcase__grid">
          {items.map((img, idx) => (
            <Reveal key={img.src+idx} delay={idx*35}>
              <figure className={`showcase__card ${idx % 5 === 0 ? "is-tall":""}`}>
                <SmartImage src={media(img.src)} alt={img.alt} />
                <figcaption>{img.alt}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

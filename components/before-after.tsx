import Image from "next/image";
import { mediaUrl } from "@/lib/media-url";
import type { SiteImage } from "@/lib/site-content";

export default function BeforeAfter({
  before,
  after,
  beforeLabel,
  afterLabel,
}: {
  before: SiteImage;
  after: SiteImage;
  beforeLabel: string;
  afterLabel: string;
}) {
  return (
    <div className="before-after" data-reveal>
      {[
        { image: before, label: beforeLabel },
        { image: after, label: afterLabel },
      ].map(({ image, label }) => (
        <figure key={image.id}>
          <Image
            src={mediaUrl(image.path)}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes="(max-width: 1120px) 50vw, 548px"
            loading="lazy"
          />
          <figcaption>{label}</figcaption>
        </figure>
      ))}
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { SiteProject } from "@/lib/site-content";
import { mediaUrl } from "@/lib/site-content";

export default function ProjectCard({
  project,
  index,
  priority = false,
}: {
  project: SiteProject;
  index: number;
  priority?: boolean;
}) {
  return (
    <article className={`project-card project-card-${index % 3}`}>
      <Link className="project-card-link" href={`/realisations/${project.slug}`}>
        <span className="project-card-image">
          <Image
            src={mediaUrl(project.cover.path)}
            alt={`${project.title} — ${project.shortDescription}`}
            width={project.cover.width}
            height={project.cover.height}
            sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 44vw"
            priority={priority}
          />
          <span className="project-card-index">{String(index + 1).padStart(2, "0")}</span>
          <span className="project-card-arrow" aria-hidden="true">↗</span>
        </span>
        <span className="project-card-copy">
          <span className="eyebrow">{project.eyebrow}</span>
          <span className="project-card-title">{project.title}</span>
          <span className="project-card-description">{project.shortDescription}</span>
        </span>
      </Link>
    </article>
  );
}

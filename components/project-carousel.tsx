"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { SiteProject } from "@/lib/site-content";
import { mediaUrl } from "@/lib/site-content";

export default function ProjectCarousel({ projects }: { projects: SiteProject[] }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);

  const updateScrollState = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    setCanScrollBack(viewport.scrollLeft > 4);
    setCanScrollForward(viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    updateScrollState();
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [projects.length, updateScrollState]);

  function scroll(direction: -1 | 1) {
    const viewport = viewportRef.current;
    const firstCard = viewport?.querySelector<HTMLElement>(".project-slide");
    if (!viewport || !firstCard) return;
    const gap = Number.parseFloat(window.getComputedStyle(viewport).columnGap || "0");
    viewport.scrollBy({
      left: direction * (firstCard.getBoundingClientRect().width + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  return (
    <div className="project-carousel">
      <div className="carousel-controls" aria-label="Navigation des réalisations">
        <button
          type="button"
          aria-label="Réalisations précédentes"
          disabled={!canScrollBack}
          onClick={() => scroll(-1)}
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          aria-label="Réalisations suivantes"
          disabled={!canScrollForward}
          onClick={() => scroll(1)}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <div
        ref={viewportRef}
        className="project-carousel-track"
        role="list"
        aria-label="Réalisations Atelier ZADAR"
        tabIndex={0}
        onScroll={updateScrollState}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") scroll(1);
          if (event.key === "ArrowLeft") scroll(-1);
        }}
      >
        {projects.map((project, index) => (
          <article className="project-slide" role="listitem" key={project.slug}>
            <Link href={`/realisations/${project.slug}`} className="project-slide-link">
              <span className="project-slide-image">
                <Image
                  src={mediaUrl(project.cover.path)}
                  alt={`${project.title} — ${project.shortDescription}`}
                  width={project.cover.width}
                  height={project.cover.height}
                  sizes="(max-width: 640px) 88vw, (max-width: 1000px) 45vw, 31vw"
                  priority={index === 0}
                  loading={index === 0 ? "eager" : "lazy"}
                />
                <span className="project-slide-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="project-slide-cta" aria-hidden="true">↗</span>
              </span>
              <span className="project-slide-caption">
                <span className="eyebrow">{project.eyebrow}</span>
                <strong>{project.title}</strong>
                <span>{project.shortDescription}</span>
              </span>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

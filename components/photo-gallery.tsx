"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type GalleryItem = {
  id: string;
  src: string;
  width: number;
  height: number;
  title: string;
  alt: string;
};

export default function PhotoGallery({
  items,
  title,
  description,
  href,
  linkLabel = "Voir le projet",
}: {
  items: GalleryItem[];
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);
  const activeIndex = items.findIndex((item) => item.id === activeId);
  const activeItem = activeIndex >= 0 ? items[activeIndex] : null;

  const updateScrollState = useMemo(
    () => () => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      setCanScrollBack(viewport.scrollLeft > 4);
      setCanScrollForward(
        viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - 4,
      );
    },
    [],
  );

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    updateScrollState();
    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(viewport);
    return () => resizeObserver.disconnect();
  }, [items.length, updateScrollState]);

  useEffect(() => {
    if (!activeItem) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveId(null);
      if (event.key === "ArrowRight" && items.length > 1) {
        setActiveId(items[(activeIndex + 1) % items.length].id);
      }
      if (event.key === "ArrowLeft" && items.length > 1) {
        setActiveId(items[(activeIndex - 1 + items.length) % items.length].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, activeItem, items]);

  function scroll(direction: -1 | 1) {
    const viewport = viewportRef.current;
    const firstCard = viewport?.querySelector<HTMLElement>(".carousel-card");
    if (!viewport || !firstCard) return;
    const styles = window.getComputedStyle(viewport);
    const gap = Number.parseFloat(styles.columnGap || styles.gap || "0");
    viewport.scrollBy({
      left: direction * (firstCard.getBoundingClientRect().width + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <section className="category-carousel" aria-label={title} data-reveal>
      <div className="carousel-heading">
        <div>
          <span className="eyebrow">
            {String(items.length).padStart(2, "0")} photographie{items.length > 1 ? "s" : ""}
          </span>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
          {href && (
            <Link className="text-link" href={href}>
              {linkLabel} <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
        <div className="carousel-controls" aria-label={`Navigation : ${title}`}>
          <button
            type="button"
            aria-label={`Photographies précédentes — ${title}`}
            disabled={!canScrollBack}
            onClick={() => scroll(-1)}
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            aria-label={`Photographies suivantes — ${title}`}
            disabled={!canScrollForward}
            onClick={() => scroll(1)}
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="carousel-empty">
          Aucune photographie n’est encore classée dans cette rubrique.
        </p>
      ) : (
        <div
          ref={viewportRef}
          className="carousel-viewport"
          role="list"
          aria-label={title}
          tabIndex={0}
          onScroll={updateScrollState}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") scroll(1);
            if (event.key === "ArrowLeft") scroll(-1);
          }}
        >
          {items.map((item, index) => (
            <figure className="carousel-card" key={item.id} role="listitem">
              <button
                className="carousel-image-button"
                type="button"
                onClick={() => setActiveId(item.id)}
                aria-label={`Agrandir : ${item.alt}`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  sizes="(max-width: 640px) 88vw, (max-width: 1050px) 46vw, 31vw"
                  loading="lazy"
                />
                <span className="carousel-image-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="carousel-zoom" aria-hidden="true">↗</span>
              </button>
              <figcaption>{item.title}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {/* Hors de la section : son animation (transform) empêcherait le plein écran. */}
      {activeItem && createPortal(
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveId(null)}
        >
          <button
            type="button"
            className="lightbox-close"
            aria-label="Fermer la vue plein écran"
            onClick={() => setActiveId(null)}
          >
            ×
          </button>
          {items.length > 1 && (
            <>
              <button
                type="button"
                className="lightbox-navigation lightbox-previous"
                aria-label="Photographie précédente"
                onClick={(event) => {
                  event.stopPropagation();
                  setActiveId(items[(activeIndex - 1 + items.length) % items.length].id);
                }}
              >
                ←
              </button>
              <button
                type="button"
                className="lightbox-navigation lightbox-next"
                aria-label="Photographie suivante"
                onClick={(event) => {
                  event.stopPropagation();
                  setActiveId(items[(activeIndex + 1) % items.length].id);
                }}
              >
                →
              </button>
            </>
          )}
          <div className="lightbox-content" onClick={(event) => event.stopPropagation()}>
            <Image
              src={activeItem.src}
              alt={activeItem.alt}
              width={activeItem.width}
              height={activeItem.height}
              sizes="92vw"
              priority
            />
            <p>{activeItem.title}</p>
          </div>
          <span className="lightbox-count" aria-live="polite">
            {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
        </div>,
        document.querySelector(".site-shell") ?? document.body,
      )}
    </section>
  );
}

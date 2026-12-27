"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type FilmPlayerProps = {
  title: string;
  duration: string;
  src: string;
  poster: string;
  subtitles: string;
  sizes: string;
  featured?: boolean;
  /** Affiche visible dès l’ouverture de la page. */
  eager?: boolean;
};

export default function FilmPlayer({
  title,
  duration,
  src,
  poster,
  subtitles,
  sizes,
  featured = false,
  eager = false,
}: FilmPlayerProps) {
  // La vidéo n'est chargée qu'après le clic : aucune donnée ni son avant l'action du visiteur.
  const [isOpen, setIsOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isOpen) video.current?.focus();
  }, [isOpen]);

  function pauseOtherFilms() {
    document.querySelectorAll<HTMLVideoElement>(".film-player video").forEach((other) => {
      if (other !== video.current) other.pause();
    });
  }

  return (
    <div
      className={`film-player${featured ? " is-featured" : ""}${isOpen ? " is-open" : ""}${isReady ? " is-ready" : ""}`}
    >
      <Image src={poster} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} />
      {isOpen ? (
        <video
          ref={video}
          controls
          autoPlay
          playsInline
          preload="auto"
          aria-label={`Film : ${title}`}
          onPlay={pauseOtherFilms}
          onPlaying={() => setIsReady(true)}
          onError={() => setHasFailed(true)}
        >
          <source src={src} type="video/mp4" />
          <track kind="subtitles" src={subtitles} srcLang="fr" label="Français" default />
          Votre navigateur ne prend pas en charge la lecture de ce film.
        </video>
      ) : (
        <button type="button" className="film-trigger" onClick={() => setIsOpen(true)}>
          <span className="film-play" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M8 5.2v13.6L19 12z" />
            </svg>
          </span>
          <span className="film-trigger-label">
            Voir le film<span className="film-trigger-title"> : {title}</span>
          </span>
          <span className="film-duration">{duration}</span>
        </button>
      )}
      {hasFailed && (
        <p className="film-error" role="alert">
          Le film n’a pas pu être chargé. <a href={src}>L’ouvrir directement</a>
        </p>
      )}
    </div>
  );
}

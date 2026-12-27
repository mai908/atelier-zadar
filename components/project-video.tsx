"use client";

import Image from "next/image";
import { useState } from "react";

export default function ProjectVideo({
  src,
  title,
  poster,
  width,
  height,
}: {
  src: string;
  title: string;
  poster: string;
  width: number;
  height: number;
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const orientation = height > width ? "is-portrait" : "";

  return (
    <div className={`project-video ${orientation} ${isPlaying ? "is-playing" : ""}`}>
      {isPlaying ? (
        <video src={src} controls autoPlay playsInline preload="metadata" poster={poster}>
          Votre navigateur ne prend pas en charge la lecture de cette vidéo.
        </video>
      ) : (
        <button
          type="button"
          className="project-video-trigger"
          onClick={() => setIsPlaying(true)}
          aria-label={`Lire la vidéo : ${title}`}
        >
          <Image
            src={poster}
            alt=""
            width={width}
            height={height}
            sizes="(max-width: 800px) 100vw, 66vw"
          />
          <span className="project-video-play" aria-hidden="true">
            ▶
          </span>
          <span className="project-video-label">Lire la vidéo du projet</span>
        </button>
      )}
    </div>
  );
}

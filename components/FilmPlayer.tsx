"use client";

import { Player } from "@remotion/player";
import { ZadarFilm } from "@/remotion/Film";
import type { FilmMedia, FilmStyle } from "@/lib/media-types";

type FilmPlayerProps = {
  media: FilmMedia[];
  durationInFrames: number;
  width: number;
  height: number;
  voicePath: string;
  musicPath: string;
  voiceDurationInFrames: number;
  voiceVolume: number;
  musicVolume: number;
  logoPath: string;
  projectName: string;
  style: FilmStyle;
};

export default function FilmPlayer({
  media,
  durationInFrames,
  width,
  height,
  voicePath,
  musicPath,
  voiceDurationInFrames,
  voiceVolume,
  musicVolume,
  logoPath,
  projectName,
  style,
}: FilmPlayerProps) {
  return (
    <Player
      component={ZadarFilm}
      durationInFrames={durationInFrames}
      compositionWidth={width}
      compositionHeight={height}
      fps={30}
      inputProps={{
        media,
        voicePath,
        musicPath,
        voiceDurationInFrames,
        voiceVolume,
        musicVolume,
        logoPath,
        projectName,
        style,
        durationInFrames,
      }}
      controls
      loop
      clickToPlay
      spaceKeyToPlayOrPause
      acknowledgeRemotionLicense
      style={{ width: "100%", height: "100%" }}
    />
  );
}

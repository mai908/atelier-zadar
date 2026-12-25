import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { dirname } from "node:path";
import { RenderInternals } from "@remotion/renderer";

const execFileAsync = promisify(execFile);
const MAX_AUDIO_BUFFER = 64_000_000;

type ProbeStream = {
  codec_type?: string;
  codec_name?: string;
  duration?: string;
  sample_rate?: string;
  channels?: number;
};

function libraryEnvironment(binary: string) {
  const key = process.platform === "darwin" ? "DYLD_LIBRARY_PATH" : "LD_LIBRARY_PATH";
  const existing = process.env[key];
  return {
    ...process.env,
    [key]: [dirname(binary), existing].filter(Boolean).join(":"),
  };
}

function pcmDataOffset(wav: Buffer) {
  if (wav.toString("ascii", 0, 4) !== "RIFF" || wav.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error("FFmpeg did not produce a valid PCM WAV during audio verification.");
  }

  let offset = 12;
  while (offset + 8 <= wav.length) {
    const chunk = wav.toString("ascii", offset, offset + 4);
    const size = wav.readUInt32LE(offset + 4);
    if (chunk === "data") return offset + 8;
    offset += 8 + size + (size % 2);
  }

  throw new Error("FFmpeg's decoded WAV contains no audio data.");
}

function measurePcm(wav: Buffer, offset: number) {
  let squaredSum = 0;
  let peak = 0;
  let sampleCount = 0;

  for (let cursor = offset; cursor + 1 < wav.length; cursor += 2) {
    const sample = wav.readInt16LE(cursor) / 32_768;
    squaredSum += sample * sample;
    peak = Math.max(peak, Math.abs(sample));
    sampleCount += 1;
  }

  return {
    sampleCount,
    rms: sampleCount ? Math.sqrt(squaredSum / sampleCount) : 0,
    peak,
  };
}

export async function verifyRenderedAudio(filename: string, expectedDurationSeconds: number) {
  const options = { maxBuffer: MAX_AUDIO_BUFFER };
  const ffprobe = RenderInternals.getExecutablePath({
    type: "ffprobe",
    indent: false,
    logLevel: "error",
    binariesDirectory: null,
  });
  const ffmpeg = RenderInternals.getExecutablePath({
    type: "ffmpeg",
    indent: false,
    logLevel: "error",
    binariesDirectory: null,
  });
  const { stdout } = await execFileAsync(
    ffprobe,
    [
      "-v",
      "error",
      "-show_entries",
      "stream=codec_type,codec_name,duration,sample_rate,channels",
      "-show_format",
      "-of",
      "json",
      filename,
    ],
    { ...options, env: libraryEnvironment(ffprobe) },
  );
  const metadata = JSON.parse(stdout) as { streams?: ProbeStream[] };
  const streams = metadata.streams ?? [];
  const video = streams.find((stream) => stream.codec_type === "video");
  const audio = streams.find((stream) => stream.codec_type === "audio");

  if (!video || !audio || !audio.codec_name) {
    throw new Error("Vérification FFprobe échouée : la vidéo ou sa piste audio est absente.");
  }

  const audioDuration = Number(audio.duration);
  if (!Number.isFinite(audioDuration) || Math.abs(audioDuration - expectedDurationSeconds) > 1) {
    throw new Error(
      `La piste audio (${audioDuration || "durée inconnue"} s) ne correspond pas au film (${expectedDurationSeconds} s).`,
    );
  }

  const decoded = await execFileAsync(
    ffmpeg,
    [
      "-v",
      "error",
      "-i",
      filename,
      "-map",
      "0:a:0",
      "-vn",
      "-ac",
      "1",
      "-ar",
      "8000",
      "-c:a",
      "pcm_s16le",
      "-f",
      "wav",
      "pipe:1",
    ],
    { ...options, encoding: "buffer", env: libraryEnvironment(ffmpeg) },
  );
  const pcm = Buffer.isBuffer(decoded.stdout) ? decoded.stdout : Buffer.from(decoded.stdout);
  const measurements = measurePcm(pcm, pcmDataOffset(pcm));

  if (measurements.rms < 0.001 || measurements.peak < 0.005) {
    throw new Error(
      `Vérification FFmpeg échouée : la piste audio est silencieuse (RMS ${measurements.rms.toFixed(5)}).`,
    );
  }

  return {
    videoCodec: video.codec_name ?? "inconnu",
    audioCodec: audio.codec_name,
    audioSampleRate: Number(audio.sample_rate),
    audioChannels: Number(audio.channels),
    audioDurationSeconds: audioDuration,
    audioRms: Number(measurements.rms.toFixed(5)),
    audioPeak: Number(measurements.peak.toFixed(5)),
  };
}

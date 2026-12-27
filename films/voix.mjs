// Voix off française : synthèse locale Kokoro-82M (Apache 2.0), voix féminine « ff_siwis »
// entraînée sur le corpus français SIWIS (CC BY 4.0). Aucun service en ligne, aucun coût.
// Outils non ajoutés au site ; pour régénérer, dans un dossier séparé :
//   npm i @huggingface/transformers @echogarden/espeak-ng-emscripten
//   node voix.mjs <ff_siwis.bin> <dossier de sortie>
import fs from "node:fs";
import path from "node:path";
import { AutoTokenizer, StyleTextToSpeech2Model, Tensor } from "@huggingface/transformers";

const [voiceFile, out, only] = process.argv.slice(2);
const MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
const SPEED = 0.84;
// Phonétique contrôlée ligne à ligne. « lead » : phrase d'élan, coupée après génération.
const lines = {
  f1_0: ["ʃˈak ɛspˈas, pɔsˈɛd œ̃ potɑ̃sjˈɛl."],
  f1_1: ["ʃe atəlje zadˈaʁ, nu lɥi dɔnɔ̃ yn nuvˈɛl dimɑ̃sjˈɔ̃."],
  f1_2: ["də la kɔ̃sɛpsjˈɔ̃ o dɛʁnjˈɛʁ finisjˈɔ̃, nu ʁeynisˈɔ̃ le savwaʁfˈɛʁ nesesˈɛʁ puʁ tʁɑ̃sfɔʁmˈe votʁ ɛ̃teʁjˈœʁ."],
  f1_3: ["yn vizjˈɔ̃ ɡlobˈal, yn fabʁikasjˈɔ̃ syʁ məzˈyʁ, e yn atɑ̃sjˈɔ̃ pɔʁtˈe a ʃak detˈaj."],
  f1_4: ["atəlje zadˈaʁ, lˈaʁ də tʁɑ̃sfɔʁmˈe.", "yn atɑ̃sjˈɔ̃ pɔʁtˈe a ʃak detˈaj."],
  f2_0: ["tu kɔmˈɑ̃s paʁ la matjˈɛʁ."],
  f2_1: ["lə bwˈa, lez utˈi, lə ʒˈɛst pʁesˈi."],
  f2_2: ["dɑ̃ notʁ pʁˈɔpʁ atəljˈe, nu dɔnˈɔ̃ fˈɔʁm oz idˈe, e fabʁikˈɔ̃ de solysjˈɔ̃z adaptˈe a ʃak pʁoʒˈɛ.", "tu kɔmˈɑ̃s paʁ la matjˈɛʁ."],
  f2_3: ["lə savwaʁfˈɛʁ nə sə ʁakˈɔ̃t pa sølmˈɑ̃."],
  f2_4: ["il sə vwˈa dɑ̃ ʃak detˈaj."],
  f3_0: ["de lˈiɲ aʁmonjˈøz."],
  f3_1: ["de matjˈɛʁ ʃwazˈi avɛk swˈɛ̃."],
  f3_2: ["dez ɛspˈas pɑ̃sˈe puʁ votʁ kotidjˈɛ̃."],
  f3_3: ["ʃak ʁealizasjˈɔ̃ tʁadyˈi yn ʁɑ̃kˈɔ̃tʁ ɑ̃tʁ fɔ̃ksjɔnalitˈe, ɛstetˈik e savwaʁfˈɛʁ."],
  f3_4: ["atəlje zadˈaʁ, dez ɛ̃teʁjˈœʁ kɔ̃sˈy puʁ vˈu.", "yn atɑ̃sjˈɔ̃ pɔʁtˈe a ʃak detˈaj."],
  f4_0: ["ʁenovˈe, sɛ bjˈɛ̃ plys kə tʁɑ̃sfɔʁmˈe œ̃n ɛspˈas."],
  f4_1: ["sɛ kɔɔʁdɔnˈe le savwaʁfˈɛʁ, metʁizˈe lez etˈap, e dɔnˈe vˈi a yn vizjˈɔ̃."],
  f4_2: ["də notʁ atəljˈe a votʁ ɛ̃teʁjˈœʁ, atəlje zadˈaʁ vuz akɔ̃pˈaɲ dɑ̃ la ʁealizasjˈɔ̃ də votʁ pʁoʒˈɛ."],
};

const styles = new Float32Array(fs.readFileSync(voiceFile).buffer.slice(0));
const model = await StyleTextToSpeech2Model.from_pretrained(MODEL, { dtype: "fp32", device: "cpu" });
const tokenizer = await AutoTokenizer.from_pretrained(MODEL);
async function speak(phonemes) {
  const { input_ids } = tokenizer(phonemes, { truncation: true });
  const row = Math.max(input_ids.dims.at(-1) - 2, 0) * 256;
  const { waveform } = await model({
    input_ids,
    style: new Tensor("float32", styles.slice(row, row + 256), [1, 256]),
    speed: new Tensor("float32", [SPEED], [1]),
  });
  return waveform.data;
}
const HOP = 240;
const levels = (pcm) => Array.from({ length: Math.floor(pcm.length / HOP) }, (_, i) => {
  let e = 0;
  for (let k = 0; k < HOP; k += 1) e += pcm[i * HOP + k] ** 2;
  return 10 * Math.log10(e / HOP + 1e-10);
});
// Creux le plus silencieux (120 ms) entre la phrase d'élan et la réplique.
function quietest(pcm, from, to) {
  const level = levels(pcm).map((db) => 10 ** (db / 10));
  let best = Infinity, at = 0;
  for (let i = Math.floor(level.length * from); i < level.length * to - 12; i += 1) {
    let sum = 0;
    for (let k = 0; k < 12; k += 1) sum += level[i + k];
    if (sum < best) { best = sum; at = i; }
  }
  return (at + 8) * HOP;
}
fs.mkdirSync(out, { recursive: true });
for (const [id, [phonemes, lead]] of Object.entries(lines)) {
  if (only && !only.split(",").includes(id)) continue;
  let pcm = await speak(lead ? `${lead} ${phonemes}` : phonemes);
  if (lead) pcm = pcm.slice(quietest(pcm, ...(id === "f2_2" ? [0.12, 0.34] : [0.3, 0.62])));
  const level = levels(pcm);
  const first = Math.max(0, level.findIndex((db, i) => db > -36 && level[i + 2] > -36) - 3) * HOP;
  const last = Math.min(pcm.length, (level.findLastIndex((db) => db > -46) + 8) * HOP);
  pcm = pcm.slice(first, last);
  const fade = 160;
  for (let i = 0; i < fade; i += 1) { pcm[i] *= i / fade; pcm[pcm.length - 1 - i] *= i / fade; }
  let sum = 0, n = 0;
  for (const v of pcm) if (Math.abs(v) > 0.01) { sum += v * v; n += 1; }
  const gain = 0.1 / Math.sqrt(sum / n);
  const wav = Buffer.alloc(44 + pcm.length * 2);
  wav.write("RIFF"); wav.writeUInt32LE(36 + pcm.length * 2, 4); wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(24000, 24); wav.writeUInt32LE(48000, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
  wav.write("data", 36); wav.writeUInt32LE(pcm.length * 2, 40);
  for (let i = 0; i < pcm.length; i += 1) wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, pcm[i] * gain)) * 32767), 44 + i * 2);
  fs.writeFileSync(path.join(out, `${id}.wav`), wav);
  console.log(id, (pcm.length / 24000).toFixed(2));
}

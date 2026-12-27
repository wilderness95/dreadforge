// Felvett zene hurokban: a „sötét akció” hangulat (content/sounds/zene.mp3). Ha a fájl hiányzik, helyette a
// szintetizált zene szól.
import { own } from './own-music.js';
import { sound } from './state.js';
import { settings } from '../core/settings.js';
import { game } from '../core/state.js';

/* A fájl a hurok előtt és után is tartalmaz 1-1 másodperc átfedést,
   ezért a varrat a tömörítés késleltetésétől függetlenül hézagmentes */
const LOOP_LENGTH = 3780000 / 44100;

export let trackMissing = false;

export let track = null;

const load = () =>
  fetch(new URL('../../content/sounds/zene.mp3', import.meta.url))
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .catch(() => null);

let asked = false;

// csak akkor tölti be, ha a játékos ezt a hangulatot választja (sequencer.js)
export async function startTrack() {
  if (asked) return;
  asked = true;
  try {
    const b = await load();
    if (!b) {
      trackMissing = true;
      return;
    }
    const d = await sound.ctx.decodeAudioData(b),
      s = sound.ctx.createBufferSource(),
      f = sound.ctx.createBiquadFilter(),
      q = sound.ctx.createGain();
    s.buffer = d;
    s.loop = true;
    s.loopStart = 1;
    s.loopEnd = 1 + LOOP_LENGTH;
    f.type = 'lowpass';
    f.frequency.value = 20000;
    f.Q.value = 0.3;
    q.gain.value = 0;
    s.connect(f).connect(q).connect(sound.master);
    s.start(0, 1);
    track = { s, f, q, d };
    setInterval(() => {
      const on = sound.mood === 0 && !own,
        pz = game.mode === 'pause',
        v = (!on || document.hidden ? 0 : pz ? 0.45 : 1.35 + 0.25 * Math.max(sound.heat, Math.min(1, game.streak.n / 8))) * 1.25 * settings.music,
        n = sound.ctx.currentTime;
      q.gain.setTargetAtTime(v, n, pz ? 0.12 : 0.25);
      f.frequency.setTargetAtTime(pz ? 420 : 20000, n, 0.12);
    }, 120);
  } catch (e) {
    console.error(e);
    trackMissing = true;
  }
}

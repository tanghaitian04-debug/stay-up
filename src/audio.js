let ac,
  bus,
  noise,
  motor,
  muted = false,
  times = {};
export function wake() {
  try {
    if (!ac) {
      let Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      ac = new Audio();
      bus = ac.createGain();
      let comp = ac.createDynamicsCompressor();
      bus.connect(comp);
      comp.connect(ac.destination);
      bus.gain.value = muted ? 0 : 0.38;
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      let data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    ac.resume().catch(() => {});
  } catch (e) {}
}
export function rumble(run) {
  if (!ac) return;
  if (motor) {
    motor.stop();
    motor.disconnect();
    motor = null;
  }
  if (run) {
    motor = ac.createBufferSource();
    motor.buffer = noise;
    motor.loop = true;
    let f = ac.createBiquadFilter();
    f.frequency.value = 172;
    motor.connect(f);
    f.connect(bus);
    motor.start();
  }
}
export function mute() {
  muted = !muted;
  if (bus) bus.gain.value = muted ? 0 : 0.38;
  return muted;
}
const samples = {
  click: [682, 0.07],
  rail: [675, 0.35, 1],
  brake: [1820, 0.89, 1],
  door: [910, 0.3],
  open: [520, 0.88, 1],
  ring: [1460, 0.087],
  shirt: [800, 0.15, 1],
  step: [189, 0.15, 1],
  swish: [474, 0.22, 1],
  splash: [1560, 0.18, 1],
  wet: [446, 0.07],
  cup: [262, 0.12],
  phone: [756, 0.081],
  case: [109, 0.21, 1],
  gasp: [309, 0.32],
  crowd: [440, 0.26],
  win: [1180, 0.55],
  lose: [175, 0.6],
};
export function sound(name, volume = 0.6) {
  if (!ac || muted || ac.currentTime - (times[name] || -1) < 0.095) return;
  let t = (times[name] = ac.currentTime),
    [freq, d, n] = samples[name] || [279, 0.12, 1],
    gain = ac.createGain(),
    s = n ? ac.createBufferSource() : ac.createOscillator();
  freq *= 0.88 + 0.22 * volume;
  if (n) {
    s.buffer = noise;
    let f = ac.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = freq;
    s.connect(f);
    f.connect(gain);
  } else {
    s.frequency.setValueAtTime(freq, t);
    s.frequency.exponentialRampToValueAtTime(
      freq * (["win", "gasp", "crowd"].includes(name) ? 1.53 : 0.63),
      t + d,
    );
    s.connect(gain);
  }
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.linearRampToValueAtTime(volume * 0.38, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, t + d);
  gain.connect(bus);
  s.start(t);
  s.stop(t + d);
}
export function silence() {
  rumble(false);
  if (ac) {
    ac.close().catch(() => {});
    ac = null;
    bus = null;
    times = {};
  }
}

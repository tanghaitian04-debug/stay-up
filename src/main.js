import { renderer, V, clamp, root, camera } from "./render.js";
import { act } from "./face.js";
import { metro } from "./train.js";
import { crowd, react } from "./crowd.js";
import { stand } from "./motion.js";
import { pose } from "./person.js";
import { dt, controls, reset, step } from "./balance.js";
import { collide, fall, simulate, world } from "./ragdoll.js";
import { props } from "./props.js";
import { train, view } from "./level.js";
import { wake, sound, rumble, mute, silence } from "./audio.js";
import { load, save, safe } from "./platform.js";
import { $, panel, result } from "./ui.js";
import { flat } from "./compat.js";
let canvas = $("game"),
  car = metro(),
  people = crowd(),
  hero = people[0],
  stuff = props(people),
  feet = new Float32Array(30),
  gpu,
  g,
  state = "home",
  previous,
  best = { time: 0, stars: 0 },
  seed,
  clock = 0,
  frame = 0,
  quality = 1,
  travel = 0,
  lag = 0,
  last = 0,
  first = true,
  perf,
  testing = false;
function rng() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function resize() {
  let d = Math.min(
    devicePixelRatio || 1,
    [0.8, 1.25, 1.5][quality],
    Math.sqrt(1900000 / (innerWidth * innerHeight)),
  );
  canvas.width = Math.round(innerWidth * d);
  canvas.height = Math.round(innerHeight * d);
  safe();
}
function init() {
  try {
    gpu = renderer(canvas);
  } catch (e) {
    console.warn(e.message);
  }
  if (!gpu) {
    let next = canvas.cloneNode();
    canvas.parentNode.replaceChild(next, canvas);
    canvas = next;
    gpu = flat(canvas, people, stuff);
  }
  resize();
}
init();
let input = controls(canvas, () => state === "play");
function record() {
  $("record").textContent =
    "最佳成绩　" + (best.time ? best.time.toFixed(2) + " 秒" : "—");
}
load().then((b) => {
  if (b && b.time > best.time && b.time <= 30 && b.stars >= 0 && b.stars <= 3) {
    best = b;
    record();
  }
});
function begin(play, initial) {
  input.clear();
  lag = 0;
  clock = 0;
  frame = 0;
  travel = 0;
  last = 0;
  seed = initial || Date.now() >>> 0;
  g = Object.assign(reset(seed), {
    left: 1,
    dropped: 0,
    fallen: 0,
    elapsed: 0,
    swing: 0,
    sv: 0,
    tip: first,
  });
  if (play) first = false;
  for (let a of people) {
    Object.assign(a, {
      face: null,
      rag: null,
      hit: 0,
      shock: 0,
      offset: 0,
      angle: 0,
      fear: 0,
      look: 0,
      blink: 1 + rng() * 3,
      threshold: rng() < 0.26 ? 99 : 2.45 + 6 * rng(),
    });
    a.base.position.x = a.x;
    stand(a, 0, 0, 0);
  }
  stuff.reset();
  state = play ? "play" : "home";
  $("home").hidden = play;
  $("hud").hidden = !play;
  $("overlay").hidden = true;
  $("tip").textContent = "";
  $("warn").textContent = "";
  if (play) {
    silence();
    wake();
    sound("click");
    rumble(true);
  } else silence();
}
function finish() {
  state = "result";
  rumble(false);
  input.clear();
  $("hud").hidden = true;
  g.stars =
    g.t < 30 ? 0 : g.left >= 0.9 && !g.fallen ? 3 : g.left >= 0.5 ? 2 : 1;
  if (g.t > best.time || g.stars > best.stars) {
    best = { time: g.t, stars: g.stars };
    save(best).then((ok) => {
      if (!ok && state === "result")
        $("stats").insertAdjacentHTML(
          "beforeend",
          "<small>成绩仅本次有效</small>",
        );
    });
    record();
  }
  sound(g.t == 30 ? "win" : "lose");
  result(g, best, () => begin(true));
}
function pause() {
  if (!["play", "fall", "win"].includes(state)) return;
  previous = state;
  state = "paused";
  input.clear();
  rumble(false);
  panel("中场休息", "列车等你，站稳再出发。", "继续挑战", () => {
    wake();
    state = previous;
    last = 0;
    rumble(state == "play");
    $("overlay").hidden = true;
  });
}
$("start").onclick = () => begin(true);
$("pause").onclick = pause;
$("back").onclick = () => begin(false);
$("audio").onclick = () => {
  wake();
  let m = mute();
  $("waves").setAttribute(
    "d",
    m ? "M16 9L22 15M16 15L22 9" : "M16 9Q19 12 16 15M19 6Q25 12 19 18",
  );
  $("audio").setAttribute("aria-label", m ? "开启声音" : "静音");
};
$("help").onclick = () =>
  panel(
    "怎么站稳？",
    "按住画面，向倾倒的反方向滑动。<br>滑得越远，用力越大。<br>站直前稍微松手，别矫枉过正！<br><br>坚持 30 秒到站，保住咖啡可多得星。",
    "知道了",
    () => {
      $("overlay").hidden = true;
    },
    false,
  );
canvas.addEventListener("click", () => {
  if (state == "fall" && g.elapsed > 0.3) finish();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
  last = 0;
});
window.onblur = pause;
window.onresize = () => {
  resize();
  draw();
};
window.onpagehide = (e) => {
  pause();
  if (!e.persisted) {
    if (gpu) gpu.dispose();
    silence();
  }
};
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  pause();
  gpu = null;
  setTimeout(() => {
    if (!gpu) {
      let copy = document.createElement("canvas");
      copy.style.pointerEvents = "none";
      canvas.parentNode.insertBefore(copy, canvas);
      canvas.style.opacity = 0;
      copy.width = canvas.width;
      copy.height = canvas.height;
      gpu = flat(copy, people, stuff);
    }
  }, 2400);
});
canvas.addEventListener("webglcontextrestored", () => {
  if (!gpu) init();
});
function tick(target) {
  clock += dt;
  frame++;
  if (state == "play") {
    let prev = g.danger;
    if (step(g, target, train(g, sound))) {
      state = "fall";
      g.side = Math.sign(g.angle);
      g.elapsed = 0;
      fall(hero, g.side * (1.35 + Math.abs(g.v) * 0.87), -0.38 - rng() * 0.57);
      sound("gasp");
      rumble(false);
    } else if (g.t >= 29.99999) {
      g.t = 30;
      state = "win";
      g.elapsed = 0;
      sound("door");
      rumble(false);
    }
    if (!prev && g.danger) {
      sound("shirt");
      sound("step");
    }
    if (frame % 91 == 0) sound("rail", 0.19);
    if (Math.abs(g.jerk) > 1.3 && frame % 37 == 0) sound("ring", 0.23);
  } else if (state == "home") {
    g.angle = 0.041 * Math.sin(clock * 1.8);
    g.acc = 0.21 * Math.cos(clock * 1.8);
  } else if (state == "win") {
    g.angle *= 0.94;
    g.v *= 0.9;
    g.acc *= 0.9;
    g.elapsed += dt;
    if (frame % 60 == 23) sound("open");
  } else if (state == "fall") {
    g.elapsed += dt;
    g.acc *= 0.96;
  } else return;
  travel += dt * clamp((30 - g.t) / 4, 0, 1) * 5;
  g.sv += dt * (g.acc * 4 - g.swing * 19 - g.sv * 3.3);
  g.swing += dt * g.sv;
  car(g.swing, state == "win" ? clamp(g.elapsed, 0, 1) : 0);
  if (!hero.rag) stand(hero, clock, g.angle, g.v);
  for (let a of people) if (a.id && !a.rag) react(a, g, clock, quality, frame);
  if (hero.rag) {
    for (let a of people) if (a.rag) simulate(a);
    collide(
      people,
      rng,
      (a) => {
        g.fallen++;
        sound("crowd");
      },
      () => sound("case"),
    );
  }
  for (let a of people) {
    let r = a.id ? a.angle : g.angle,
      f = Math.abs(r);
    let mood = a.rag
      ? a.rag.age > 1.2
        ? 0.23
        : 1
      : a.id
        ? Math.max(a.hit, Math.abs(g.angle) * 0.53)
        : state == "win"
          ? 0
          : clamp(
              f * 1.74 + Math.abs(g.v) * 0.36 + Math.abs(g.acc) * 0.07,
              0,
              1,
            );
    let down =
      !a.id && Math.abs(g.wave || 0) > 0.13
        ? 0.34
        : a.id == 1 && !a.hit
          ? 0.36
          : 0.025;
    pose(
      a,
      dt,
      clock,
      r,
      a.id ? 0 : g.v,
      mood,
      a.id
        ? a.state == "Idle"
          ? 0.32 * Math.sin(clock + a.id)
          : -Math.sign(a.x)
        : down > 0.1
          ? -0.99
          : clamp(r * 2.2 + 0.32 * Math.sin(clock * 1.6)),
      down,
    );
    if (!a.id) act(a, g, state);
    let p = world(a, 0);
    feet.set([p.x, p.z, 0.58], a.id * 3);
  }
  let foot = world(hero, 7);
  feet.set([foot.x, foot.z, 0.41], 27);
  stuff.update(g, rng, sound, quality);
  if (Math.abs(g.wave) > 0.16 && frame % 28 == 0) sound("swish", 0.26);
  if (
    (state == "fall" && g.elapsed > 2.17) ||
    (state == "win" && g.elapsed > 1.27)
  )
    finish();
}
function draw(custom) {
  if (!gpu) return;
  if (!custom) view(g, state, clock, innerWidth / innerHeight, dt);
  perf = gpu.draw(travel, clamp((g.t - 26) / 4, 0, 1), feet, quality);
  $("clock").textContent = (30 - g.t).toFixed(1);
  $("warn").textContent = state == "play" ? g.warn || "" : "";
  $("tip").textContent =
    state == "fall"
      ? "轻触跳过"
      : state == "play" && g.tip && g.t < 3
        ? "←　左右滑动，保持平衡　→"
        : "";
}
let ms = 0,
  count = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (testing || document.hidden || !gpu) return;
  if (state == "result" || state == "paused") {
    last = 0;
    return;
  }
  let delta = last ? Math.min(0.5, (now - last) / 1000) : dt;
  last = now;
  lag += delta * (state == "fall" && g.elapsed < 0.43 ? 0.41 : 1);
  while (lag >= dt) {
    lag -= dt;
    tick(input.read());
  }
  draw();
  ms += delta * 1000;
  if (++count >= (ms > 1200 ? 12 : 54)) {
    let next = clamp(
      quality + (ms / count > 39 ? -1 : ms / count < 19 ? 1 : 0),
      0,
      2,
    );
    if (next != quality) {
      quality = next;
      resize();
    }
    ms = count = 0;
  }
}
begin(false);
tick(0);
draw();
$("start").disabled = false;
$("start").textContent = "开始挑战";
requestAnimationFrame(loop);
if (TEST)
  window.lab = {
    people,
    stuff,
    begin,
    tick,
    draw,
    camera,
    low() {
      quality = 0;
      resize();
      draw();
    },
    get data() {
      return { g, state, perf, quality };
    },
    stop() {
      testing = true;
    },
    input,
  };

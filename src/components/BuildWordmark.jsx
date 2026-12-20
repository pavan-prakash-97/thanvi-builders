import { useEffect, useRef, useState } from 'react';

/*
 * Footer THANVI wordmark that is "constructed" when it scrolls into view:
 * every letter rises course by course as brickwork inside scaffolding, tiny
 * hard-hat workers ride the scaffold plank up as it rises, a tower crane
 * swings a steel beam overhead, then the letters get their smooth plaster
 * finish and the scaffolding comes down. Purely decorative (aria-hidden).
 *
 * Without JS, or with reduced motion, the finished wordmark simply shows.
 */

const LETTERS = ['T', 'H', 'A', 'N', 'V', 'I'];

// Two workers per letter. `x` is where each stands (fraction of the letter
// width), chosen so both end up on solid letter-top once the letter is built.
// `job` is what they do while building; `end` is their finale move once the
// letter is finished. One worker per letter then comes down (`down`):
// a bungee jump off the T, rope slides and ladder climbs on the others.
// Once down, they walk to `to`, a dark spot beside the letter (never
// standing in front of the white letter); ropes and ladders are then
// pulled up. The bungee jumper stays hanging.
// `roam` is the stretch each worker may wander over once everything is
// done: solid letter-top for those up top, dark ground for those below.
const CREW = [
  [
    { x: 0.2, job: 'hammer', end: 'cheer', roam: [0.06, 0.7] },
    { x: 0.9, job: 'carry', end: 'none', down: 'bungee', flip: true },
  ],
  [
    { x: 0.13, job: 'trowel', end: 'none', down: 'rope', to: 0.5, roam: [0.36, 0.64] },
    { x: 0.87, job: 'hammer', end: 'thumbs', flip: true, roam: [0.76, 0.95] },
  ],
  [
    { x: 0.43, job: 'carry', end: 'dance', roam: [0.4, 0.6] },
    { x: 0.58, job: 'hammer', end: 'none', down: 'ladder', to: 0.48, flip: true, roam: [0.42, 0.58] },
  ],
  [
    { x: 0.11, job: 'hammer', end: 'wave', roam: [0.05, 0.24] },
    { x: 0.88, job: 'trowel', end: 'none', down: 'rope', to: 0.44, flip: true, roam: [0.38, 0.56] },
  ],
  [
    { x: 0.14, job: 'trowel', end: 'none', down: 'ladder', to: 0.24, roam: [0.08, 0.28] },
    { x: 0.86, job: 'carry', end: 'jump', flip: true, roam: [0.75, 0.95] },
  ],
  [
    { x: 0.36, job: 'hammer', end: 'hat', roam: [0.2, 0.8] },
    { x: 0.66, job: 'wave', end: 'none', down: 'rope', to: -0.42, flip: true, roam: [-0.55, -0.25] },
  ],
];

// Timeline, per letter, with no idle time between phases (keep in sync with
// the CSS vars --start, --build and --coat in redesign.css):
// bricks rise -> plaster coat down + paint coat up -> celebrate / come down.
const START_S = 0.4;
const STAGGER_S = 0.5;
const BUILD_S = 2.8;
const COAT_S = 2.6;
const letterDone = (index) => START_S + index * STAGGER_S + BUILD_S;
// Vehicles leave the moment the last letter's bricks are laid.
const FINISHING_AT_MS = letterDone(LETTERS.length - 1) * 1000;
// Walking pace (in em per second) when a worker steps off the letter, so
// every walk runs at the same speed whatever its length.
const WALK_EM_PER_S = 0.22;
const STEP_S = 0.22;
// Celebrate at least this long before roaming starts.
const CELEBRATE_MIN_S = 2.5;
// Descent lengths (keep in sync with the descent CSS): rope lands at 2.1s,
// ladder at 3.5s, then the measured walk aside.
const LAND_S = { rope: 2.1, ladder: 3.5 };

function idleAfterMs(node, index) {
  const letter = node.querySelectorAll('.rd-build__letter')[index];
  let end = CELEBRATE_MIN_S;
  letter?.querySelectorAll('.rd-build__crew').forEach((crew, k) => {
    const down = CREW[index][k].down;
    if (!LAND_S[down]) return;
    const walk = parseFloat(crew.style.getPropertyValue('--walk')) || 1.2;
    end = Math.max(end, LAND_S[down] + walk);
  });
  return (end + 0.1) * 1000;
}

function Worker({ job, end = 'cheer', flip = false, delay = 0 }) {
  return (
    <svg
      className={`rd-build__worker rd-build__worker--${job} rd-build__worker--end-${end}${flip ? ' is-flipped' : ''}`}
      style={{ '--wd': `${delay}s` }}
      viewBox="0 0 20 34"
      aria-hidden="true"
    >
      {/* legs */}
      <g className="rd-build__legs">
        <path className="rd-build__leg rd-build__leg--l" d="M8.4 21.5 7.2 32.6" />
        <path className="rd-build__leg rd-build__leg--r" d="M11.6 21.5 12.8 32.6" />
      </g>
      {/* boots */}
      <path d="M5.6 32.4h3.2M11.4 32.4h3.2" className="rd-build__boot" />
      {/* body + hi-vis vest */}
      <rect x="6.2" y="11.2" width="7.6" height="11" rx="2.2" className="rd-build__vest" />
      <path d="M6.4 17.2h7.2" className="rd-build__strip" />
      {/* back arm, rotates at the shoulder */}
      <g className="rd-build__back-arm">
        <path d="M7 13 4.6 19.6" className="rd-build__arm" />
      </g>
      {/* working arm, rotates at the shoulder */}
      <g className="rd-build__tool-arm">
        <path d="M13 13 16.4 18.6" className="rd-build__arm" />
        {job === 'hammer' && (
          <g className="rd-build__tool">
            <path d="M16.4 18.6 18.6 15.2" className="rd-build__handle" />
            <rect x="16.8" y="13.2" width="4" height="2.4" rx="0.6" transform="rotate(-33 18.8 14.4)" className="rd-build__metal" />
          </g>
        )}
        {job === 'trowel' && (
          <path d="M16.2 18.4l3.4 1.6-1.2 1.8z" className="rd-build__metal" />
        )}
        <g className="rd-build__roller">
          <path d="M16.4 18.6 18.8 13.8" className="rd-build__handle" />
          <rect x="16.4" y="10.6" width="5.2" height="3.4" rx="1.3" className="rd-build__roller-head" />
        </g>
        {job === 'wave' && <rect x="16.1" y="11.6" width="0.7" height="8" className="rd-build__handle" />}
        {job === 'wave' && <path d="M16.8 11.6h4.2l-1.2 1.6 1.2 1.6h-4.2z" className="rd-build__flag" />}
      </g>
      {/* brick on the shoulder for the carrier */}
      {job === 'carry' && <rect x="3.2" y="8.4" width="6.8" height="3" rx="0.5" className="rd-build__brick" />}
      {/* head + hard hat */}
      <circle cx="10" cy="8.2" r="3.1" className="rd-build__skin" />
      <g className="rd-build__hatg">
        <path d="M6.2 7.2a3.8 3.8 0 0 1 7.6 0z" className="rd-build__hat" />
        <path d="M5.4 7.3h9.2" className="rd-build__brim" />
      </g>
    </svg>
  );
}

function Crane() {
  return (
    <svg className="rd-build__crane" viewBox="0 0 420 330" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      {/* mast (lattice) */}
      <g className="rd-build__crane-steel">
        <path d="M296 330V52M316 330V52" />
        <path d="M296 330l20-22-20-22 20-22-20-22 20-22-20-22 20-22-20-22 20-22-20-22 20-22-20-22" className="rd-build__lattice" />
        {/* jib + counter-jib */}
        <path d="M18 52h380M18 64h278M316 64h82" />
        <path d="M18 64l22-12 22 12 22-12 22 12 22-12 22 12 22-12 22 12 22-12 22 12 22-12 22 12" className="rd-build__lattice" />
        {/* apex + ties */}
        <path d="M306 52V20M306 20 30 52M306 20l92 32" className="rd-build__tie" />
        {/* counterweight + cab */}
        <rect x="364" y="64" width="30" height="20" className="rd-build__weight" />
        <rect x="318" y="64" width="20" height="16" rx="2" className="rd-build__cab" />
      </g>
      {/* trolley, cable and load travel along the jib */}
      <g className="rd-build__trolley">
        <rect x="-9" y="64" width="18" height="7" rx="1.5" className="rd-build__weight" />
        <g className="rd-build__hang">
          <path d="M0 71v80" className="rd-build__cable" />
          <path d="M0 151l-14 10M0 151l14 10" className="rd-build__cable" />
          <rect x="-42" y="161" width="84" height="9" rx="1" className="rd-build__beam" />
        </g>
      </g>
      {/* little warning light on the apex */}
      <circle cx="306" cy="18" r="4" className="rd-build__beacon" />
    </svg>
  );
}

function Wheel({ cx, cy, r = 5.5 }) {
  return (
    <g className="rd-build__wheel">
      <circle cx={cx} cy={cy} r={r} className="rd-build__tyre" />
      <circle cx={cx} cy={cy} r={r * 0.45} className="rd-build__hub" />
      <path d={`M${cx - r * 0.45} ${cy}h${r * 0.9}`} className="rd-build__spoke" />
    </g>
  );
}

function MixerTruck() {
  return (
    <svg className="rd-build__vehicle rd-build__mixer" viewBox="0 0 110 56" aria-hidden="true">
      <rect x="6" y="38" width="96" height="6" rx="2" className="rd-build__chassis" />
      {/* drum (spins while driving and pouring) */}
      <g className="rd-build__drum">
        <ellipse cx="38" cy="25" rx="30" ry="15" className="rd-build__drum-body" />
        <path d="M20 13l10 24M34 10l10 30M48 11l9 26" className="rd-build__drum-stripe" />
      </g>
      <path d="M66 22l6-4 4 6" className="rd-build__chute" />
      {/* cab */}
      <path d="M76 18h16l10 12v10H76z" className="rd-build__cab-body" />
      <path d="M80 21h10l6 8H80z" className="rd-build__window" />
      <Wheel cx={20} cy={46} />
      <Wheel cx={36} cy={46} />
      <Wheel cx={88} cy={46} />
    </svg>
  );
}

function DumpTruck() {
  return (
    <svg className="rd-build__vehicle rd-build__dump" viewBox="0 0 110 56" aria-hidden="true">
      <rect x="6" y="38" width="96" height="6" rx="2" className="rd-build__chassis" />
      {/* tipping bed with a load of bricks */}
      <g className="rd-build__bed">
        <path d="M70 24 72 38H10L6 24z" className="rd-build__bed-body" />
        <path d="M14 24l6-7h8l4 3h10l5-4h8l6 8z" className="rd-build__bed-load" />
      </g>
      {/* cab, facing left */}
      <path d="M76 38V20h14l12 8v10z" className="rd-build__cab-body" />
      <path d="M90 22l9 6H90z" className="rd-build__window" />
      <Wheel cx={22} cy={46} />
      <Wheel cx={38} cy={46} />
      <Wheel cx={90} cy={46} />
    </svg>
  );
}

function Excavator() {
  return (
    <svg className="rd-build__vehicle rd-build__excavator" viewBox="0 0 110 64" aria-hidden="true">
      {/* tracks */}
      <rect x="8" y="48" width="58" height="12" rx="6" className="rd-build__track" />
      <circle cx="16" cy="54" r="3.4" className="rd-build__hub" />
      <circle cx="58" cy="54" r="3.4" className="rd-build__hub" />
      {/* body + cab */}
      <rect x="10" y="32" width="54" height="15" rx="3" className="rd-build__cab-body" />
      <path d="M16 32V18h18l6 14z" className="rd-build__cab-body" />
      <path d="M20 21h12l4 9H20z" className="rd-build__window" />
      {/* boom > stick > bucket, digging */}
      <g className="rd-build__boom">
        <path d="M58 36 80 14" className="rd-build__arm-steel" />
        <g className="rd-build__stick">
          <path d="M80 14 96 36" className="rd-build__arm-steel" />
          <g className="rd-build__bucket">
            <path d="M92 34h10l-2 10-10-2z" className="rd-build__bucket-body" />
          </g>
        </g>
      </g>
    </svg>
  );
}

function Forklift() {
  return (
    <svg className="rd-build__vehicle rd-build__forklift" viewBox="0 0 84 56" aria-hidden="true">
      {/* mast + forks with a pallet of bricks (lifts up and down) */}
      <path d="M58 8v36M64 8v36" className="rd-build__mast" />
      <g className="rd-build__forks">
        <path d="M64 40h16" className="rd-build__mast" />
        <rect x="64" y="34" width="16" height="4" className="rd-build__pallet" />
        <rect x="65" y="24" width="14" height="10" rx="1" className="rd-build__bed-load" />
        <path d="M65 29h14M72 24v5M68 29v5M76 29v5" className="rd-build__mortar" />
      </g>
      {/* body, overhead guard */}
      <path d="M10 44V30h14l6-14h20v28z" className="rd-build__cab-body" />
      <path d="M28 16h22v4H28z" className="rd-build__chassis" />
      <rect x="4" y="32" width="8" height="12" rx="2" className="rd-build__chassis" />
      <Wheel cx={20} cy={46} r={7} />
      <Wheel cx={48} cy={47} r={6} />
    </svg>
  );
}

function FlatbedTruck() {
  return (
    <svg className="rd-build__vehicle rd-build__flatbed" viewBox="0 0 130 56" aria-hidden="true">
      <rect x="6" y="36" width="118" height="6" rx="2" className="rd-build__chassis" />
      {/* steel beams on the bed */}
      <rect x="10" y="28" width="82" height="4" className="rd-build__beam" />
      <rect x="14" y="23" width="76" height="4" className="rd-build__beam" />
      <rect x="10" y="32" width="84" height="4" className="rd-build__chassis" />
      <path d="M30 22v14M70 22v14" className="rd-build__strap" />
      {/* cab */}
      <path d="M98 36V16h14l12 10v10z" className="rd-build__cab-body" />
      <path d="M112 18l9 8h-9z" className="rd-build__window" />
      <Wheel cx={22} cy={45} />
      <Wheel cx={38} cy={45} />
      <Wheel cx={110} cy={45} />
    </svg>
  );
}

function RoadRoller() {
  return (
    <svg className="rd-build__vehicle rd-build__roller" viewBox="0 0 100 56" aria-hidden="true">
      <path d="M20 40V26h34l6-8h14v22z" className="rd-build__cab-body" />
      <path d="M40 26V8h20v4H44v14" className="rd-build__chassis" />
      {/* big front drum */}
      <g className="rd-build__wheel">
        <circle cx="78" cy="40" r="13" className="rd-build__drum-body" />
        <path d="M68 34h20M68 46h20" className="rd-build__drum-stripe" />
      </g>
      <Wheel cx={26} cy={44} r={9} />
    </svg>
  );
}

function Bulldozer() {
  return (
    <svg className="rd-build__vehicle rd-build__dozer" viewBox="0 0 104 56" aria-hidden="true">
      <rect x="8" y="42" width="60" height="12" rx="6" className="rd-build__track" />
      <circle cx="16" cy="48" r="3.4" className="rd-build__hub" />
      <circle cx="60" cy="48" r="3.4" className="rd-build__hub" />
      <rect x="10" y="28" width="56" height="14" rx="3" className="rd-build__cab-body" />
      <path d="M20 28V12h22l6 16z" className="rd-build__cab-body" />
      <path d="M24 15h16l4 10H24z" className="rd-build__window" />
      {/* blade + pushed earth */}
      <g className="rd-build__blade">
        <path d="M66 36h14" className="rd-build__arm-steel" />
        <path d="M80 22q8 12 2 32h4q6-20-2-32z" className="rd-build__bucket-body" />
        <path d="M88 54q6-14 14-2v2z" className="rd-build__dirt" />
      </g>
    </svg>
  );
}

// Site traffic. Every vehicle only ever drives forward (the way it faces),
// makes 1-3 short stops at random spots, drives off, and comes back later on
// a new random route. `action` runs while it is stopped (tip, lift, blade).
const FLEET = [
  { key: 'mixer', dir: 1 },
  { key: 'dump', dir: -1, action: '.rd-build__bed', pose: 'rotate(-26deg)' },
  { key: 'excavator', dir: 1 },
  { key: 'forklift', dir: 1, action: '.rd-build__forks', pose: 'translateY(-38%)' },
  { key: 'flatbed', dir: -1 },
  { key: 'roller', dir: 1 },
  { key: 'dozer', dir: -1, action: '.rd-build__blade', pose: 'rotate(-8deg)' },
];

const rand = (min, max) => min + Math.random() * (max - min);

// A random forward route across the site, in % of the wordmark width.
function planRoute(dir) {
  const stops = [];
  const count = 1 + Math.floor(Math.random() * 3);
  for (let tries = 0; stops.length < count && tries < 40; tries += 1) {
    const at = rand(6, 88);
    if (stops.every((other) => Math.abs(other - at) > 14)) stops.push(at);
  }
  stops.sort((a, b) => (dir > 0 ? a - b : b - a));

  const speed = rand(7, 12); // % of the site width per second
  const points = [dir > 0 ? -9 : 101, ...stops, dir > 0 ? 101 : -9];
  const frames = [{ left: points[0], t: 0, dist: 0 }];
  const pauses = [];
  let t = 0;
  let dist = 0;
  for (let i = 1; i < points.length; i += 1) {
    const leg = Math.abs(points[i] - points[i - 1]);
    t += (leg / speed) * 1000;
    dist += leg;
    frames.push({ left: points[i], t, dist });
    if (i < points.length - 1) {
      const pause = rand(800, 1600);
      pauses.push({ start: t, duration: pause });
      t += pause;
      frames.push({ left: points[i], t, dist });
    }
  }
  return { frames, pauses, total: t, speed }; // speed in % per second
}

function driveFleet(root) {
  let alive = true;
  const timers = new Set();
  const sleep = (ms) =>
    new Promise((resolve) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        resolve();
      }, ms);
      timers.add(id);
    });
  // The run each vehicle is on right now (null while it waits off-site).
  const onSite = new Map();

  // Play one route: `frames` are linear keyframes ({ left, t, dist }).
  // `from` = null for a fresh run (fade in), or the opacity to fade out from.
  const playRoute = (drive, wheels, frames, total, from = null) => {
    const offsets = frames.map((frame) => (total ? frame.t / total : 1));
    const move = drive.animate(
      frames.map((frame, i) => ({ left: `${frame.left}%`, offset: offsets[i] })),
      { duration: total, easing: 'linear', fill: 'forwards' },
    );
    const edge = Math.min(0.2, 500 / total);
    const fade = drive.animate(
      from === null
        ? [{ opacity: 0 }, { opacity: 1, offset: edge }, { opacity: 1, offset: 1 - edge }, { opacity: 0 }]
        : [{ opacity: from }, { opacity: Math.max(from, 0.999), offset: Math.min(0.2, edge) }, { opacity: 1, offset: 1 - edge }, { opacity: 0 }],
      { duration: total, easing: 'linear', fill: 'forwards' },
    );
    const spins = [...wheels].map((wheel) =>
      wheel.animate(
        frames.map((frame, i) => ({ transform: `rotate(${frame.dist * 28}deg)`, offset: offsets[i] })),
        { duration: total, easing: 'linear', fill: 'forwards' },
      ),
    );
    return [move, fade, ...spins];
  };

  FLEET.forEach(async (vehicle, index) => {
    const drive = root.querySelector(`.rd-build__drive--${vehicle.key}`);
    if (!drive || !drive.animate) return;
    const wheels = drive.querySelectorAll('.rd-build__wheel');
    const actor = vehicle.action ? drive.querySelector(vehicle.action) : null;

    await sleep(index * 700 + rand(0, 1800));
    while (alive) {
      const route = planRoute(vehicle.dir);
      const anims = playRoute(drive, wheels, route.frames, route.total);
      const poses = actor
        ? route.pauses.map((pause) =>
            actor.animate(
              [
                { transform: 'none' },
                { transform: vehicle.pose, offset: 0.35 },
                { transform: vehicle.pose, offset: 0.65 },
                { transform: 'none' },
              ],
              { duration: pause.duration, delay: pause.start },
            ),
          )
        : [];
      const run = { vehicle, drive, wheels, route, anims, poses, done: null };
      run.done = anims[0].finished.catch(() => {});
      onSite.set(vehicle.key, run);
      await run.done;
      onSite.delete(vehicle.key);
      if (!alive) break;
      await sleep(rand(700, 4000));
    }
  });

  // Construction is complete: no new runs. A vehicle on site finishes the
  // stop it is in (if any), then drives straight off at its own unchanged
  // speed: no speeding up, no more stops.
  const leave = (run) => {
    const { route, anims, poses, drive, wheels } = run;
    const opacity = Number(window.getComputedStyle(drive).opacity) || 0;
    const t = Math.max(0, Math.min(route.total, Number(anims[0].currentTime) || 0));
    const { frames, speed } = route;
    // Position and wheel angle at time t (keyframes are linear).
    let left = frames[frames.length - 1].left;
    let dist = frames[frames.length - 1].dist;
    for (let i = 1; i < frames.length; i += 1) {
      if (t <= frames[i].t) {
        const span = frames[i].t - frames[i - 1].t;
        const k = span ? (t - frames[i - 1].t) / span : 1;
        left = frames[i - 1].left + (frames[i].left - frames[i - 1].left) * k;
        dist = frames[i - 1].dist + (frames[i].dist - frames[i - 1].dist) * k;
        break;
      }
    }
    const pause = route.pauses.find((p) => t >= p.start && t < p.start + p.duration);
    const wait = pause ? pause.start + pause.duration - t : 0;
    const exit = frames[frames.length - 1].left;
    const remaining = Math.abs(exit - left);
    const total = wait + (remaining / speed) * 1000;

    anims.forEach((animation) => animation.cancel());
    // Keep the pose that is playing now; drop stops that never happen.
    poses.forEach((animation) => {
      const { progress } = animation.effect.getComputedTiming();
      if (progress === null || pause === undefined) animation.cancel();
    });
    if (total <= 0) return;
    const exitFrames = [{ left, t: 0, dist }];
    if (wait > 0) exitFrames.push({ left, t: wait, dist });
    exitFrames.push({ left: exit, t: total, dist: dist + remaining });
    playRoute(drive, wheels, exitFrames, total, opacity);
  };

  return () => {
    alive = false;
    timers.forEach((id) => window.clearTimeout(id));
    onSite.forEach(leave);
    onSite.clear();
  };
}

// ---- After everything is done: each worker keeps living, at random ----
// Walks (always at the same pace) to random spots within its `roam`
// stretch, turns around, swings a hammer, waves, cheers, jumps, tips the
// hat... one move straight after another.
const ARM_REST = 'rotate(0deg)';
const GESTURES = [
  // hammering
  (w) => [[w.arm, ['rotate(-60deg)', 'rotate(18deg)', 'rotate(-60deg)'], 520, 3]],
  // waving
  (w) => [[w.arm, ['rotate(-115deg)', 'rotate(-165deg)', 'rotate(-115deg)'], 420, 3]],
  // cheering with both arms and a little bounce
  (w) => [
    [w.arm, ['rotate(-120deg)', 'rotate(-165deg)', 'rotate(-120deg)'], 400, 3],
    [w.back, ['rotate(130deg)', 'rotate(175deg)', 'rotate(130deg)'], 400, 3],
    [w.svg, [`${w.face()} translateY(0)`, `${w.face()} translateY(-8%)`, `${w.face()} translateY(0)`], 400, 3],
  ],
  // jump
  (w) => [
    [w.svg, [`${w.face()} translateY(0)`, `${w.face()} translateY(-34%)`, `${w.face()} translateY(0)`], 560, 2],
    [w.arm, ['rotate(-150deg)', 'rotate(-150deg)'], 1120, 1],
    [w.back, ['rotate(160deg)', 'rotate(160deg)'], 1120, 1],
  ],
  // tip the hat
  (w) => [
    [w.arm, [ARM_REST, 'rotate(-150deg)', 'rotate(-150deg)', ARM_REST], 1400, 1],
    [w.hat, ['none', 'translateY(-3.5px) rotate(-18deg)', 'translateY(-3.5px) rotate(-18deg)', 'none'], 1400, 1],
  ],
  // stretch both arms up
  (w) => [
    [w.arm, [ARM_REST, 'rotate(-160deg)', 'rotate(-160deg)', ARM_REST], 1300, 1],
    [w.back, [ARM_REST, 'rotate(165deg)', 'rotate(165deg)', ARM_REST], 1300, 1],
  ],
  // thumbs up / point
  (w) => [[w.arm, [ARM_REST, 'rotate(-95deg)', 'rotate(-95deg)', ARM_REST], 1200, 1]],
];

function roamLetter(letter) {
  let alive = true;
  const timers = new Set();
  const running = new Set();
  const sleep = (ms) =>
    new Promise((resolve) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        resolve();
      }, ms);
      timers.add(id);
    });
  const play = (el, frames, duration, iterations = 1) => {
    if (!el || !el.animate) return Promise.resolve();
    const animation = el.animate(
      frames.map((transform) => ({ transform })),
      { duration, iterations, easing: 'linear' },
    );
    running.add(animation);
    return animation.finished.catch(() => {}).finally(() => running.delete(animation));
  };

  const em = parseFloat(window.getComputedStyle(letter).fontSize) || 16;
  const index = Number(letter.style.getPropertyValue('--i'));
  letter.querySelectorAll('.rd-build__crew').forEach(async (crew, k) => {
    const member = CREW[index]?.[k];
    if (!member || !member.roam) return;
    const svg = crew.querySelector('.rd-build__worker');
    let facing = member.flip ? -1 : 1;
    let at = member.to ?? member.x;
    const w = {
      svg,
      arm: crew.querySelector('.rd-build__tool-arm'),
      back: crew.querySelector('.rd-build__back-arm'),
      hat: crew.querySelector('.rd-build__hatg'),
      legs: crew.querySelectorAll('.rd-build__leg'),
      face: () => `scaleX(${facing})`,
    };
    const turn = (dir) => {
      facing = dir;
      svg.style.setProperty('--flip', dir);
    };
    crew.style.left = `${at * 100}%`;

    await sleep(rand(0, 500));
    while (alive) {
      const [lo, hi] = member.roam;
      if (Math.random() < 0.5 && hi - lo > 0.1) {
        // walk somewhere else in range, at the shared walking pace
        let target = at;
        for (let tries = 0; Math.abs(target - at) < 0.08 && tries < 20; tries += 1) target = rand(lo, hi);
        const dist = Math.abs(target - at);
        const duration = Math.max(250, ((dist * letter.offsetWidth) / em / WALK_EM_PER_S) * 1000);
        turn(target > at ? 1 : -1);
        const steps = Math.max(2, Math.round(duration / (STEP_S * 1000) / 2) * 2);
        const step = duration / steps;
        const legs = [...w.legs].map((leg, n) =>
          play(leg, n ? ['rotate(16deg)', 'rotate(-16deg)', 'rotate(16deg)'] : ['rotate(-16deg)', 'rotate(16deg)', 'rotate(-16deg)'], step * 2, steps / 2),
        );
        const move = crew.animate(
          [{ left: `${at * 100}%` }, { left: `${target * 100}%` }],
          { duration, easing: 'linear', fill: 'forwards' },
        );
        running.add(move);
        await move.finished.catch(() => {});
        running.delete(move);
        at = target;
        crew.style.left = `${at * 100}%`;
        move.cancel();
        await Promise.all(legs);
      } else if (Math.random() < 0.2) {
        // look the other way
        turn(-facing);
        await sleep(rand(250, 500));
      } else {
        const gesture = GESTURES[Math.floor(Math.random() * GESTURES.length)](w);
        await Promise.all(gesture.map(([el, frames, duration, n]) => play(el, frames, duration, n)));
      }
      if (!alive) break;
      await sleep(rand(120, 420));
    }
  });

  return () => {
    alive = false;
    timers.forEach((id) => window.clearTimeout(id));
    running.forEach((animation) => animation.cancel());
  };
}

const STATE_CLASSES = {
  static: 'rd-build--static',
  armed: 'rd-build--armed',
  building: 'rd-build--building',
  finishing: 'rd-build--building rd-build--finishing',
};

export default function BuildWordmark() {
  const ref = useRef(null);
  const [state, setState] = useState('static'); // static | armed | building | finishing
  // Per-letter phase: 0 = bricks, 1 = finishing (plaster + paint), 2 = finale,
  // 3 = idle (workers roam at random).
  const [phases, setPhases] = useState(() => LETTERS.map(() => 0));

  useEffect(() => {
    const node = ref.current;
    if (!node || !('IntersectionObserver' in window)) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    setState('armed');
    const timers = [];
    const later = (ms, fn) => timers.push(window.setTimeout(fn, ms));
    const setPhase = (index, phase) =>
      setPhases((prev) => prev.map((value, i) => (i === index ? phase : value)));

    // Step-aside walks: duration from the real distance, so the pace is equal.
    const measureWalks = () => {
      const em = parseFloat(window.getComputedStyle(node).fontSize) || 16;
      node.querySelectorAll('.rd-build__crew--rope, .rd-build__crew--ladder').forEach((crew) => {
        const letter = crew.closest('.rd-build__letter');
        const x = parseFloat(crew.style.getPropertyValue('--x'));
        const to = parseFloat(crew.style.getPropertyValue('--to'));
        const distEm = (Math.abs(to - x) * letter.offsetWidth) / em;
        const walk = Math.max(0.2, distEm / WALK_EM_PER_S);
        const steps = Math.max(2, Math.round(walk / STEP_S / 2) * 2);
        crew.style.setProperty('--walk', `${walk.toFixed(2)}s`);
        crew.style.setProperty('--walk-step', `${(walk / steps).toFixed(3)}s`);
        crew.style.setProperty('--steps', steps);
      });
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          measureWalks();
          setState('building');
          later(FINISHING_AT_MS, () => setState('finishing'));
          LETTERS.forEach((_, index) => {
            const done = letterDone(index) * 1000;
            later(done, () => setPhase(index, 1));
            const finale = done + COAT_S * 2 * 1000;
            later(finale, () => setPhase(index, 2));
            later(finale + idleAfterMs(node, index), () => setPhase(index, 3));
          });
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Site traffic runs only while the bricks are going up; when construction
  // is complete the vehicles hurry off the site and don't come back.
  const traffic = state === 'building';
  useEffect(() => {
    if (!traffic || !ref.current) return undefined;
    return driveFleet(ref.current);
  }, [traffic]);

  // Start each letter's roaming crew when it reaches the idle phase.
  const roaming = useRef(new Map());
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.querySelectorAll('.rd-build__letter').forEach((letter, index) => {
      if (phases[index] >= 3 && !roaming.current.has(index)) {
        roaming.current.set(index, roamLetter(letter));
      }
    });
  }, [phases]);
  useEffect(() => {
    const active = roaming.current;
    return () => {
      active.forEach((stop) => stop());
      active.clear();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`rd-footer__wordmark rd-build ${STATE_CLASSES[state]}`}
      aria-hidden="true"
    >
      <Crane />
      {LETTERS.map((letter, index) => (
        <span
          className={`rd-build__letter${phases[index] >= 1 ? ' is-finishing' : ''}${phases[index] >= 2 ? ' is-finale' : ''}${phases[index] >= 3 ? ' is-idle' : ''}`}
          style={{ '--i': index }}
          key={letter}
        >
          <span className="rd-build__wall">{letter}</span>
          <span className="rd-build__plaster">{letter}</span>
          <span className="rd-build__finish">{letter}</span>
          <span className="rd-build__scaffold" />
          <span className="rd-build__rider">
            <span className="rd-build__plank" />
            {CREW[index].map((member, k) =>
              member.down ? (
                <span
                  className={`rd-build__gear rd-build__gear--${member.down}`}
                  style={{ '--x': member.x }}
                  key={`gear-${k}`}
                />
              ) : null,
            )}
            {CREW[index].map((member, k) => (
              <span
                className={`rd-build__crew rd-build__crew--${k}${member.down ? ` rd-build__crew--${member.down}` : ''}`}
                style={{ '--x': member.x, '--to': member.to ?? member.x }}
                key={k}
              >
                <Worker job={member.job} end={member.end} flip={member.flip} delay={(index * 2 + k) * 0.09} />
              </span>
            ))}
          </span>
        </span>
      ))}
      <span className="rd-build__ground" />
      <span className="rd-build__site">
        <span className="rd-build__drive rd-build__drive--excavator">
          <Excavator />
        </span>
        <span className="rd-build__drive rd-build__drive--mixer">
          <MixerTruck />
        </span>
        <span className="rd-build__drive rd-build__drive--dump">
          <DumpTruck />
        </span>
        <span className="rd-build__drive rd-build__drive--forklift">
          <Forklift />
        </span>
        <span className="rd-build__drive rd-build__drive--flatbed">
          <FlatbedTruck />
        </span>
        <span className="rd-build__drive rd-build__drive--roller">
          <RoadRoller />
        </span>
        <span className="rd-build__drive rd-build__drive--dozer">
          <Bulldozer />
        </span>
        <span className="rd-build__walker">
          <Worker job="carry" />
        </span>
        <span className="rd-build__walker rd-build__walker--2">
          <Worker job="carry" flip />
        </span>
      </span>
    </div>
  );
}

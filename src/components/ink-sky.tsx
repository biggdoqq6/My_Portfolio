import type { RefObject } from "react";

const { sin, cos, max, abs, PI } = Math;

// Limit SVG precision so server and browser math produce identical first frames.
const point = (x: number, y: number) => `${x.toFixed(2)} ${y.toFixed(2)}`;

// Phase along the flight path, elevation, span and wing-beat offset.
const birds = [
  [2.54, 3, 1.05, 1.9],
  [2.74, -31, .72, .1],
  [2.25, 36, .63, 2.8],
  [2.88, 23, .5, 4.4],
  [2.08, -5, .44, 1.1],
  [-.27, 5, .76, 5.1],
  [-.58, -14, .50, .3],
  [-.11, 33, .44, 3.8],
  [1.14, -43, .46, 2.2],
  [1.32, -61, .39, 5.6],
];

function wing(sign: number, beat: number, effort: number, turn: number) {
  // The wrist leads the flexible tips. Fold the inside wing during a bank.
  const span = sign * (1 - max(0, sign * turn) * .42);
  const elbow = -4.2 - effort * 5.2 * sin(beat);
  const tip = elbow - 1.9 - effort * 7 * sin(beat - .88);
  const reach = (21 - abs(tip) * .22) * span;
  return `M0 0 Q${point(5 * span, elbow - .8)} ${point(10 * span, elbow)}`
    + `Q${point(15 * span, elbow - .65)} ${point(reach, tip)}`
    + `Q${point(15 * span, elbow + .22)} ${point(10 * span, elbow + 1.95)}`
    + `Q${point(4 * span, elbow + 2.4)} 0 2Z`;
}

function pose(i: number, t: number) {
  const [phase, height, span, offset] = birds[i];
  const angle = phase + t * (i < 5 ? .255 : i < 8 ? .231 : .337);
  const depth = sin(angle);
  const turn = cos(angle);
  const beat = t * (12.7 + offset * .63) + offset;
  const effort = Math.min(1, max(0, sin(t * 1.47 + offset) * 1.9 + .22));
  const x = 305 + (278 + height * .4) * turn + 20 * sin(.54 * t + offset);
  const y = 142 + height + 46 * depth + 21 * sin(2 * angle + .42)
    + 9 * cos(.72 * t + offset) + 1.05 * effort * sin(beat - 1.2);
  const bank = 19 * turn + 8 * cos(.72 * t + offset);
  const scale = span * (1.23 + .27 * depth);
  const tail = 4.4 * depth;
  return {
    transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${bank.toFixed(2)}) scale(${scale.toFixed(3)})`,
    d: wing(-1, beat, effort, turn) + wing(1, beat, effort, turn)
      + `M-2 .5 Q0 -2 2 .5 L${point(tail + 1.6, 5)} L${point(tail, 4)} L${point(tail - 1.6, 5)}Z`,
  };
}

export function InkSky({ svgRef }: { svgRef: RefObject<SVGSVGElement | null> }) {
  return (
    <span className="ink-sky" aria-hidden="true">
      <span className="sun-track">
        <span className="ink-sun" />
      </span>
      <span className="ridge distant-peaks" />
      <span className="valley-mist high-mist" />
      <span className="ridge pine-ridges" />
      <span className="valley-mist low-mist" />
      <span className="ridge pine-woods" />
      <svg ref={svgRef} className="portrait-birds" viewBox="0 0 600 600">
        {birds.map((_, index) => <path key={index} {...pose(index, 0)} />)}
      </svg>
    </span>
  );
}

// The sun follows the viewer's clock within the bounds of the composition.
export function startSky(root: HTMLElement, svg: SVGSVGElement) {
  const paths = svg.querySelectorAll("path");
  let elapsed = 0, previous = 0, frame = 0, timer = 0;

  function light() {
    const now = new Date();
    const phase = (now.getHours() + now.getMinutes() / 60 - 12) * PI / 12;
    const daylight = (1 + cos(phase)) / 2;
    root.style.setProperty("--sun-x", `${sin(phase) * 10}%`);
    root.style.setProperty("--sun-y", `${12 - 21 * daylight}%`);
    root.style.setProperty("--sun-tone", `${9 + daylight * 12}`);
    root.style.setProperty("--sun-glow", `${.21 + daylight * .19}`);
  }

  function fly(time: number) {
    frame = requestAnimationFrame(fly);
    if (time - previous < 1000 / 32) return;
    if (previous) elapsed += Math.min(time - previous, 85) / 1000;
    previous = time;
    paths.forEach((path, i) => {
      const bird = pose(i, elapsed);
      path.setAttribute("transform", bird.transform);
      path.setAttribute("d", bird.d);
    });
  }

  function stop() {
    cancelAnimationFrame(frame);
    window.clearInterval(timer);
    previous = frame = timer = 0;
  }

  light();
  return {
    stop,
    play(playing: boolean) {
      if (!playing) return stop();
      if (frame) return;
      light();
      timer = window.setInterval(light, 60000);
      frame = requestAnimationFrame(fly);
    },
  };
}

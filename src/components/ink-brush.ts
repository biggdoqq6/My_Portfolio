const side = 320;
const cells = side * side;
const lifetime = 1050;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const u = clamp(v);
  return u * u * (3 - 2 * u);
};

// A repeatable, multi-scale grain gives the advancing edge a wet-paper texture.
// Only the opacity and highlight are low resolution. The two portraits stay sharp.
function makeField() {
  let seed = 93;
  const grid = Float32Array.from({ length: 65536 }, () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647 - .5;
  });
  function noise(x: number, y: number) {
    const i = Math.floor(x), j = Math.floor(y);
    const u = smooth(x - i), v = smooth(y - j);
    const index = (j & 255) * 256 + (i & 255);
    const a = grid[index], b = grid[(index + 1) & 65535];
    const c = grid[(index + 256) & 65535], d = grid[(index + 257) & 65535];
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
  }
  const grain = new Float32Array(cells);
  const sweep = new Float32Array(cells);
  for (let i = 0; i < cells; i++) {
    const x = i % side, y = Math.floor(i / side);
    let a = x / 18, b = y / 18, weight = .88, n = 0;
    for (let j = 0; j < 5; j++) {
      n += noise(a, b) * weight;
      const prev = a;
      a = prev * 1.69 + b * 1.29 + 8;
      b = b * 1.69 - prev * 1.29 + 3;
      weight *= .58;
    }
    grain[i] = n;
    sweep[i] = .15 + .64 * (1 - y / side) + .09 * x / side + n * .095 + .095 * noise(x / 68, y / 68);
  }
  return { grain, sweep };
}

function buffer(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  return context;
}

function portrait(image: HTMLImageElement, ink: boolean, size: number) {
  const ctx = buffer(size);
  ctx.scale(size / 600, size / 600);
  const width = 566 * image.naturalWidth / image.naturalHeight;
  // The cutouts have different transparent margins. Align their gaze.
  ctx.drawImage(image, (ink ? 294 : 281) - width / 2, 17, width, 566);
  const fade = ctx.createLinearGradient(0, ink ? 561 : 495, 0, ink ? 584 : 580);
  fade.addColorStop(0, "#000");
  fade.addColorStop(.5, "#000a");
  fade.addColorStop(1, "#0000");
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 600, 600);
  return ctx.canvas;
}

type Point = { x: number; y: number; time: number };

export function createBrush(canvas: HTMLCanvasElement, photo: HTMLImageElement, ink: HTMLImageElement) {
  const size = Math.min(1200, Math.max(720, Math.ceil(canvas.clientWidth * 2)));
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const base = portrait(photo, false, size);
  const painting = portrait(ink, true, size);
  const layer = buffer(size);
  const mask = buffer(side), glow = buffer(side);
  const alpha = mask.createImageData(side, side);
  const light = glow.createImageData(side, side);
  const { grain, sweep } = makeField();
  const pressure = new Float32Array(cells);
  let previous: Point | undefined;
  let expires = 0;

  function dab(u: number, v: number, width: number, time: number) {
    const x = u * side, y = v * side;
    const radius = side * Math.min(.21, 93 / width);
    // Join fast pointer samples without bridging gaps after a pause or exit.
    const start = previous && time - previous.time < 145 ? previous : { x, y };
    const vx = x - start.x, vy = y - start.y;
    const lengthSq = vx * vx + vy * vy;
    const left = Math.max(0, Math.floor(Math.min(start.x, x) - radius));
    const top = Math.max(0, Math.floor(Math.min(start.y, y) - radius));
    const right = Math.min(side, Math.ceil(Math.max(start.x, x) + radius));
    const bottom = Math.min(side, Math.ceil(Math.max(start.y, y) + radius));
    for (let j = top; j < bottom; j++) {
      for (let i = left; i < right; i++) {
        const dx = i - start.x, dy = j - start.y;
        const t = lengthSq ? clamp((dx * vx + dy * vy) / lengthSq) : 0;
        const q = ((dx - vx * t) ** 2 + (dy - vy * t) ** 2) / (radius * radius);
        if (q >= 1) continue;
        const index = j * side + i;
        pressure[index] = Math.max(pressure[index], time + lifetime * (1 - q));
      }
    }
    previous = { x, y, time };
    expires = time + lifetime + 40;
  }

  const draw = (time: number, amount: number) => {
    const moving = amount > 0 && amount < 1;
    const brushing = time < expires;
    for (let i = 0; i < cells; i++) {
      const stripe = moving ? (amount - sweep[i]) * 5 : amount - .5;
      const fill = clamp(stripe * 8 + .5);
      const trail = brushing ? (pressure[i] - time) / lifetime - .35 + grain[i] * .29 : -1;
      const reveal = smooth(.5 + trail * 6);
      const edge = Math.min(Math.abs(stripe), Math.abs(trail));
      const j = i * 4;
      alpha.data[j + 3] = 255 * (fill + (1 - 2 * fill) * reveal);
      if (edge > .24) {
        light.data[j + 3] = 0;
        continue;
      }
      const core = 1 - smooth(edge * 18);
      const haze = 1 - smooth(edge * 4.25);
      light.data[j] = 255;
      light.data[j + 1] = 138 + core * 104;
      light.data[j + 2] = 48 + core * 115;
      light.data[j + 3] = core * 222 + haze * haze * 95;
    }
    mask.putImageData(alpha, 0, 0);
    glow.putImageData(light, 0, 0);

    // Complementary masks keep the cutout transparent, including along the robe.
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(base, 0, 0);
    ctx.globalCompositeOperation = "destination-out";
    ctx.drawImage(mask.canvas, 0, 0, size, size);
    layer.globalCompositeOperation = "copy";
    layer.drawImage(painting, 0, 0);
    layer.globalCompositeOperation = "destination-in";
    layer.drawImage(mask.canvas, 0, 0, size, size);
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(layer.canvas, 0, 0);
    ctx.globalCompositeOperation = "source-atop";
    ctx.drawImage(glow.canvas, 0, 0, size, size);
  };

  return {
    draw,
    dab,
    active: (time: number) => time < expires,
    lift() { previous = undefined; },
    reset() {
      previous = undefined;
      expires = 0;
      pressure.fill(0);
    },
  };
}

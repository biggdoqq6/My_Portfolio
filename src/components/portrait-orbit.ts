import { fragmentSource, vertexSource } from "./orbit-shaders";

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  if (!program) return null;

  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
}

export function createOrbit(canvas: HTMLCanvasElement, portrait: HTMLElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return;
  const program = createProgram(gl);
  if (!program) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const time = gl.getUniformLocation(program, "time");
  const tilt = gl.getUniformLocation(program, "tilt");
  const shape = gl.getUniformLocation(program, "shape");
  const segments = gl.getUniformLocation(program, "segments");
  let elapsed = 0;
  let frame = 0;
  let previous = 0;
  let x = 0;
  let y = 0;
  const angle = (axis: string) => parseFloat(portrait.style.getPropertyValue(axis)) || 0;

  const render = () => {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(time, elapsed);
    gl.uniform2f(tilt, x, y);
    for (let index = 0; index < 4; index++) {
      const columns = index === 0 ? 180 : 48;
      const rows = index === 0 ? 56 : 24;
      gl.uniform1i(shape, index);
      gl.uniform2f(segments, columns, rows);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (columns + 1), rows);
    }
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - previous < 1000 / 60 - 1) return;
    const delta = Math.min(0.05, (now - previous) / 1000);
    previous = now;
    elapsed += delta;
    // Reuse the pointer tilt sampled for the portrait, without layout reads.
    const response = 1 - Math.exp(-6 * delta);
    x += (angle("--tilt-y") / 4 - x) * response;
    y += (angle("--tilt-x") / 4 - y) * response;
    render();
  };

  const resize = new ResizeObserver(([entry]) => {
    const width = Math.round(entry.contentRect.width * Math.min(devicePixelRatio, 2));
    if (!width) return;
    canvas.width = canvas.height = Math.min(1280, width);
    gl.viewport(0, 0, canvas.width, canvas.height);
    render();
    canvas.dataset.ready = "true";
  });
  resize.observe(canvas);

  return {
    play(playing: boolean) {
      cancelAnimationFrame(frame);
      if (playing) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    },
    destroy() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      gl.deleteProgram(program);
      delete canvas.dataset.ready;
    },
  };
}

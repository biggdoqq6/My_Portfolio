import { startSky } from "./ink-sky";
import { createBrush } from "./ink-brush";

export function mountInkPortrait(
  root: HTMLButtonElement,
  photo: HTMLImageElement,
  ink: HTMLImageElement,
  canvas: HTMLCanvasElement,
  birds: SVGSVGElement,
) {
  const sky = startSky(root, birds);
  const controller = new AbortController();
  const { signal } = controller;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let brush: ReturnType<typeof createBrush> | undefined;
  let visible = false;
  let ready = false;
  let frame = 0;
  let amount = 0, from = 0, to = 0, start = 0, duration = 0;

  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(render);
  }

  // The browser draws the original images at rest. Only composite the canvas
  // during a dissolve or while the brush stroke is drying.
  function render(now: number) {
    frame = 0;
    const t = duration ? Math.max(0, Math.min(1, (now - start) / duration)) : 1;
    const eased = .22 * t + .78 * t * t * (3 - 2 * t);
    amount = t === 1 ? to : from + (to - from) * eased;
    if (brush && (brush.active(now) || (amount > 0 && amount < 1))) {
      brush.draw(now, amount);
      root.dataset.view = "painting";
    } else {
      root.dataset.view = amount === 1 ? "ink" : "photo";
    }
    if (t < 1 || brush?.active(now)) schedule();
  }

  function reveal(showInk: boolean, speed = 880, delay = 0) {
    brush?.reset();
    from = amount;
    to = Number(showInk);
    duration = reduced.matches || !brush ? 0 : speed * Math.abs(to - from);
    start = performance.now() + delay;
    root.setAttribute("aria-pressed", String(showInk));
    schedule();
  }

  function leave() {
    brush?.lift();
    root.style.removeProperty("--dx");
    root.style.removeProperty("--dy");
  }

  function move(event: PointerEvent) {
    if (!brush || reduced.matches || !visible || event.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return leave();
    root.style.setProperty("--dx", `${(x - .5) * 16}px`);
    root.style.setProperty("--dy", `${(y - .5) * 15}px`);
    brush.dab(x, y, rect.width, performance.now());
    schedule();
  }

  function updatePlayback() {
    const active = visible && !document.hidden;
    sky.play(active && !reduced.matches);
    root.dataset.playing = String(active && !reduced.matches);
    if (!active || reduced.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      leave();
      brush?.reset();
      duration = 0;
    }
    if (ready && active) schedule();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  });
  observer.observe(root);
  document.addEventListener("visibilitychange", updatePlayback, { signal });
  reduced.addEventListener("change", updatePlayback, { signal });

  Promise.allSettled([photo.decode(), ink.decode()]).then(([original, illustration]) => {
    if (signal.aborted) return;
    if (original.status === "rejected" || illustration.status === "rejected") {
      root.dataset.view = original.status === "fulfilled" ? "photo" : "ink";
      return;
    }
    try {
      brush = createBrush(canvas, photo, ink);
    } catch {
      // Direct image switching still works when Canvas 2D is unavailable.
    }
    ready = true;
    root.disabled = false;
    root.addEventListener("pointerenter", move, { signal });
    root.addEventListener("pointermove", move, { signal });
    root.addEventListener("pointerleave", leave, { signal });
    root.addEventListener("pointercancel", leave, { signal });
    root.addEventListener("click", (event) => {
      if (event.pointerType === "mouse" && event.detail && brush && !reduced.matches) {
        move(event);
      } else {
        reveal(!to);
      }
    }, { signal });
    root.addEventListener("blur", () => { if (to) reveal(false); }, { signal });

    amount = reduced.matches || !brush ? 0 : 1;
    reveal(false, 1810, 290);
  });

  return () => {
    sky.stop();
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    leave();
  };
}

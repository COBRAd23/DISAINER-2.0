import { useEffect, useRef } from "react";
import { coverRect } from "@/lib/hero-ink";
import { reelFrame, reelProgress, screenOrigin, subte } from "@/lib/reel-scroll";
import { useInkReveal } from "@/lib/use-ink-reveal";

// La tinta del reel: un poco más grande que la del footer porque el cartel arranca a pantalla completa.
const reelInk = { gridWidth: 130, dyeScale: 2, radius: 0.055, inkRadius: 0.036 };

const hiddenInk = "inset(0 100% 0 0)";
/** Tope de resolución del canvas de color (px a lo ancho), para no gastar de más en pantallas 4K. */
const maxCanvasW = 2560;

const pct = (v: number) => `${(v * 100).toFixed(4)}%`;

/**
 * Reel de trabajos entre Servicios y Trabajos destacados: un cartel en el subte.
 *
 * Con el scroll:
 *  - La sección es más alta que la pantalla y adentro hay un escenario fijo (sticky).
 *  - Al entrar, el video ocupa toda la pantalla. Mientras se baja, la cámara se aleja y se descubre
 *    que el video es un cartel en la pared del subte. Después queda quieto un rato y la sección se va.
 *
 * El cartel (tres capas, igual que antes):
 *  1) El video en escala de grises.
 *  2) El beige del sitio "multiplicado" encima: duotono beige + tinta.
 *  3) Un canvas con los colores reales del mismo video, que solo se ve donde pasa la tinta (mouse o dedo).
 *
 * Fuera de pantalla el video se pausa. Con "reducir movimiento" no hay recorrido: se ve el subte
 * quieto, con el video pausado y sin tinta.
 */
export function ReelSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useInkReveal(canvasRef, reelInk, { touch: true });

  // El alejamiento con el scroll
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const scene = sceneRef.current;
    if (!section || !stage || !scene) return;
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    const update = () => {
      raf = 0;
      const viewW = stage.clientWidth;
      const viewH = stage.clientHeight;
      if (!viewW || !viewH) return;
      const box = section.getBoundingClientRect();
      const p = reduced ? 1 : reelProgress(box.top, box.height, viewH);
      const frame = reelFrame(p, viewW, viewH);
      scene.style.width = `${frame.scene.w}px`;
      scene.style.height = `${frame.scene.h}px`;
      scene.style.transform = `translate(-50%, -50%) translate(${frame.x}px, ${frame.y}px) scale(${frame.scale})`;
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  // El video y la capa de color
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!section || !video || !canvas) return;
    // React no siempre escribe "muted" en el HTML del servidor, y sin él iOS no reproduce solo.
    video.muted = true;
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      video.removeAttribute("autoplay");
      video.pause();
      return;
    }
    // El contexto del canvas se pide recién cuando aparece la tinta por primera vez.
    let ctx: CanvasRenderingContext2D | null | undefined;

    // El canvas solo dibuja mientras haya tinta a la vista (si no, no gasta nada).
    const inkVisible = () => {
      const clip = canvas.style.clipPath;
      return clip !== "" && clip !== hiddenInk;
    };
    const draw = () => {
      if (!video.videoWidth || video.readyState < 2) return;
      if (ctx === undefined) ctx = canvas.getContext("2d");
      if (!ctx) return;
      // El cartel puede estar agrandado con el scroll: la resolución sigue al tamaño en pantalla.
      const onScreen = canvas.getBoundingClientRect().width || canvas.clientWidth;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.round(Math.min(onScreen * ratio, maxCanvasW));
      const h = Math.round((w * canvas.clientHeight) / (canvas.clientWidth || 1));
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const r = coverRect(video.videoWidth, video.videoHeight, w, h, { x: 0.5, y: 0.5 });
      ctx.drawImage(video, r.dx, r.dy, r.dw, r.dh);
    };

    let visible = false;
    let raf = 0;
    let lastDrawn = -1;
    const loop = () => {
      raf = 0;
      if (!visible) return;
      // Solo redibuja si cambió el cuadro del video (o si la tinta recién apareció).
      if (inkVisible() && video.currentTime !== lastDrawn) {
        draw();
        lastDrawn = video.currentTime;
      } else if (!inkVisible()) {
        lastDrawn = -1;
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      // Si el navegador no deja reproducir solo, queda el póster: no es un error.
      const playing = video.play() as Promise<void> | undefined;
      playing?.catch(() => {});
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      video.pause();
      cancelAnimationFrame(raf);
      raf = 0;
    };

    if (typeof IntersectionObserver !== "function") {
      visible = true;
      start();
      return stop;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        if (visible) start();
        else stop();
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      stop();
    };
  }, []);

  const s = subte.screen;
  return (
    <section ref={sectionRef} className="reel-band">
      <div ref={stageRef} className="reel-stage">
        <div
          ref={sceneRef}
          className="reel-scene"
          role="img"
          aria-label="Reel de trabajos de DISAINER en un cartel del subte: Hierro Negro, DAAB, Alés, Laurel, Wonder, Que Sea Masa, Nico Saya, El Nuevo Mucamo y Kamala"
          style={{ transformOrigin: `${pct(screenOrigin.x)} ${pct(screenOrigin.y)}` }}
        >
          <img
            className="reel-subte"
            src="/video/subte-lejos.webp"
            srcSet="/video/subte-lejos-m.webp 1920w, /video/subte-lejos.webp 3840w"
            sizes="(max-aspect-ratio: 16/9) calc(100svh * 16 / 9), 100vw"
            alt=""
            width={subte.width}
            height={subte.height}
            decoding="async"
            loading="lazy"
          />
          <div
            className="reel-screen"
            style={{
              left: pct(s.x / subte.width),
              top: pct(s.y / subte.height),
              width: pct(s.w / subte.width),
              height: pct(s.h / subte.height),
            }}
          >
            <video
              ref={videoRef}
              className="reel-video"
              poster="/video/reel-poster.jpg"
              muted
              loop
              playsInline
              autoPlay
              preload="metadata"
              aria-hidden="true"
              tabIndex={-1}
              disablePictureInPicture
            >
              <source src="/video/reel-720.mp4" type="video/mp4" media="(max-width: 900px)" />
              <source src="/video/reel-1080.mp4" type="video/mp4" />
            </video>
            <div className="reel-tint" aria-hidden="true" />
            <canvas ref={canvasRef} className="reel-color" aria-hidden="true" />
            <div className="reel-glass" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ReelSection } from "@/components/site/reel";

const media = (query: string, matches: Record<string, boolean>) => ({
  matches: matches[query] ?? false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
});

let play: ReturnType<typeof vi.fn>;
let pause: ReturnType<typeof vi.fn>;

beforeEach(() => {
  play = vi.fn(() => Promise.resolve());
  pause = vi.fn();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("reel de trabajos", () => {
  it("es un video mudo, en loop y en línea, con versión liviana para pantallas chicas", () => {
    const { container } = render(<ReelSection />);
    const video = container.querySelector("video.reel-video") as HTMLVideoElement;
    expect(video).not.toBeNull();
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.hasAttribute("playsinline")).toBe(true);
    expect(video.getAttribute("poster")).toBe("/video/reel-poster.jpg");
    const sources = Array.from(video.querySelectorAll("source"));
    expect(sources.map((s) => s.getAttribute("src"))).toEqual([
      "/video/reel-720.mp4",
      "/video/reel-1080.mp4",
    ]);
    expect(sources[0]?.getAttribute("media")).toBe("(max-width: 900px)");
  });

  it("el video es un cartel del subte: foto, y en el hueco el duotono y la capa de color tapada", () => {
    const { container } = render(<ReelSection />);
    const section = container.querySelector("section.reel-band") as HTMLElement;
    const stage = section.querySelector(":scope > .reel-stage") as HTMLElement;
    const scene = stage.querySelector(":scope > .reel-scene") as HTMLElement;
    expect(scene.getAttribute("role")).toBe("img");
    expect(scene.getAttribute("aria-label")).toContain("cartel del subte");
    const photo = scene.querySelector("img.reel-subte") as HTMLImageElement;
    expect(photo.getAttribute("src")).toBe("/video/subte-lejos.webp");
    expect(photo.getAttribute("srcset")).toContain("/video/subte-lejos-m.webp 1920w");
    expect(photo.getAttribute("alt")).toBe("");
    const screen = scene.querySelector(".reel-screen") as HTMLElement;
    // el orden de las capas del cartel: video, beige, color, vidrio
    expect(Array.from(screen.children).map((el) => el.className)).toEqual([
      "reel-video",
      "reel-tint",
      "reel-color",
      "reel-glass",
    ]);
    const color = screen.querySelector("canvas.reel-color") as HTMLCanvasElement;
    expect(color.getAttribute("aria-hidden")).toBe("true");
    expect(color.style.clipPath).toBe("");
    // el hueco del cartel queda ubicado en porcentajes de la foto
    expect(screen.style.left).toMatch(/%$/);
    expect(screen.style.width).toMatch(/%$/);
  });

  it("arranca a reproducir solo", () => {
    render(<ReelSection />);
    expect(play).toHaveBeenCalled();
  });

  it("con 'reducir movimiento' queda quieto", () => {
    const original = window.matchMedia;
    window.matchMedia = ((q: string) =>
      media(q, { "(prefers-reduced-motion: reduce)": true })) as typeof window.matchMedia;
    try {
      const { container } = render(<ReelSection />);
      expect(play).not.toHaveBeenCalled();
      expect(pause).toHaveBeenCalled();
      expect(container.querySelector("video")?.hasAttribute("autoplay")).toBe(false);
    } finally {
      window.matchMedia = original;
    }
  });

  it("en pantallas táctiles la tinta sigue al dedo (y no escucha al mouse)", async () => {
    const original = window.matchMedia;
    window.matchMedia = ((q: string) => media(q, {})) as typeof window.matchMedia;
    const added = vi.spyOn(window, "addEventListener");
    try {
      render(<ReelSection />);
      const types = added.mock.calls.map((c) => c[0]);
      expect(types).toContain("touchstart");
      expect(types).toContain("touchmove");
      expect(types).not.toContain("pointermove");
    } finally {
      window.matchMedia = original;
    }
  });
});

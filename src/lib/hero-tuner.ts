// Panel para ajustar la tinta en vivo. Solo aparece si la página se abre con  ?tinta  al final
// de la dirección (por ejemplo  localhost:8080/?tinta ). No afecta a quien entra normalmente.

import type { InkConfig, InkEngine } from "./hero-ink";

type Control = {
  key: keyof InkConfig;
  label: string;
  min: number;
  max: number;
  step: number;
  rebuild?: boolean;
};

const controls: Control[] = [
  {
    key: "holdMs",
    label: "Cuánto aguanta la tinta antes de irse (ms)",
    min: 200,
    max: 5000,
    step: 100,
  },
  { key: "shrink", label: "Velocidad con que se retira", min: 0.01, max: 0.15, step: 0.005 },
  { key: "rampMs", label: "Tiempo hasta retirarse a full (ms)", min: 100, max: 3000, step: 100 },
  { key: "inkRadius", label: "Grosor inicial de la tinta", min: 0.01, max: 0.09, step: 0.0025 },
  { key: "grow", label: "Cuánto se ensancha", min: 0, max: 0.1, step: 0.0025 },
  { key: "growMs", label: "Duración del ensanche (ms)", min: 100, max: 3000, step: 100 },
  { key: "emit", label: "Tinta que suelta el mouse", min: 0.1, max: 1.5, step: 0.05 },
  { key: "rough", label: "Irregularidad del borde", min: 0, max: 0.6, step: 0.02 },
  { key: "push", label: "Empuje del líquido", min: 0, max: 1.2, step: 0.05 },
  { key: "radius", label: "Zona de empuje del mouse", min: 0.02, max: 0.14, step: 0.005 },
  {
    key: "viscosity",
    label: "Espesor (más bajo = más espeso)",
    min: 0.88,
    max: 0.995,
    step: 0.001,
  },
  { key: "smooth", label: "Pegajosidad (masas más gordas)", min: 0, max: 0.24, step: 0.01 },
  { key: "iterations", label: "Alcance del empuje", min: 2, max: 30, step: 1 },
  { key: "switchMs", label: "Cambio de pieza (ms)", min: 2000, max: 15000, step: 500 },
  {
    key: "gridWidth",
    label: "Detalle del fluido (más = más pesado)",
    min: 80,
    max: 220,
    step: 10,
    rebuild: true,
  },
];

const presets: Record<string, Partial<InkConfig>> = {
  "Se va rápido": { holdMs: 700, shrink: 0.09, rampMs: 300 },
  Medio: { holdMs: 1500, shrink: 0.06, rampMs: 500 },
  "Dura más": { holdMs: 2800, shrink: 0.04, rampMs: 800 },
};

export function isTunerRequested() {
  return new URLSearchParams(window.location.search).has("tinta");
}

/** Crea el panel. Devuelve una función para sacarlo. */
export function mountTuner(
  engine: InkEngine,
  apply: (partial: Partial<InkConfig>, rebuild: boolean) => void,
): () => void {
  const box = document.createElement("div");
  box.style.cssText =
    "position:fixed;left:12px;bottom:12px;z-index:9999;width:300px;max-height:80vh;overflow:auto;" +
    "background:#fff;color:#111;font:12px/1.3 system-ui,sans-serif;padding:12px;border:1px solid #111;" +
    "box-shadow:0 8px 30px rgba(0,0,0,.35);";
  const title = document.createElement("div");
  title.textContent = "Ajuste de la tinta";
  title.style.cssText = "font-weight:700;font-size:13px;margin-bottom:8px;";
  box.appendChild(title);

  const sliders = new Map<keyof InkConfig, { input: HTMLInputElement; out: HTMLSpanElement }>();
  const refresh = () => {
    const cfg = engine.getConfig();
    for (const [key, ui] of sliders) {
      ui.input.value = String(cfg[key]);
      ui.out.textContent = String(cfg[key]);
    }
  };

  const row = document.createElement("div");
  row.style.cssText = "display:flex;gap:6px;margin-bottom:10px;";
  const button = (text: string, onClick: () => void) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.style.cssText =
      "flex:1;padding:6px 4px;border:1px solid #111;background:#fff;color:#111;cursor:pointer;font:inherit;";
    b.addEventListener("click", onClick);
    return b;
  };
  for (const [name, values] of Object.entries(presets)) {
    row.appendChild(
      button(name, () => {
        apply(values, false);
        refresh();
      }),
    );
  }
  box.appendChild(row);

  for (const c of controls) {
    const wrap = document.createElement("label");
    wrap.style.cssText = "display:block;margin-bottom:8px;";
    const head = document.createElement("div");
    head.style.cssText = "display:flex;justify-content:space-between;gap:8px;";
    const name = document.createElement("span");
    name.textContent = c.label;
    const out = document.createElement("span");
    out.style.cssText = "font-variant-numeric:tabular-nums;font-weight:700;";
    head.append(name, out);
    const input = document.createElement("input");
    input.type = "range";
    input.min = String(c.min);
    input.max = String(c.max);
    input.step = String(c.step);
    input.style.cssText = "width:100%;";
    input.addEventListener("input", () => {
      const value = Number(input.value);
      out.textContent = String(value);
      apply({ [c.key]: value } as Partial<InkConfig>, Boolean(c.rebuild));
    });
    wrap.append(head, input);
    box.appendChild(wrap);
    sliders.set(c.key, { input, out });
  }

  const actions = document.createElement("div");
  actions.style.cssText = "display:flex;gap:6px;margin-top:4px;";
  const copy = button("Copiar valores", () => {
    const text = JSON.stringify(engine.getConfig(), null, 2);
    const done = () => {
      copy.textContent = "¡Copiado!";
      window.setTimeout(() => (copy.textContent = "Copiar valores"), 1500);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(done, () => window.prompt("Copiá estos valores:", text));
    } else {
      window.prompt("Copiá estos valores:", text);
    }
  });
  actions.append(
    copy,
    button("Limpiar tinta", () => engine.clear()),
  );
  box.appendChild(actions);

  refresh();
  document.body.appendChild(box);
  return () => box.remove();
}

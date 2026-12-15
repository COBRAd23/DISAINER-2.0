// Burbuja de tinta negra (WebGL, sin librerías): una gota brillante que se deforma sola, se inclina
// hacia el mouse y se aprieta un poco al tocarla. Se dibuja con "raymarching": por cada píxel se busca
// dónde choca la mirada con la superficie de una esfera deformada, y ahí se calcula el brillo.
// También sirve de recipiente (pantalla de carga): la burbuja es de vidrio y se va llenando de tinta,
// con la superficie del líquido en movimiento. Llena, queda igual a la burbuja negra.
// No toca el DOM: el componente le pasa el canvas.

export const bubbleVertex = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const bubbleFragment = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;   // posición del mouse respecto del centro (-1 a 1)
uniform float uHover;  // 0 lejos, 1 con el mouse cerca
uniform float uPress;  // 0 suelto, 1 apretado
uniform float uFill;   // menos de 0: toda de tinta. De 0 a 1: recipiente de vidrio lleno hasta ahí
uniform float uPour;   // cuánto se agita el líquido (0 quieto, 1 entrando con fuerza)
uniform vec3 uBg;      // color del fondo, que se ve a través del vidrio

mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }

// Deformación orgánica: varias ondas cruzadas que se mueven a distinto ritmo
float wobble(vec3 p, float t) {
  float w = 0.0;
  w += 0.13 * sin(p.x * 2.1 + t * 0.9) * sin(p.y * 1.7 + t * 0.7) * sin(p.z * 1.9 + t * 0.8);
  vec3 q = rotY(0.9) * rotX(0.6) * p;
  w += 0.08 * sin(q.x * 3.1 - t * 1.1) * sin(q.y * 2.7 + t * 0.6);
  w += 0.035 * sin(q.z * 5.3 + t * 1.7) * sin(p.x * 4.1 - t * 1.3);
  return w;
}

float sdf(vec3 p) {
  float t = uTime;
  vec3 dir = normalize(vec3(uMouse * vec2(1.0, -1.0), 0.9));
  vec3 rp = rotY(t * 0.18) * rotX(sin(t * 0.13) * 0.4) * p;
  float d = length(p) - 1.0;
  d -= wobble(rp, t) * (1.0 + 0.45 * uHover);
  // se estira hacia el mouse
  float toward = max(0.0, dot(normalize(p), dir));
  d -= 0.16 * uHover * pow(toward, 4.0);
  // apretada al tocarla
  d += 0.08 * uPress;
  return d * 0.45;
}

// Altura de la superficie del líquido en ese punto: sube con uFill, con olas y un vaivén de costado
float levelAt(vec3 p, float t) {
  float base = mix(-1.1, 1.05, uFill);
  float amp = 0.012 + 0.06 * uPour;
  float w = 0.55 * sin(p.x * 4.2 + t * 2.4) + 0.45 * sin(p.z * 3.6 - t * 1.9)
          + 0.22 * sin((p.x - p.z) * 7.5 + t * 3.7);
  float tilt = (0.02 + 0.09 * uPour) * sin(t * 1.3);
  return base + amp * w + tilt * p.x;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.002, 0.0);
  return normalize(vec3(
    sdf(p + e.xyy) - sdf(p - e.xyy),
    sdf(p + e.yxy) - sdf(p - e.yxy),
    sdf(p + e.yyx) - sdf(p - e.yyx)));
}

// Un estudio de fotografía falso: luces largas que se reflejan en la superficie
vec3 studio(vec3 r) {
  vec3 warm = vec3(0.80, 0.77, 0.74); // el beige del sitio
  float top = smoothstep(0.55, 0.95, r.y);
  float band = exp(-pow((r.y - 0.18) * 7.0, 2.0)) * smoothstep(-0.2, 0.6, r.x);
  float side = exp(-pow((r.x + 0.75) * 5.0, 2.0)) * smoothstep(-0.6, 0.4, r.y);
  float floorBounce = smoothstep(-0.4, -0.95, r.y) * 0.25;
  return warm * (top * 1.35 + band * 1.15 + side * 0.7 + floorBounce);
}

// La tinta: negro brillante con los reflejos del estudio
vec3 inkShade(vec3 n, vec3 rd) {
  vec3 v = -rd;
  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  vec3 r = reflect(rd, n);
  vec3 col = vec3(0.012, 0.011, 0.012);           // tinta negra
  col += studio(r) * (0.05 + 0.95 * fres);        // reflejos, más fuertes en los bordes
  vec3 l1 = normalize(vec3(-0.6, 0.8, 0.7));
  vec3 h1 = normalize(l1 + v);
  col += vec3(1.0, 0.98, 0.95) * pow(max(dot(n, h1), 0.0), 90.0) * 1.2;   // brillo principal
  vec3 l2 = normalize(vec3(0.8, -0.2, 0.5));
  vec3 h2 = normalize(l2 + v);
  col += vec3(0.80, 0.77, 0.74) * pow(max(dot(n, h2), 0.0), 40.0) * 0.35; // brillo de costado
  // un tornasol muy sutil en el borde, para que no quede plástico
  col += 0.06 * fres * (0.5 + 0.5 * cos(6.2831 * (fres * 1.4 + vec3(0.0, 0.33, 0.67))));
  return col;
}

// El vidrio vacío: se ve lo de adentro (el fondo o el líquido), con el borde oscuro y los brillos
vec3 glassShade(vec3 n, vec3 rd, vec3 inside) {
  vec3 v = -rd;
  float fres = pow(1.0 - max(dot(n, v), 0.0), 2.2);
  vec3 r = reflect(rd, n);
  vec3 col = mix(inside, vec3(0.06, 0.055, 0.05), 0.03 + 0.5 * fres);
  col += studio(r) * 0.4 * fres;
  vec3 l1 = normalize(vec3(-0.6, 0.8, 0.7));
  col += vec3(1.0, 0.98, 0.95) * pow(max(dot(n, normalize(l1 + v)), 0.0), 90.0) * 1.1;
  vec3 l2 = normalize(vec3(0.8, -0.2, 0.5));
  col += vec3(1.0) * pow(max(dot(n, normalize(l2 + v)), 0.0), 60.0) * 0.25;
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / min(uRes.x, uRes.y);
  vec3 ro = vec3(0.0, 0.0, 3.0);
  vec3 rd = normalize(vec3(uv, -2.0));
  ro.xy += uMouse * vec2(-0.12, 0.12) * uHover;
  float dist = 0.0;
  bool hit = false;
  vec3 p;
  for (int i = 0; i < 120; i++) {
    p = ro + rd * dist;
    float d = sdf(p);
    if (d < 0.0008) { hit = true; break; }
    dist += d;
    if (dist > 6.0) break;
  }
  if (!hit) { gl_FragColor = vec4(0.0); return; }
  vec3 n = normalAt(p);
  float t = uTime;
  if (uFill < 0.0 || p.y < levelAt(p, t)) {
    // Burbuja de tinta (o la parte del recipiente que ya está llena)
    gl_FragColor = vec4(inkShade(n, rd), 1.0);
    return;
  }
  // Recipiente de vidrio: se sigue la mirada por adentro hasta dar con el líquido o salir
  vec3 inside = uBg;
  vec3 q = p;
  float s = 0.0;
  for (int i = 0; i < 64; i++) {
    s += 0.035;
    q = p + rd * s;
    if (sdf(q) > 0.0) break;
    float lv = levelAt(q, t);
    if (q.y < lv) {
      // La superficie del líquido: su inclinación sale de cómo cambia la altura alrededor
      float e = 0.02;
      vec3 ns = normalize(vec3(
        -(levelAt(q + vec3(e, 0.0, 0.0), t) - lv) / e, 1.0,
        -(levelAt(q + vec3(0.0, 0.0, e), t) - lv) / e));
      inside = inkShade(ns, rd) * 0.9;
      break;
    }
  }
  gl_FragColor = vec4(glassShade(n, rd, inside), 1.0);
}
`;

/** Lleva un valor hacia otro de a poco (suavizado exponencial según el tiempo del cuadro). */
export function approach(current: number, target: number, dtMs: number, halfLifeMs: number) {
  const k = 1 - Math.pow(0.5, dtMs / Math.max(1, halfLifeMs));
  return current + (target - current) * k;
}

export type BubbleState = {
  mx: number;
  my: number;
  hover: number;
  press: number;
  /** Solo en la pantalla de carga: de 0 (vidrio vacío) a 1 (llena de tinta). Sin esto, toda de tinta. */
  fill?: number;
  /** Cuánto se agita el líquido mientras entra (0 a 1). */
  pour?: number;
};

/** El beige del sitio, que se ve a través del vidrio (en 0 a 1). */
const glassBackground: [number, number, number] = [0xcb / 255, 0xc4 / 255, 0xbd / 255];

/**
 * Arma el WebGL en el canvas. Devuelve una función para dibujar un cuadro, o null si el navegador no
 * tiene WebGL (ahí queda la burbuja de CSS de respaldo).
 */
export function createBubbleRenderer(canvas: HTMLCanvasElement) {
  // Sin WebGL en el navegador (o en los tests, con jsdom) ni se intenta: queda la burbuja de CSS.
  if (typeof WebGLRenderingContext === "undefined") return null;
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true });
  if (!gl) return null;
  const compile = (type: number, src: string) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
  };
  const vs = compile(gl.VERTEX_SHADER, bubbleVertex);
  const fs = compile(gl.FRAGMENT_SHADER, bubbleFragment);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const u = {
    res: gl.getUniformLocation(program, "uRes"),
    time: gl.getUniformLocation(program, "uTime"),
    mouse: gl.getUniformLocation(program, "uMouse"),
    hover: gl.getUniformLocation(program, "uHover"),
    press: gl.getUniformLocation(program, "uPress"),
    fill: gl.getUniformLocation(program, "uFill"),
    pour: gl.getUniformLocation(program, "uPour"),
    bg: gl.getUniformLocation(program, "uBg"),
  };
  return (timeMs: number, s: BubbleState) => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.res, w, h);
    gl.uniform1f(u.time, timeMs / 1000);
    gl.uniform2f(u.mouse, s.mx, s.my);
    gl.uniform1f(u.hover, s.hover);
    gl.uniform1f(u.press, s.press);
    gl.uniform1f(u.fill, s.fill ?? -1);
    gl.uniform1f(u.pour, s.pour ?? 0);
    gl.uniform3f(u.bg, ...glassBackground);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

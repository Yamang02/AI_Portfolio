import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';

/**
 * Draws only the rim of the connect card: the picture behind the card, bent
 * toward the middle near the edge, with a soft light on the upper-left rim.
 * The face of the card is CSS backdrop-filter; this canvas sits on top of it
 * and is transparent everywhere except the rim.
 */

const vertex = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = /* glsl */ `
precision highp float;
uniform sampler2D tMap;
uniform vec2 uSize;
uniform vec4 uMap;
uniform float uRadius;
uniform float uRing;
uniform float uStrength;
varying vec2 vUv;

float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 sampleAt(vec2 p) {
  vec2 uv = clamp(p * uMap.xy + uMap.zw, 0.0, 1.0);
  return texture2D(tMap, uv).rgb;
}

// Same order as the card face: blur, then brightness 1.1, then contrast 0.6.
vec3 tone(vec3 c) {
  return clamp((c * 1.1 - 0.5) * 0.6 + 0.5, 0.0, 1.0);
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  vec2 c = p - uSize * 0.5;
  vec2 b = uSize * 0.5;
  float d = roundedBox(c, b, uRadius);
  float ring = 1.0 - smoothstep(0.0, uRing, -d);
  if (d > 0.5 || ring <= 0.001) discard;

  vec2 e = vec2(1.0, 0.0);
  vec2 n = normalize(vec2(
    roundedBox(c + e.xy, b, uRadius) - roundedBox(c - e.xy, b, uRadius),
    roundedBox(c + e.yx, b, uRadius) - roundedBox(c - e.yx, b, uRadius)
  ) + 1e-5);

  vec2 q = p - n * ring * ring * uStrength;
  float r = 5.0;
  vec3 col = sampleAt(q) * 0.2;
  col += sampleAt(q + vec2(r, 0.0)) * 0.1;
  col += sampleAt(q - vec2(r, 0.0)) * 0.1;
  col += sampleAt(q + vec2(0.0, r)) * 0.1;
  col += sampleAt(q - vec2(0.0, r)) * 0.1;
  col += sampleAt(q + vec2(r, r) * 0.7) * 0.1;
  col += sampleAt(q - vec2(r, r) * 0.7) * 0.1;
  col += sampleAt(q + vec2(r, -r) * 0.7) * 0.1;
  col += sampleAt(q + vec2(-r, r) * 0.7) * 0.1;
  col = tone(col);

  vec2 light = normalize(vec2(-0.6, -0.8));
  col += pow(max(dot(n, light), 0.0), 2.0) * pow(ring, 3.0) * 0.45;

  float alpha = ring * 0.85 * clamp(0.5 - d, 0.0, 1.0);
  gl_FragColor = vec4(min(col, 1.0) * alpha, alpha);
}
`;

type GlassSource = HTMLVideoElement | HTMLImageElement;

export interface GlassEdge {
  readonly render: () => void;
  readonly destroy: () => void;
}

interface GlassEdgeOptions {
  readonly canvas: HTMLCanvasElement;
  readonly card: HTMLElement;
  readonly getSource: () => GlassSource | null;
  readonly onLost: () => void;
}

function sourceSize(source: GlassSource) {
  return source instanceof HTMLVideoElement
    ? { width: source.videoWidth, height: source.videoHeight }
    : { width: source.naturalWidth, height: source.naturalHeight };
}

function isReady(source: GlassSource) {
  return source instanceof HTMLVideoElement
    ? source.readyState >= 2 && source.videoWidth > 0
    : source.complete && source.naturalWidth > 0;
}

function parsePosition(value: string) {
  const parts = value.trim().split(/\s+/);
  const read = (part: string | undefined) => {
    if (part?.endsWith('%')) {
      const number = Number.parseFloat(part);
      return Number.isFinite(number) ? number / 100 : 0.5;
    }
    return 0.5;
  };
  return { x: read(parts[0]), y: read(parts[1] ?? parts[0]) };
}

export function createGlassEdge({ canvas, card, getSource, onLost }: GlassEdgeOptions): GlassEdge | null {
  let renderer: Renderer;
  try {
    renderer = new Renderer({
      canvas,
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      powerPreference: 'low-power',
    });
  } catch {
    return null;
  }

  const gl = renderer.gl;
  if (!gl || gl.isContextLost()) return null;
  gl.clearColor(0, 0, 0, 0);

  const texture = new Texture(gl, {
    generateMipmaps: false,
    flipY: false,
    minFilter: gl.LINEAR,
    magFilter: gl.LINEAR,
    wrapS: gl.CLAMP_TO_EDGE,
    wrapT: gl.CLAMP_TO_EDGE,
  });
  const program = new Program(gl, {
    vertex,
    fragment,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tMap: { value: texture },
      uSize: { value: [1, 1] },
      uMap: { value: [1, 1, 0, 0] },
      uRadius: { value: 18 },
      uRing: { value: 9 },
      uStrength: { value: 14 },
    },
  });
  // A context that was lost and restored, or a driver that rejects the
  // shaders, leaves an unlinked program whose uniforms OGL cannot walk.
  // Fall back to the CSS face instead of throwing on the first frame.
  if (gl.isContextLost() || !gl.getProgramParameter(program.program, gl.LINK_STATUS)) {
    program.remove();
    gl.deleteTexture(texture.texture);
    return null;
  }
  program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

  let destroyed = false;
  let failed = false;
  const handleLost = (event: Event) => {
    event.preventDefault();
    onLost();
  };
  canvas.addEventListener('webglcontextlost', handleLost);

  const render = () => {
    if (destroyed || failed || gl.isContextLost()) return;
    try {
      draw();
    } catch {
      // One failed frame must not repeat every animation frame: stop the
      // rim for this visit and let the CSS face carry the card.
      failed = true;
      onLost();
    }
  };

  const draw = () => {
    const source = getSource();
    if (!source || !isReady(source)) return;

    const cardRect = card.getBoundingClientRect();
    const boxRect = source.getBoundingClientRect();
    if (cardRect.width <= 0 || cardRect.height <= 0 || boxRect.width <= 0 || boxRect.height <= 0) return;

    const media = sourceSize(source);
    // object-fit: cover, at the element's own object-position.
    const scale = Math.max(boxRect.width / media.width, boxRect.height / media.height);
    const drawnWidth = media.width * scale;
    const drawnHeight = media.height * scale;
    const position = parsePosition(getComputedStyle(source).objectPosition);
    const offsetX = (boxRect.width - drawnWidth) * position.x;
    const offsetY = (boxRect.height - drawnHeight) * position.y;
    const cardX = cardRect.left - boxRect.left;
    const cardY = cardRect.top - boxRect.top;

    renderer.setSize(cardRect.width, cardRect.height);
    const radius = Number.parseFloat(getComputedStyle(card).borderTopLeftRadius) || 18;
    program.uniforms.uSize.value = [cardRect.width, cardRect.height];
    program.uniforms.uMap.value = [
      1 / drawnWidth,
      1 / drawnHeight,
      (cardX - offsetX) / drawnWidth,
      (cardY - offsetY) / drawnHeight,
    ];
    program.uniforms.uRadius.value = radius;
    program.uniforms.uRing.value = Math.max(6, cardRect.width * 0.026);
    program.uniforms.uStrength.value = Math.max(10, cardRect.width * 0.04);

    if (texture.image !== source) texture.image = source;
    texture.needsUpdate = true;
    renderer.render({ scene: mesh });
  };

  return {
    render,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      canvas.removeEventListener('webglcontextlost', handleLost);
      // The same canvas is reused when the section comes back on screen,
      // so the context itself must stay alive; only this visit's
      // program, geometry and texture go away.
      mesh.geometry.remove();
      program.remove();
      gl.deleteTexture(texture.texture);
    },
  };
}

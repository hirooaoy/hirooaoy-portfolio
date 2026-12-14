import lightingMap from "../../public/portfolio-grass-lighting.png";
import { grassInteractionShader, trackGrassInteraction } from "./portfolio-grass-interaction";

const driftDuration = 28_000;
const driftDistance = 0.0725;
const turnSoftness = 0.985;
const travelScale = Math.asin(turnSoftness);

const vertexSource = `
  attribute vec2 position;
  varying highp vec2 uv;

  void main() {
    uv = vec2(position.x * 0.5 + 0.5, 0.5 - position.y * 0.5);
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentSource = `
  precision highp float;
  varying highp vec2 uv;
  uniform sampler2D grass;
  uniform sampler2D lighting;
  uniform vec2 offset;
  uniform float shadeLift;
  uniform bool windEnabled;
  uniform float phase;
  ${grassInteractionShader}

  vec3 sampleLighting(vec2 point) {
    // Extend the shade from the opaque grass so the faded fringe cannot drift inward.
    vec2 interior = clamp(point, vec2(0.055, 0.10), vec2(0.93, 0.90));
    return texture2D(lighting, (interior + 0.1) / 1.2).rgb;
  }

  void main() {
    vec2 grassPoint = uv;
    if (windEnabled) {
      // Overlapping waves let different parts of the grass lean at different times.
      float breeze = sin(dot(uv, vec2(9.0, 5.0)) - 2.0 * phase);
      float ripple = sin(dot(uv, vec2(5.0, -11.0)) - 3.0 * phase);
      grassPoint -= vec2(0.0022, 0.0008) * (0.72 * breeze + 0.28 * ripple);
    }
    vec3 response = vec3(0.0);
    if (interaction > 0) response = grassResponse(uv);
    grassPoint -= response.xy;
    vec4 base = texture2D(grass, grassPoint);
    vec3 color = base.rgb / max(base.a, 0.0039);
    vec3 fixedLight = sampleLighting(grassPoint);
    vec3 movingLight = sampleLighting(uv - offset);
    // Let the moving shade set both the color and the contrast of the grass detail.
    float detailScale = clamp((movingLight.g + 0.1) / (fixedLight.g + 0.1), 0.55, 1.6);
    color = clamp(movingLight + (color - fixedLight) * detailScale, 0.0, 1.0);
    float lift = clamp((0.66 - color.g) * 1.65 * shadeLift, 0.0, 1.0);
    color += (1.0 - color) * vec3(0.14, 0.37, 0.09) * lift;
    color = clamp(color + (1.0 - color) * vec3(0.68, 0.48, 0.20) * response.z, 0.0, 1.0);
    gl_FragColor = vec4(color * base.a, base.a);
  }
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function createRenderer(canvas: HTMLCanvasElement, image: HTMLImageElement, map: HTMLImageElement, shadeLift: number, wind: boolean) {
  const context = canvas.getContext("webgl", { antialias: false, depth: false, powerPreference: "low-power" });
  if (!context) return null;
  const gl = context;

  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const textures = [gl.createTexture(), gl.createTexture()];

  function dispose() {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    if (program) gl.deleteProgram(program);
    if (buffer) gl.deleteBuffer(buffer);
    textures.forEach((texture) => gl.deleteTexture(texture));
  }

  if (!vertex || !fragment || !program || !buffer || textures.some((texture) => !texture)) {
    dispose();
    return null;
  }

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  try {
    [image, map].forEach((source, index) => {
      gl.activeTexture(gl.TEXTURE0 + index);
      gl.bindTexture(gl.TEXTURE_2D, textures[index]);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    });
  } catch {
    dispose();
    return null;
  }
  if (gl.getError() !== gl.NO_ERROR) {
    dispose();
    return null;
  }

  gl.uniform1i(gl.getUniformLocation(program, "grass"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "lighting"), 1);
  gl.uniform1f(gl.getUniformLocation(program, "shadeLift"), shadeLift);
  gl.uniform1i(gl.getUniformLocation(program, "windEnabled"), Number(wind));
  const offset = gl.getUniformLocation(program, "offset");
  const windPhase = gl.getUniformLocation(program, "phase");
  const interactionMode = gl.getUniformLocation(program, "interaction");
  const clickMode = gl.getUniformLocation(program, "clickInteraction");
  const pointer = gl.getUniformLocation(program, "pointer");
  const pulses = gl.getUniformLocation(program, "pulses[0]");

  return {
    resize() {
      const scale = window.devicePixelRatio * (window.visualViewport?.scale ?? 1);
      const width = Math.min(image.naturalWidth, Math.max(1, Math.round(canvas.clientWidth * scale)));
      const height = Math.min(image.naturalHeight, Math.max(1, Math.round(canvas.clientHeight * scale)));
      const resized = canvas.width !== width || canvas.height !== height;
      if (resized) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      return resized;
    },
    draw(x: number, y: number, phase: number) {
      gl.uniform2f(offset, x, y);
      gl.uniform1f(windPhase, phase);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    interact(mode: number, click: number, input: ReturnType<typeof trackGrassInteraction>) {
      gl.uniform1i(interactionMode, mode);
      gl.uniform1i(clickMode, click);
      gl.uniform4fv(pointer, input.pointer);
      gl.uniform4fv(pulses, input.pulses);
    },
    dispose,
  };
}

export function playGrassDrift(canvas: HTMLCanvasElement, image: HTMLImageElement, root: HTMLElement, shadeLift: number, cat: SVGGElement | null, wind: boolean, interactive: boolean) {
  const map = new Image();
  map.src = lightingMap.src;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const input = interactive ? trackGrassInteraction(root) : null;
  let renderer: ReturnType<typeof createRenderer>;
  let activeFrame: number | undefined;
  let previousTime: number | undefined;
  let elapsed = 0;
  let inView = false;
  let loaded = false;
  let disposed = false;
  let unavailable = false;

  function draw() {
    // Keep the drift speed even through most of the pass and ease into each turn.
    const phase = 2 * Math.PI * elapsed / driftDuration;
    const travel = -Math.asin(turnSoftness * Math.sin(phase)) / travelScale;
    const y = driftDistance * travel;
    const x = 0.75 * y;
    renderer?.draw(x, y, phase);
    cat?.setAttribute("transform", `translate(${x * 300} ${y * 225})`);
  }

  function tick(now: number) {
    // Keep motion gentle if a frame is delayed by other work on the page.
    const step = previousTime === undefined ? 0 : Math.min(now - previousTime, 100);
    elapsed = (elapsed + step) % driftDuration;
    previousTime = now;
    if (input) {
      input.update(now, step);
      const mode = Number(root.dataset.grassInteraction);
      const clickMode = Number(root.dataset.grassClickInteraction ?? mode);
      renderer?.interact(mode, clickMode, input);
    }
    draw();
    activeFrame = requestAnimationFrame(tick);
  }

  function stop() {
    if (activeFrame !== undefined) cancelAnimationFrame(activeFrame);
    activeFrame = undefined;
    previousTime = undefined;
  }

  function sync() {
    if (!loaded || !inView || document.hidden || reducedMotion.matches || unavailable) {
      stop();
      return;
    }
    if (!renderer) {
      renderer = createRenderer(canvas, image, map, shadeLift, wind);
      if (!renderer) {
        unavailable = true;
        return;
      }
      renderer.resize();
      draw();
      root.dataset.shadeReady = "";
    }
    if (activeFrame === undefined) activeFrame = requestAnimationFrame(tick);
  }

  function loseContext(event: Event) {
    event.preventDefault();
    unavailable = true;
    stop();
    renderer = null;
    delete root.dataset.shadeReady;
    cat?.removeAttribute("transform");
  }

  function restoreContext() {
    unavailable = false;
    sync();
  }

  function resize() {
    if (renderer?.resize()) draw();
  }

  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  });
  const size = new ResizeObserver(resize);
  visibility.observe(root);
  size.observe(root);
  window.addEventListener("resize", resize);
  window.visualViewport?.addEventListener("resize", resize);
  reducedMotion.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  canvas.addEventListener("webglcontextlost", loseContext);
  canvas.addEventListener("webglcontextrestored", restoreContext);
  void Promise.all([image.decode(), map.decode()]).then(() => {
    if (disposed) return;
    loaded = true;
    sync();
  }).catch(() => {});

  return () => {
    disposed = true;
    stop();
    input?.dispose();
    visibility.disconnect();
    size.disconnect();
    window.removeEventListener("resize", resize);
    window.visualViewport?.removeEventListener("resize", resize);
    reducedMotion.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
    canvas.removeEventListener("webglcontextlost", loseContext);
    canvas.removeEventListener("webglcontextrestored", restoreContext);
    renderer?.dispose();
    delete root.dataset.shadeReady;
    cat?.removeAttribute("transform");
  };
}

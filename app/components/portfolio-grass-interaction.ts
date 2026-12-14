export const pressInteraction = 4;
export const rustleInteraction = 5;

export const grassInteractions = [
  { id: 1, label: "Ripple", description: "Brush the blades with the pointer. Click to send a soft ring outward." },
  { id: 2, label: "Gust", description: "Sweep across the grass to leave a small wake. Click for a diagonal breeze." },
  { id: 3, label: "Sunbreak", description: "Reveal a little sunlight as you pass. Click to let it spread and fade." },
  { id: pressInteraction, label: "Press", description: "Gather the blades gently under the pointer. Click to press them down and let them spring back." },
  { id: rustleInteraction, label: "Rustle", description: "Tease little tufts as you pass. Click for a short shiver through the nearby grass." },
] as const;

export type GrassInteraction = typeof grassInteractions[number]["id"];

const pulseDuration = 1_100;
const pulseCount = 3;

export function trackGrassInteraction(root: HTMLElement) {
  const pointer = new Float32Array(4);
  const pulses = new Float32Array(pulseCount * 4);
  const pulseTimes = new Float64Array(pulseCount).fill(-Infinity);
  let nextPulse = 0;
  let targetX = 0.5;
  let targetY = 0.5;
  let hovering = false;

  function point(event: MouseEvent) {
    const rect = root.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    return [Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y))];
  }

  function move(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    [targetX, targetY] = point(event);
    if (!hovering && pointer[2] < 0.01) {
      pointer[0] = targetX;
      pointer[1] = targetY;
    }
    hovering = true;
  }

  function leave() {
    hovering = false;
  }

  function click(event: MouseEvent) {
    const [x, y] = event.detail === 0 ? [0.5, 0.5] : point(event);
    const index = 4 * nextPulse;
    pulses[index] = x;
    pulses[index + 1] = y;
    pulseTimes[nextPulse] = performance.now();
    nextPulse = (nextPulse + 1) % pulseCount;
  }

  root.addEventListener("pointerenter", move);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointercancel", leave);
  root.addEventListener("click", click);

  return {
    pointer,
    pulses,
    update(now: number, step: number) {
      const follow = 1 - Math.exp(-step / 38);
      pointer[0] += (targetX - pointer[0]) * follow;
      pointer[1] += (targetY - pointer[1]) * follow;
      pointer[2] += (Number(hovering) - pointer[2]) * (1 - Math.exp(-step / (hovering ? 42 : 130)));
      pointer[3] = Math.min(1, Math.hypot(targetX - pointer[0], targetY - pointer[1]) * 14);
      for (let i = 0; i < pulseCount; i++) {
        const progress = Math.min(1, Math.max(0, (now - pulseTimes[i]) / pulseDuration));
        pulses[4 * i + 2] = progress;
        pulses[4 * i + 3] = 1 - progress;
      }
    },
    dispose() {
      root.removeEventListener("pointerenter", move);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointercancel", leave);
      root.removeEventListener("click", click);
    },
  };
}

export const grassInteractionShader = `
  uniform int interaction;
  uniform int clickInteraction;
  uniform vec4 pointer;
  uniform vec4 pulses[${pulseCount}];

  // Displacement is in the first two channels. The third channel lifts the light.
  vec3 grassResponse(vec2 point) {
    vec2 local = (point - pointer.xy) * vec2(1.0, 0.75);
    float distanceToPointer = length(local);
    float nearPointer = 1.0 - smoothstep(0.015, 0.18, distanceToPointer);
    float tufts = sin(dot(point, vec2(92.0, 49.0)) - 6.0 * phase)
      * cos(dot(point, vec2(30.0, -81.0)) + 4.0 * phase);
    vec3 response = vec3(0.0);

    if (interaction == 1) {
      response.xy = local * nearPointer * 0.055;
    } else if (interaction == 2) {
      response.xy = vec2(0.008, 0.002) * nearPointer * (0.25 + 0.75 * pointer.w);
    } else if (interaction == 3) {
      response.z = nearPointer * 0.095;
    } else if (interaction == ${pressInteraction}) {
      response.xy = -local * nearPointer * 0.09;
    } else {
      response.xy = vec2(0.005, 0.002) * nearPointer * tufts;
    }
    response *= pointer.z;

    for (int i = 0; i < ${pulseCount}; i++) {
      vec4 pulse = pulses[i];
      vec2 fromClick = (point - pulse.xy) * vec2(1.0, 0.75);
      float distanceToClick = length(fromClick);
      float age = pulse.z;
      float strength = smoothstep(0.0, 0.055, age) * pulse.w * pulse.w;
      float center = 1.0 - smoothstep(0.025, 0.20, distanceToClick);

      if (clickInteraction == 1) {
        float ring = distanceToClick - age * 0.58;
        float wave = cos(ring * 46.0) * (1.0 - smoothstep(0.012, 0.075, abs(ring)));
        response.xy += fromClick / max(distanceToClick, 0.07) * wave * strength * 0.012;
      } else if (clickInteraction == 2) {
        vec2 downwind = fromClick - vec2(0.34, 0.12) * age;
        float gust = 1.0 - smoothstep(0.015, 0.22, length(downwind));
        response.xy += vec2(0.016, 0.005) * gust * strength;
      } else if (clickInteraction == 3) {
        float pool = 1.0 - smoothstep(0.018, 0.12 + age * 0.28, distanceToClick);
        response.z += pool * strength * 0.18;
      } else if (clickInteraction == ${pressInteraction}) {
        response.xy -= fromClick * center * strength * cos(age * 9.0) * 0.23;
        response.z -= center * strength * 0.065;
      } else {
        float tremor = sin(dot(fromClick, vec2(56.0, 88.0)) - age * 32.0);
        response.xy += vec2(0.010, 0.004) * tufts * tremor * center * strength;
      }
    }
    return clamp(response, vec3(-0.017, -0.007, -0.08), vec3(0.017, 0.007, 0.19));
  }
`;

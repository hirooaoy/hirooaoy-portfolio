let pendingRevealStart: number | undefined;

export function rememberInlineBioReveal(animation: Animation) {
  const currentTime = animation.currentTime;
  if (typeof currentTime !== "number" || !Number.isFinite(currentTime)) return false;

  const delay = animation.effect?.getTiming().delay ?? 0;
  pendingRevealStart = performance.now() + delay - currentTime;
  return true;
}

export function takeInlineBioReveal() {
  const start = pendingRevealStart;
  pendingRevealStart = undefined;
  return start;
}

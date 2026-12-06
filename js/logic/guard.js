// Ignores a repeated tap that comes too soon: after a delete the list is redrawn,
// and the second half of a double-tap would land on the next row's ✕.
export function tapGuard(ms, now = () => Date.now()) {
  let last = -Infinity;
  return () => {
    const t = now();
    if (t - last < ms) return false;
    last = t;
    return true;
  };
}

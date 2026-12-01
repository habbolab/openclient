function displayObjectContainsStagePoint(i, e, t) {
  let r = i.getPixiContainer?.() ?? null;
  if (r == null) return false;
  let a = r.hitArea;
  if (a?.contains != null) {
    let f = i.globalToLocal?.bind(i);
    if (f == null) return false;
    let l = f(new FlashPoint(e, t));
    if (a.contains(l.x, l.y)) return true;
    if ((i.getDisplayChildren?.().length ?? 0) === 0 || i.mouseChildren === false) return false;
  }
  let s = r.getBounds?.();
  if (
    s != null &&
    Number.isFinite(s.x) &&
    Number.isFinite(s.y) &&
    Number.isFinite(s.width) &&
    Number.isFinite(s.height)
  )
    return e >= s.x && t >= s.y && e < s.x + s.width && t < s.y + s.height;
  let o = i.globalToLocal?.bind(i);
  if (o == null) return false;
  let d = o(new FlashPoint(e, t));
  let c = r.getLocalBounds?.();
  return c == null ? false : d.x >= c.x && d.y >= c.y && d.x < c.x + c.width && d.y < c.y + c.height;
}
__name(displayObjectContainsStagePoint, "displayObjectContainsStagePoint");

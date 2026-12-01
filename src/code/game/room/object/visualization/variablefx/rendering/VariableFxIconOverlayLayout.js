var VariableFxIconOverlayLayout = class VariableFxIconOverlayLayout {
  static {
    __name(this, "VariableFxIconOverlayLayout");
  }
  contentX = 0;
  contentY = 0;
  frameWidth = 0;
  frameHeight = 0;
  hasIcon = false;
  iconPlacements = [];
  iconX = 0;
  iconY = 0;
  static resolve(e) {
    let t = new VariableFxIconOverlayLayout();
    let r = Math.max(0, e.contentWidth | 0);
    let a = Math.max(0, e.contentHeight | 0);
    let s = Math.max(0, e.iconWidth | 0);
    let o = Math.max(0, e.iconHeight | 0);
    let d = e.overlapPx | 0;
    let c = e.contentYOffsetPx == null ? 0 : e.contentYOffsetPx | 0;
    let f = e.iconOffsetX == null ? 0 : e.iconOffsetX | 0;
    let l = e.iconOffsetY == null ? 0 : e.iconOffsetY | 0;
    let b = e.alignment == null ? VariableFxIconAlignment.LEFT : String(e.alignment);
    t.hasIcon = s > 0 && o > 0;
    if (!t.hasIcon) {
      t.frameHeight = a;
      t.frameWidth = r;
      return t;
    }
    let _ = Math.max(0, s - d);
    let u = b === VariableFxIconAlignment.RIGHT ? 0 : _;
    let p = Math.max(a, o);
    let m = Math.max(0, Math.trunc((p - a) / 2) + c);
    let v = Math.trunc((p - o) / 2) + l;
    let w = this.resolveDefaultIconPlacements(b, u, r, f, v, d);
    let I = Math.max(0, -Math.min(u, this.minPlacementX(w)));
    let C = Math.max(0, -Math.min(m, this.minPlacementY(w)));
    t.contentX = u + I;
    t.contentY = m + C;
    for (let R of w) t.iconPlacements.push(new VariableFxIconOverlayPlacement(R.x + I, R.y + C));
    let E = t.iconPlacements[0];
    t.iconX = E.x;
    t.iconY = E.y;
    t.frameHeight = Math.max(t.contentY + a, this.maxPlacementBottom(t.iconPlacements, o));
    t.frameWidth = Math.max(t.contentX + r, this.maxPlacementRight(t.iconPlacements, s));
    return t;
  }
  static resolveDefaultIconPlacements(e, t, r, a, s, o) {
    let d = new VariableFxIconOverlayPlacement(a, s);
    let c = new VariableFxIconOverlayPlacement(t + r - o - a, s);
    switch (e) {
      case VariableFxIconAlignment.RIGHT:
        return [c];
      case VariableFxIconAlignment.DOUBLE:
        return [d, c];
      default:
        return [d];
    }
  }
  static minPlacementX(e) {
    let t = 2147483647;
    for (let r of e) t = Math.min(t, r.x);
    return t === 2147483647 ? 0 : t;
  }
  static minPlacementY(e) {
    let t = 2147483647;
    for (let r of e) t = Math.min(t, r.y);
    return t === 2147483647 ? 0 : t;
  }
  static maxPlacementBottom(e, t) {
    let r = 0;
    for (let a of e) r = Math.max(r, a.y + t);
    return r;
  }
  static maxPlacementRight(e, t) {
    let r = 0;
    for (let a of e) r = Math.max(r, a.x + t);
    return r;
  }
};

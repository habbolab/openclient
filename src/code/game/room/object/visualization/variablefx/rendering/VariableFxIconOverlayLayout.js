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
    let variableFxIconOverlayLayout = new VariableFxIconOverlayLayout();
    let r = Math.max(0, e.contentWidth | 0);
    let a = Math.max(0, e.contentHeight | 0);
    let s = Math.max(0, e.iconWidth | 0);
    let o = Math.max(0, e.iconHeight | 0);
    let d = e.overlapPx | 0;
    let c = e.contentYOffsetPx == null ? 0 : e.contentYOffsetPx | 0;
    let f = e.iconOffsetX == null ? 0 : e.iconOffsetX | 0;
    let l = e.iconOffsetY == null ? 0 : e.iconOffsetY | 0;
    let b = e.alignment == null ? VariableFxIconAlignment.LEFT : String(e.alignment);
    variableFxIconOverlayLayout.hasIcon = s > 0 && o > 0;
    if (!variableFxIconOverlayLayout.hasIcon) {
      variableFxIconOverlayLayout.frameHeight = a;
      variableFxIconOverlayLayout.frameWidth = r;
      return variableFxIconOverlayLayout;
    }
    let _ = Math.max(0, s - d);
    let u = b === VariableFxIconAlignment.RIGHT ? 0 : _;
    let p = Math.max(a, o);
    let m = Math.max(0, Math.trunc((p - a) / 2) + c);
    let v = Math.trunc((p - o) / 2) + l;
    let w = this.resolveDefaultIconPlacements(b, u, r, f, v, d);
    let I = Math.max(0, -Math.min(u, this.minPlacementX(w)));
    let C = Math.max(0, -Math.min(m, this.minPlacementY(w)));
    variableFxIconOverlayLayout.contentX = u + I;
    variableFxIconOverlayLayout.contentY = m + C;
    for (let T of w)
      variableFxIconOverlayLayout.iconPlacements.push(new VariableFxIconOverlayPlacement(T.x + I, T.y + C));
    let W = variableFxIconOverlayLayout.iconPlacements[0];
    variableFxIconOverlayLayout.iconX = W.x;
    variableFxIconOverlayLayout.iconY = W.y;
    variableFxIconOverlayLayout.frameHeight = Math.max(
      variableFxIconOverlayLayout.contentY + a,
      this.maxPlacementBottom(variableFxIconOverlayLayout.iconPlacements, o),
    );
    variableFxIconOverlayLayout.frameWidth = Math.max(
      variableFxIconOverlayLayout.contentX + r,
      this.maxPlacementRight(variableFxIconOverlayLayout.iconPlacements, s),
    );
    return variableFxIconOverlayLayout;
  }
  static resolveDefaultIconPlacements(e, t, r, a, s, o) {
    let variableFxIconOverlayPlacement = new VariableFxIconOverlayPlacement(a, s);
    let variableFxIconOverlayPlacement2 = new VariableFxIconOverlayPlacement(t + r - o - a, s);
    switch (e) {
      case VariableFxIconAlignment.RIGHT:
        return [variableFxIconOverlayPlacement2];
      case VariableFxIconAlignment.DOUBLE:
        return [variableFxIconOverlayPlacement, variableFxIconOverlayPlacement2];
      default:
        return [variableFxIconOverlayPlacement];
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

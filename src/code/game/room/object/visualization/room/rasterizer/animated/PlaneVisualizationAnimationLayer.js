var PlaneVisualizationAnimationLayer = class {
  static {
    __name(this, "PlaneVisualizationAnimationLayer");
  }
  _isDisposed = false;
  _items = [];
  get disposed() {
    return this._isDisposed;
  }
  constructor(e, t) {
    if (!(e == null || t == null))
      for (let r of e.child("item").toArray()) {
        if (!this.isXmlElement(r)) continue;
        let a = t.getAsset(String(r.attribute("asset") ?? ""));
        let s = a?.nativeTexture ?? a?.asset?.content?.texture ?? null;
        if (s != null) {
          this._items.push(
            new AnimationItem(
              Number.parseFloat(String(r.attribute("x") ?? "0")),
              Number.parseFloat(String(r.attribute("y") ?? "0")),
              Number.parseFloat(String(r.attribute("speedX") ?? "0")),
              Number.parseFloat(String(r.attribute("speedY") ?? "0")),
              s,
            ),
          );
        }
      }
  }
  dispose() {
    this._isDisposed = true;
    for (let e of this._items) e.dispose();
    this._items = [];
  }
  clearCache() {}
  render(e, t, r, a, s, o, d, c, f, l, b) {
    if (e == null) return null;
    if (d > 0 && c > 0)
      for (let _ of this._items) {
        let u = _.texture;
        if (u == null) continue;
        let p = _.getPosition(d, c, f, l, b);
        p.x = Math.trunc(p.x - s);
        p.y = Math.trunc(p.y - o);
        let m = [
          [p.x, p.y],
          [p.x - d, p.y],
          [p.x, p.y - c],
          [p.x - d, p.y - c],
        ];
        for (let [v, w] of m)
          if (v > -u.width && v < e.width && w > -u.height && w < e.height) {
            let I = new Sprite(u);
            I.position.set(v, w);
            renderContainerToTexture(e, I, false);
            I.destroy();
          }
      }
    return e;
  }
  isXmlElement(e) {
    return e != null && typeof e == "object" && "attribute" in e && "child" in e;
  }
};

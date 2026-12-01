var PlaneVisualizationLayer = class PlaneVisualizationLayer {
  constructor(e, t, r, a = PlaneVisualizationLayer.DEFAULT_OFFSET) {
    this._material = e;
    this._color = t;
    this._align = r;
    this._offset = a;
  }
  static {
    __name(this, "PlaneVisualizationLayer");
  }
  static DEFAULT_OFFSET = 0;
  static ALIGN_TOP = 1;
  static ALIGN_BOTTOM = 2;
  static ALIGN_DEFAULT = PlaneVisualizationLayer.ALIGN_TOP;
  _isDisposed = false;
  get disposed() {
    return this._isDisposed;
  }
  dispose() {
    this._isDisposed = true;
    this._material = null;
  }
  clearCache() {}
  render(e, t, r, a, s, o, d, c) {
    let f = this._color >> 16;
    let l = (this._color >> 8) & 255;
    let b = this._color & 255;
    let _ = f < 255 || l < 255 || b < 255;
    if (this._material != null) {
      let u = this._material.render(
        null,
        r,
        a,
        s,
        o,
        d,
        c + this._offset,
        this._align === PlaneVisualizationLayer.ALIGN_TOP,
      );
      if (u != null) {
        let p = new Sprite(u);
        if (_) {
          p.tint = this._color >>> 0;
        }
        renderContainerToTexture(t, p, false);
        p.destroy();
      }
    } else {
      let u = new Sprite(Texture.WHITE);
      u.tint = this._color >>> 0;
      u.width = r;
      u.height = a;
      renderContainerToTexture(t, u, false);
      u.destroy();
    }
    return t;
  }
  getMaterial() {
    return this._material;
  }
  getColor() {
    return this._color;
  }
};

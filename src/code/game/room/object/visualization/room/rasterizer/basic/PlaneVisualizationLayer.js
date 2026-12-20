var PlaneVisualizationLayer = class PlaneVisualizationLayer {
  constructor(material, color, align, offset = PlaneVisualizationLayer.DEFAULT_OFFSET) {
    this._material = material;
    this._color = color;
    this._align = align;
    this._offset = offset;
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
        let sprite = new Sprite(u);
        if (_) {
          sprite.tint = this._color >>> 0;
        }
        renderContainerToTexture(t, sprite, false);
        sprite.destroy();
      }
    } else {
      let sprite = new Sprite(Texture.WHITE);
      sprite.tint = this._color >>> 0;
      sprite.width = r;
      sprite.height = a;
      renderContainerToTexture(t, sprite, false);
      sprite.destroy();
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

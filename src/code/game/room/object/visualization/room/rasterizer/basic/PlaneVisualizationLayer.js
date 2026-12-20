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
  render(layerId, bitmapData, width, height, normal, useTexture, offsetX, offsetY) {
    let red = this._color >> 16;
    let green = (this._color >> 8) & 255;
    let blue = this._color & 255;
    let needsTint = red < 255 || green < 255 || blue < 255;
    if (this._material != null) {
      let materialTexture = this._material.render(
        null,
        width,
        height,
        normal,
        useTexture,
        offsetX,
        offsetY + this._offset,
        this._align === PlaneVisualizationLayer.ALIGN_TOP,
      );
      if (materialTexture != null) {
        let sprite = new Sprite(materialTexture);
        if (needsTint) {
          sprite.tint = this._color >>> 0;
        }
        renderContainerToTexture(bitmapData, sprite, false);
        sprite.destroy();
      }
    } else {
      let sprite = new Sprite(Texture.WHITE);
      sprite.tint = this._color >>> 0;
      sprite.width = width;
      sprite.height = height;
      renderContainerToTexture(bitmapData, sprite, false);
      sprite.destroy();
    }
    return bitmapData;
  }
  getMaterial() {
    return this._material;
  }
  getColor() {
    return this._color;
  }
};

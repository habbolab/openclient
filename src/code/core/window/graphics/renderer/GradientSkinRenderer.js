var GradientSkinRenderer = class GradientSkinRenderer extends SkinRenderer {
  static {
    __name(this, "GradientSkinRenderer");
  }
  static SHAPE = new Shape();
  static MATRIX = new FlashMatrix();
  static angleForDirection(e) {
    switch (GradientController.normalizeDirection(e)) {
      case Direction.RIGHT:
        return 0;
      case Direction.DOWN:
        return Math.PI / 2;
      case Direction.LEFT:
        return Math.PI;
      case Direction.UP:
        return -Math.PI / 2;
      case GradientController.DIRECTION_DOWN_RIGHT:
        return Math.PI / 4;
      case GradientController.DIRECTION_DOWN_LEFT:
        return (3 * Math.PI) / 4;
      case GradientController.DIRECTION_UP_LEFT:
        return (-3 * Math.PI) / 4;
      case GradientController.DIRECTION_UP_RIGHT:
        return -Math.PI / 4;
      default:
        return Math.PI / 2;
    }
  }
  static rgbFromColor(e) {
    return e & 16777215;
  }
  static alphaFromColor(e) {
    let t = (e >>> 24) & 255;
    return t === 0 ? 1 : t / 255;
  }
  draw(windowModel, bitmapData, r, a, s) {
    if (!(!(windowModel instanceof GradientController) || r.width <= 0 || r.height <= 0)) {
      GradientSkinRenderer.drawGradient(
        bitmapData,
        r,
        windowModel.color1,
        windowModel.color2,
        windowModel.mode,
        windowModel.direction,
      );
    }
  }
  static drawGradient(bitmapData, t, r, a, s, o) {
    let d = GradientController.normalizeMode(s) === GradientController.MODE_RADIAL ? "radial" : "linear";
    let c = d === "linear" ? this.angleForDirection(o) : 0;
    this.MATRIX.createGradientBox(t.width, t.height, c, t.x, t.y);
    let graphics = this.SHAPE.graphics;
    graphics.clear();
    graphics.beginGradientFill_(
      d,
      [this.rgbFromColor(r), this.rgbFromColor(a)],
      [this.alphaFromColor(r), this.alphaFromColor(a)],
      [0, 255],
      this.MATRIX,
      "pad",
      "rgb",
    );
    graphics.drawRect(t.x, t.y, t.width, t.height);
    graphics.endFill();
    bitmapData.fillRect(t, 0);
    bitmapData.draw(this.SHAPE, void 0, null, null, t);
    graphics.clear();
  }
  isStateDrawable(e) {
    return true;
  }
};

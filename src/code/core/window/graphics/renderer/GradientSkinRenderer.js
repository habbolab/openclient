var GradientSkinRenderer = class GradientSkinRenderer extends SkinRenderer {
  static {
    __name(this, "GradientSkinRenderer");
  }
  static SHAPE = new Shape();
  static MATRIX = new FlashMatrix();
  static angleForDirection(direction) {
    switch (GradientController.normalizeDirection(direction)) {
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
  static rgbFromColor(color) {
    return color & 16777215;
  }
  static alphaFromColor(color) {
    let alpha = (color >>> 24) & 255;
    return alpha === 0 ? 1 : alpha / 255;
  }
  draw(windowModel, bitmapData, rectangle, state, unused) {
    if (!(!(windowModel instanceof GradientController) || rectangle.width <= 0 || rectangle.height <= 0)) {
      GradientSkinRenderer.drawGradient(
        bitmapData,
        rectangle,
        windowModel.color1,
        windowModel.color2,
        windowModel.mode,
        windowModel.direction,
      );
    }
  }
  static drawGradient(bitmapData, rectangle, color1, color2, mode, direction) {
    let gradientType = GradientController.normalizeMode(mode) === GradientController.MODE_RADIAL ? "radial" : "linear";
    let angle = gradientType === "linear" ? this.angleForDirection(direction) : 0;
    this.MATRIX.createGradientBox(rectangle.width, rectangle.height, angle, rectangle.x, rectangle.y);
    let graphics = this.SHAPE.graphics;
    graphics.clear();
    graphics.beginGradientFill_(
      gradientType,
      [this.rgbFromColor(color1), this.rgbFromColor(color2)],
      [this.alphaFromColor(color1), this.alphaFromColor(color2)],
      [0, 255],
      this.MATRIX,
      "pad",
      "rgb",
    );
    graphics.drawRect(rectangle.x, rectangle.y, rectangle.width, rectangle.height);
    graphics.endFill();
    bitmapData.fillRect(rectangle, 0);
    bitmapData.draw(this.SHAPE, void 0, null, null, rectangle);
    graphics.clear();
  }
  isStateDrawable(state) {
    return true;
  }
};

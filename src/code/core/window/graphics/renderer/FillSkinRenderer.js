var FillSkinRenderer = class extends SkinRenderer {
  static {
    __name(this, "FillSkinRenderer");
  }
  constructor(name) {
    super(name);
  }
  draw(windowModel, bitmapData, rectangle, state, s) {
    bitmapData.fillRect(rectangle, windowModel.color);
  }
};

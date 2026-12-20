var FillSkinRenderer = class extends SkinRenderer {
  static {
    __name(this, "FillSkinRenderer");
  }
  constructor(e) {
    super(e);
  }
  draw(windowModel, bitmapData, r, a, s) {
    bitmapData.fillRect(r, windowModel.color);
  }
};

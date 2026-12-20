var TextSkinRenderer = class TextSkinRenderer extends SkinRenderer {
  static {
    __name(this, "TextSkinRenderer");
  }
  _matrix = new FlashMatrix();
  static TEXT_ETCHING_COLOR_TRANSFORM = new ColorTransform(0, 0, 0, 1, 255, 255, 255, 0);
  constructor(e) {
    super(e);
  }
  parse(soundAsset, t, assetLibraryCollection) {
    TextStyleManager.setStyles(TextStyleManager.parseCSS(String(soundAsset.content)));
  }
  draw(windowModel, bitmapData, r, a, s) {
    let o = windowModel;
    let d = windowModel;
    let textField = o.textField;
    this._matrix.tx = o.margins.left;
    this._matrix.ty = o.margins.top;
    if (d.autoSize === TextFieldAutoSize.RIGHT) {
      this._matrix.tx = Math.floor(windowModel.width - textField.width - o.margins.right);
    } else {
      if (d.autoSize === TextFieldAutoSize.CENTER) {
        this._matrix.tx = Math.floor(windowModel.width / 2 - textField.width / 2);
      }
    }
    if ((Number(d.etchingColor) & 4278190080) !== 0) {
      TextSkinRenderer.TEXT_ETCHING_COLOR_TRANSFORM.redOffset = (d.etchingColor >> 16) & 255;
      TextSkinRenderer.TEXT_ETCHING_COLOR_TRANSFORM.greenOffset = (d.etchingColor >> 8) & 255;
      TextSkinRenderer.TEXT_ETCHING_COLOR_TRANSFORM.blueOffset = d.etchingColor & 255;
      TextSkinRenderer.TEXT_ETCHING_COLOR_TRANSFORM.alphaMultiplier = ((d.etchingColor >> 24) & 255) / 255;
      let f = SkinRenderer.ETCHING_POSITION.get(String(d.etchingPosition));
      if (f != null) {
        this._matrix.tx += f.x;
        this._matrix.ty += f.y;
        bitmapData.draw(textField, this._matrix, TextSkinRenderer.TEXT_ETCHING_COLOR_TRANSFORM, null, null, false);
        this._matrix.tx -= f.x;
        this._matrix.ty -= f.y;
      }
    }
    bitmapData.draw(textField, this._matrix, windowModel.dynamicStyleColor ?? null, null, null, false);
  }
  isStateDrawable(e) {
    return e === 0;
  }
};

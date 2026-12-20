var TextSkinRenderer = class TextSkinRenderer extends SkinRenderer {
  static {
    __name(this, "TextSkinRenderer");
  }
  _matrix = new FlashMatrix();
  static TEXT_ETCHING_COLOR_TRANSFORM = new ColorTransform(0, 0, 0, 1, 255, 255, 255, 0);
  constructor(name) {
    super(name);
  }
  parse(soundAsset, statesXml, assetLibraryCollection) {
    TextStyleManager.setStyles(TextStyleManager.parseCSS(String(soundAsset.content)));
  }
  draw(windowModel, bitmapData, rect, state, unused) {
    let textWindow = windowModel;
    let textStyleWindow = windowModel;
    let textField = textWindow.textField;
    this._matrix.tx = textWindow.margins.left;
    this._matrix.ty = textWindow.margins.top;
    if (textStyleWindow.autoSize === TextFieldAutoSize.RIGHT) {
      this._matrix.tx = Math.floor(windowModel.width - textField.width - textWindow.margins.right);
    } else {
      if (textStyleWindow.autoSize === TextFieldAutoSize.CENTER) {
        this._matrix.tx = Math.floor(windowModel.width / 2 - textField.width / 2);
      }
    }
    if ((Number(textStyleWindow.etchingColor) & 4278190080) !== 0) {
      TextSkinRenderer.TEXT_ETCHING_COLOR_TRANSFORM.redOffset = (textStyleWindow.etchingColor >> 16) & 255;
      TextSkinRenderer.TEXT_ETCHING_COLOR_TRANSFORM.greenOffset = (textStyleWindow.etchingColor >> 8) & 255;
      TextSkinRenderer.TEXT_ETCHING_COLOR_TRANSFORM.blueOffset = textStyleWindow.etchingColor & 255;
      TextSkinRenderer.TEXT_ETCHING_COLOR_TRANSFORM.alphaMultiplier =
        ((textStyleWindow.etchingColor >> 24) & 255) / 255;
      let etchingOffset = SkinRenderer.ETCHING_POSITION.get(String(textStyleWindow.etchingPosition));
      if (etchingOffset != null) {
        this._matrix.tx += etchingOffset.x;
        this._matrix.ty += etchingOffset.y;
        bitmapData.draw(textField, this._matrix, TextSkinRenderer.TEXT_ETCHING_COLOR_TRANSFORM, null, null, false);
        this._matrix.tx -= etchingOffset.x;
        this._matrix.ty -= etchingOffset.y;
      }
    }
    bitmapData.draw(textField, this._matrix, windowModel.dynamicStyleColor ?? null, null, null, false);
  }
  isStateDrawable(state) {
    return state === 0;
  }
};

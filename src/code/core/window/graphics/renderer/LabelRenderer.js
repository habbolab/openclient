var LabelRenderer = class LabelRenderer extends SkinRenderer {
  static {
    __name(this, "LabelRenderer");
  }
  _matrix = new FlashMatrix();
  _cachedTextStyle = null;
  _cachedTextField = null;
  static TEXT_ETCHING_COLOR_TRANSFORM = new ColorTransform(0, 0, 0, 1, 255, 255, 255, 0);
  constructor(name) {
    super(name);
  }
  draw(windowModel, bitmapData, rect, state, unused) {
    let labelWindow = windowModel;
    let textStyle = labelWindow.textStyle;
    if (textStyle !== this._cachedTextStyle || this._cachedTextField == null) {
      this._cachedTextField = TextFieldCache.getTextFieldByStyle(textStyle);
      this._cachedTextStyle = textStyle;
    }
    let cachedTextField = this._cachedTextField;
    this._matrix.tx = labelWindow.glyphOffsetX;
    this._matrix.ty = labelWindow.glyphOffsetY;
    this._matrix.a = 1;
    this._matrix.b = 0;
    this._matrix.c = 0;
    this._matrix.d = 1;
    cachedTextField.text = labelWindow.text;
    let defaultTextColor = Number(textStyle.color);
    cachedTextField.textColor = labelWindow.hasTextColor ? labelWindow.textColor : defaultTextColor;
    cachedTextField.antiAliasType = AntiAliasType.ADVANCED;
    cachedTextField.gridFitType = GridFitType.PIXEL;
    if (labelWindow.vertical) {
      this._matrix.a = 0;
      this._matrix.b = -1;
      this._matrix.c = 1;
      this._matrix.d = 0;
      this._matrix.ty += labelWindow.height;
    }
    if ((Number(textStyle.etchingColor) & 4278190080) !== 0) {
      LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM.redOffset = (Number(textStyle.etchingColor) >> 16) & 255;
      LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM.greenOffset = (Number(textStyle.etchingColor) >> 8) & 255;
      LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM.blueOffset = Number(textStyle.etchingColor) & 255;
      let etchingOffset = SkinRenderer.ETCHING_POSITION.get(String(textStyle.etchingPosition));
      if (etchingOffset != null) {
        if (labelWindow.vertical) {
          this._matrix.tx += etchingOffset.y;
          this._matrix.ty -= etchingOffset.x;
          bitmapData.draw(cachedTextField, this._matrix, LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM, null, null, false);
          this._matrix.tx -= etchingOffset.y;
          this._matrix.ty += etchingOffset.x;
        } else {
          this._matrix.tx += etchingOffset.x;
          this._matrix.ty += etchingOffset.y;
          bitmapData.draw(cachedTextField, this._matrix, LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM, null, null, false);
          this._matrix.tx -= etchingOffset.x;
          this._matrix.ty -= etchingOffset.y;
        }
      }
    }
    bitmapData.draw(cachedTextField, this._matrix, windowModel.dynamicStyleColor ?? null, null, null, false);
    if (labelWindow.vertical) {
      this._matrix.a = 1;
      this._matrix.b = 0;
      this._matrix.c = 0;
      this._matrix.d = 1;
      this._matrix.ty -= labelWindow.height;
    }
    cachedTextField.textColor = defaultTextColor;
  }
  isStateDrawable(state) {
    return state === 0;
  }
};

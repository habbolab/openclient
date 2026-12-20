var LabelRenderer = class LabelRenderer extends SkinRenderer {
  static {
    __name(this, "LabelRenderer");
  }
  _matrix = new FlashMatrix();
  _cachedTextStyle = null;
  _cachedTextField = null;
  static TEXT_ETCHING_COLOR_TRANSFORM = new ColorTransform(0, 0, 0, 1, 255, 255, 255, 0);
  constructor(e) {
    super(e);
  }
  draw(windowModel, bitmapData, r, a, s) {
    let o = windowModel;
    let textStyle = o.textStyle;
    if (textStyle !== this._cachedTextStyle || this._cachedTextField == null) {
      this._cachedTextField = TextFieldCache.getTextFieldByStyle(textStyle);
      this._cachedTextStyle = textStyle;
    }
    let cachedTextField = this._cachedTextField;
    this._matrix.tx = o.glyphOffsetX;
    this._matrix.ty = o.glyphOffsetY;
    this._matrix.a = 1;
    this._matrix.b = 0;
    this._matrix.c = 0;
    this._matrix.d = 1;
    cachedTextField.text = o.text;
    let f = Number(textStyle.color);
    cachedTextField.textColor = o.hasTextColor ? o.textColor : f;
    cachedTextField.antiAliasType = ___i.ADVANCED;
    cachedTextField.gridFitType = GridFitType.PIXEL;
    if (o.vertical) {
      this._matrix.a = 0;
      this._matrix.b = -1;
      this._matrix.c = 1;
      this._matrix.d = 0;
      this._matrix.ty += o.height;
    }
    if ((Number(textStyle.etchingColor) & 4278190080) !== 0) {
      LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM.redOffset = (Number(textStyle.etchingColor) >> 16) & 255;
      LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM.greenOffset = (Number(textStyle.etchingColor) >> 8) & 255;
      LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM.blueOffset = Number(textStyle.etchingColor) & 255;
      let l = SkinRenderer.ETCHING_POSITION.get(String(textStyle.etchingPosition));
      if (l != null) {
        if (o.vertical) {
          this._matrix.tx += l.y;
          this._matrix.ty -= l.x;
          bitmapData.draw(cachedTextField, this._matrix, LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM, null, null, false);
          this._matrix.tx -= l.y;
          this._matrix.ty += l.x;
        } else {
          this._matrix.tx += l.x;
          this._matrix.ty += l.y;
          bitmapData.draw(cachedTextField, this._matrix, LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM, null, null, false);
          this._matrix.tx -= l.x;
          this._matrix.ty -= l.y;
        }
      }
    }
    bitmapData.draw(cachedTextField, this._matrix, windowModel.dynamicStyleColor ?? null, null, null, false);
    if (o.vertical) {
      this._matrix.a = 1;
      this._matrix.b = 0;
      this._matrix.c = 0;
      this._matrix.d = 1;
      this._matrix.ty -= o.height;
    }
    cachedTextField.textColor = f;
  }
  isStateDrawable(e) {
    return e === 0;
  }
};

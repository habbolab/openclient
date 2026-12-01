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
  draw(e, t, r, a, s) {
    let o = e;
    let d = o.textStyle;
    if (d !== this._cachedTextStyle || this._cachedTextField == null) {
      this._cachedTextField = TextFieldCache.getTextFieldByStyle(d);
      this._cachedTextStyle = d;
    }
    let c = this._cachedTextField;
    this._matrix.tx = o.glyphOffsetX;
    this._matrix.ty = o.glyphOffsetY;
    this._matrix.a = 1;
    this._matrix.b = 0;
    this._matrix.c = 0;
    this._matrix.d = 1;
    c.text = o.text;
    let f = Number(d.color);
    c.textColor = o.hasTextColor ? o.textColor : f;
    c.antiAliasType = ___i.ADVANCED;
    c.gridFitType = GridFitType.PIXEL;
    if (o.vertical) {
      this._matrix.a = 0;
      this._matrix.b = -1;
      this._matrix.c = 1;
      this._matrix.d = 0;
      this._matrix.ty += o.height;
    }
    if ((Number(d.etchingColor) & 4278190080) !== 0) {
      LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM.redOffset = (Number(d.etchingColor) >> 16) & 255;
      LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM.greenOffset = (Number(d.etchingColor) >> 8) & 255;
      LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM.blueOffset = Number(d.etchingColor) & 255;
      let l = SkinRenderer.ETCHING_POSITION.get(String(d.etchingPosition));
      if (l != null) {
        if (o.vertical) {
          this._matrix.tx += l.y;
          this._matrix.ty -= l.x;
          t.draw(c, this._matrix, LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM, null, null, false);
          this._matrix.tx -= l.y;
          this._matrix.ty += l.x;
        } else {
          this._matrix.tx += l.x;
          this._matrix.ty += l.y;
          t.draw(c, this._matrix, LabelRenderer.TEXT_ETCHING_COLOR_TRANSFORM, null, null, false);
          this._matrix.tx -= l.x;
          this._matrix.ty -= l.y;
        }
      }
    }
    t.draw(c, this._matrix, e.dynamicStyleColor ?? null, null, null, false);
    if (o.vertical) {
      this._matrix.a = 1;
      this._matrix.b = 0;
      this._matrix.c = 0;
      this._matrix.d = 1;
      this._matrix.ty -= o.height;
    }
    c.textColor = f;
  }
  isStateDrawable(e) {
    return e === 0;
  }
};

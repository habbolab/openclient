var Scale9GridSprite = class extends FlashSprite {
  constructor(scale9Grid, sourceBitmapData, ownsSourceBitmapData = false) {
    super();
    this._scale9Grid = scale9Grid;
    this._sourceBitmapData = sourceBitmapData;
    this._ownsSourceBitmapData = ownsSourceBitmapData;
    this._bitmap_ = new Bitmap();
    this._fieldWidth = this._sourceBitmapData.width;
    this._fieldHeight = this._sourceBitmapData.height;
    this.addChild(this._bitmap_);
    this.render();
  }
  static {
    __name(this, "Scale9GridSprite");
  }
  _bitmap_;
  _renderedBitmapData = null;
  _fieldWidth;
  _fieldHeight;
  dispose() {
    this._bitmap_.bitmapData = null;
    this._renderedBitmapData?.dispose();
    this._renderedBitmapData = null;
    if (this._ownsSourceBitmapData) {
      this._sourceBitmapData.dispose();
    }
  }
  get width() {
    return this._fieldWidth;
  }
  set width(t) {
    this._fieldWidth = Math.max(1, Math.round(t));
    this.render();
  }
  get height() {
    return this._fieldHeight;
  }
  set height(t) {
    this._fieldHeight = Math.max(1, Math.round(t));
    this.render();
  }
  render() {
    this._renderedBitmapData?.dispose();
    let t = Math.max(1, this._fieldWidth);
    let r = Math.max(1, this._fieldHeight);
    let width = this._sourceBitmapData.width;
    let height = this._sourceBitmapData.height;
    let o = Math.max(0, Math.min(width, this._scale9Grid.left));
    let d = Math.max(0, Math.min(height, this._scale9Grid.top));
    let c = Math.max(0, width - this._scale9Grid.right);
    let f = Math.max(0, height - this._scale9Grid.bottom);
    let l = o;
    let b = d;
    let _ = c;
    let u = f;
    if (o + c > t) {
      let C = t / Math.max(1, o + c);
      l = Math.round(o * C);
      _ = Math.max(0, t - l);
    }
    if (d + f > r) {
      let C = r / Math.max(1, d + f);
      b = Math.round(d * C);
      u = Math.max(0, r - b);
    }
    let p = Math.max(0, width - o - c);
    let m = Math.max(0, height - d - f);
    let v = Math.max(0, t - l - _);
    let w = Math.max(0, r - b - u);
    let bitmapData = new BitmapData(t, r, true, 0);
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(0, 0, o, d),
      new FlashRectangle(0, 0, l, b),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(o, 0, p, d),
      new FlashRectangle(l, 0, v, b),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(o + p, 0, c, d),
      new FlashRectangle(l + v, 0, _, b),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(0, d, o, m),
      new FlashRectangle(0, b, l, w),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(o, d, p, m),
      new FlashRectangle(l, b, v, w),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(o + p, d, c, m),
      new FlashRectangle(l + v, b, _, w),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(0, d + m, o, f),
      new FlashRectangle(0, b + w, l, u),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(o, d + m, p, f),
      new FlashRectangle(l, b + w, v, u),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(o + p, d + m, c, f),
      new FlashRectangle(l + v, b + w, _, u),
    );
    this._renderedBitmapData = bitmapData;
    this._bitmap_.bitmapData = bitmapData;
  }
};

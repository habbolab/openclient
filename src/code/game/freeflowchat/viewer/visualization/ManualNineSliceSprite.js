var ManualNineSliceSprite = class ManualNineSliceSprite extends FlashSprite {
  static {
    __name(this, "ManualNineSliceSprite");
  }
  static ZERO_POINT = new FlashPoint();
  _bitmap_;
  _patches;
  _leftWidth;
  _centerWidth;
  _rightWidth;
  _topHeight;
  _centerHeight;
  _bottomHeight;
  _widthValue;
  _heightValue;
  constructor(e, bitmapData) {
    super();
    this.mouseEnabled = false;
    this.mouseChildren = false;
    this._leftWidth = Math.trunc(e.x);
    this._centerWidth = Math.trunc(e.width);
    this._rightWidth = bitmapData.width - Math.trunc(e.right);
    this._topHeight = Math.trunc(e.y);
    this._centerHeight = Math.trunc(e.height);
    this._bottomHeight = bitmapData.height - Math.trunc(e.bottom);
    this._widthValue = bitmapData.width;
    this._heightValue = bitmapData.height;
    this._patches = this.createPatches(bitmapData);
    this._bitmap_ = new Bitmap(null);
    this._bitmap_.smoothing = false;
    this.addChild(this._bitmap_);
    this.redraw();
  }
  dispose() {
    let bitmapData = this._bitmap_.bitmapData;
    this._bitmap_.bitmapData = null;
    bitmapData?.dispose();
    for (let t of this._patches) t?.dispose();
    this._patches.length = 0;
  }
  get width() {
    return this._widthValue;
  }
  set width(e) {
    let t = Math.max(this._leftWidth + this._rightWidth, Math.round(e));
    if (this._widthValue !== t) {
      this._widthValue = t;
      this.redraw();
    }
  }
  get height() {
    return this._heightValue;
  }
  set height(e) {
    let t = Math.max(this._topHeight + this._bottomHeight, Math.round(e));
    if (this._heightValue !== t) {
      this._heightValue = t;
      this.redraw();
    }
  }
  createPatches(bitmapData) {
    let t = new Array(9);
    t[0] = this.extractPatch(bitmapData, 0, 0, this._leftWidth, this._topHeight);
    t[1] = this.extractPatch(bitmapData, this._leftWidth, 0, this._centerWidth, this._topHeight);
    t[2] = this.extractPatch(bitmapData, this._leftWidth + this._centerWidth, 0, this._rightWidth, this._topHeight);
    t[3] = this.extractPatch(bitmapData, 0, this._topHeight, this._leftWidth, this._centerHeight);
    t[4] = this.extractPatch(bitmapData, this._leftWidth, this._topHeight, this._centerWidth, this._centerHeight);
    t[5] = this.extractPatch(
      bitmapData,
      this._leftWidth + this._centerWidth,
      this._topHeight,
      this._rightWidth,
      this._centerHeight,
    );
    t[6] = this.extractPatch(bitmapData, 0, this._topHeight + this._centerHeight, this._leftWidth, this._bottomHeight);
    t[7] = this.extractPatch(
      bitmapData,
      this._leftWidth,
      this._topHeight + this._centerHeight,
      this._centerWidth,
      this._bottomHeight,
    );
    t[8] = this.extractPatch(
      bitmapData,
      this._leftWidth + this._centerWidth,
      this._topHeight + this._centerHeight,
      this._rightWidth,
      this._bottomHeight,
    );
    return t;
  }
  extractPatch(bitmapData, t, r, a, s) {
    if (a <= 0 || s <= 0) return null;
    let bitmapData2 = new BitmapData(a, s, true, 0);
    bitmapData2.copyPixels(bitmapData, new FlashRectangle(t, r, a, s), ManualNineSliceSprite.ZERO_POINT);
    return bitmapData2;
  }
  redraw() {
    let e = Math.max(this._leftWidth + this._rightWidth, this._widthValue);
    let t = Math.max(this._topHeight + this._bottomHeight, this._heightValue);
    let r = e - this._leftWidth - this._rightWidth;
    let a = t - this._topHeight - this._bottomHeight;
    let bitmapData = new BitmapData(e, t, true, 0);
    this.drawPatch(bitmapData, this._patches[0], 0, 0, this._leftWidth, this._topHeight);
    this.drawPatch(bitmapData, this._patches[1], this._leftWidth, 0, r, this._topHeight);
    this.drawPatch(bitmapData, this._patches[2], this._leftWidth + r, 0, this._rightWidth, this._topHeight);
    this.drawPatch(bitmapData, this._patches[3], 0, this._topHeight, this._leftWidth, a);
    this.drawPatch(bitmapData, this._patches[4], this._leftWidth, this._topHeight, r, a);
    this.drawPatch(bitmapData, this._patches[5], this._leftWidth + r, this._topHeight, this._rightWidth, a);
    this.drawPatch(bitmapData, this._patches[6], 0, this._topHeight + a, this._leftWidth, this._bottomHeight);
    this.drawPatch(bitmapData, this._patches[7], this._leftWidth, this._topHeight + a, r, this._bottomHeight);
    this.drawPatch(
      bitmapData,
      this._patches[8],
      this._leftWidth + r,
      this._topHeight + a,
      this._rightWidth,
      this._bottomHeight,
    );
    this._bitmap_.bitmapData?.dispose();
    this._bitmap_.bitmapData = bitmapData;
  }
  drawPatch(e, t, r, a, s, o) {
    if (t == null || s <= 0 || o <= 0) return;
    if (t.width === s && t.height === o) {
      e.copyPixels(t, t.rect, new FlashPoint(r, a));
      return;
    }
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(s / t.width, o / t.height);
    flashMatrix.translate(r, a);
    e.draw(t, flashMatrix, null, null, new FlashRectangle(r, a, s, o), false);
  }
};

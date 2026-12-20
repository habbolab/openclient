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
  constructor(scale9Grid, bitmapData) {
    super();
    this.mouseEnabled = false;
    this.mouseChildren = false;
    this._leftWidth = Math.trunc(scale9Grid.x);
    this._centerWidth = Math.trunc(scale9Grid.width);
    this._rightWidth = bitmapData.width - Math.trunc(scale9Grid.right);
    this._topHeight = Math.trunc(scale9Grid.y);
    this._centerHeight = Math.trunc(scale9Grid.height);
    this._bottomHeight = bitmapData.height - Math.trunc(scale9Grid.bottom);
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
    for (let patch of this._patches) patch?.dispose();
    this._patches.length = 0;
  }
  get width() {
    return this._widthValue;
  }
  set width(newWidth) {
    let clampedWidth = Math.max(this._leftWidth + this._rightWidth, Math.round(newWidth));
    if (this._widthValue !== clampedWidth) {
      this._widthValue = clampedWidth;
      this.redraw();
    }
  }
  get height() {
    return this._heightValue;
  }
  set height(newHeight) {
    let clampedHeight = Math.max(this._topHeight + this._bottomHeight, Math.round(newHeight));
    if (this._heightValue !== clampedHeight) {
      this._heightValue = clampedHeight;
      this.redraw();
    }
  }
  createPatches(bitmapData) {
    let patches = new Array(9);
    patches[0] = this.extractPatch(bitmapData, 0, 0, this._leftWidth, this._topHeight);
    patches[1] = this.extractPatch(bitmapData, this._leftWidth, 0, this._centerWidth, this._topHeight);
    patches[2] = this.extractPatch(
      bitmapData,
      this._leftWidth + this._centerWidth,
      0,
      this._rightWidth,
      this._topHeight,
    );
    patches[3] = this.extractPatch(bitmapData, 0, this._topHeight, this._leftWidth, this._centerHeight);
    patches[4] = this.extractPatch(bitmapData, this._leftWidth, this._topHeight, this._centerWidth, this._centerHeight);
    patches[5] = this.extractPatch(
      bitmapData,
      this._leftWidth + this._centerWidth,
      this._topHeight,
      this._rightWidth,
      this._centerHeight,
    );
    patches[6] = this.extractPatch(
      bitmapData,
      0,
      this._topHeight + this._centerHeight,
      this._leftWidth,
      this._bottomHeight,
    );
    patches[7] = this.extractPatch(
      bitmapData,
      this._leftWidth,
      this._topHeight + this._centerHeight,
      this._centerWidth,
      this._bottomHeight,
    );
    patches[8] = this.extractPatch(
      bitmapData,
      this._leftWidth + this._centerWidth,
      this._topHeight + this._centerHeight,
      this._rightWidth,
      this._bottomHeight,
    );
    return patches;
  }
  extractPatch(bitmapData, x, y, width, height) {
    if (width <= 0 || height <= 0) return null;
    let bitmapData2 = new BitmapData(width, height, true, 0);
    bitmapData2.copyPixels(bitmapData, new FlashRectangle(x, y, width, height), ManualNineSliceSprite.ZERO_POINT);
    return bitmapData2;
  }
  redraw() {
    let totalWidth = Math.max(this._leftWidth + this._rightWidth, this._widthValue);
    let totalHeight = Math.max(this._topHeight + this._bottomHeight, this._heightValue);
    let centerWidth = totalWidth - this._leftWidth - this._rightWidth;
    let centerHeight = totalHeight - this._topHeight - this._bottomHeight;
    let bitmapData = new BitmapData(totalWidth, totalHeight, true, 0);
    this.drawPatch(bitmapData, this._patches[0], 0, 0, this._leftWidth, this._topHeight);
    this.drawPatch(bitmapData, this._patches[1], this._leftWidth, 0, centerWidth, this._topHeight);
    this.drawPatch(bitmapData, this._patches[2], this._leftWidth + centerWidth, 0, this._rightWidth, this._topHeight);
    this.drawPatch(bitmapData, this._patches[3], 0, this._topHeight, this._leftWidth, centerHeight);
    this.drawPatch(bitmapData, this._patches[4], this._leftWidth, this._topHeight, centerWidth, centerHeight);
    this.drawPatch(
      bitmapData,
      this._patches[5],
      this._leftWidth + centerWidth,
      this._topHeight,
      this._rightWidth,
      centerHeight,
    );
    this.drawPatch(
      bitmapData,
      this._patches[6],
      0,
      this._topHeight + centerHeight,
      this._leftWidth,
      this._bottomHeight,
    );
    this.drawPatch(
      bitmapData,
      this._patches[7],
      this._leftWidth,
      this._topHeight + centerHeight,
      centerWidth,
      this._bottomHeight,
    );
    this.drawPatch(
      bitmapData,
      this._patches[8],
      this._leftWidth + centerWidth,
      this._topHeight + centerHeight,
      this._rightWidth,
      this._bottomHeight,
    );
    this._bitmap_.bitmapData?.dispose();
    this._bitmap_.bitmapData = bitmapData;
  }
  drawPatch(target, patch, x, y, width, height) {
    if (patch == null || width <= 0 || height <= 0) return;
    if (patch.width === width && patch.height === height) {
      target.copyPixels(patch, patch.rect, new FlashPoint(x, y));
      return;
    }
    let flashMatrix = new FlashMatrix();
    flashMatrix.scale(width / patch.width, height / patch.height);
    flashMatrix.translate(x, y);
    target.draw(patch, flashMatrix, null, null, new FlashRectangle(x, y, width, height), false);
  }
};

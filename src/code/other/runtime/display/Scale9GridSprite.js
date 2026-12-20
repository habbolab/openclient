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
  set width(value) {
    this._fieldWidth = Math.max(1, Math.round(value));
    this.render();
  }
  get height() {
    return this._fieldHeight;
  }
  set height(value) {
    this._fieldHeight = Math.max(1, Math.round(value));
    this.render();
  }
  render() {
    this._renderedBitmapData?.dispose();
    let targetWidth = Math.max(1, this._fieldWidth);
    let targetHeight = Math.max(1, this._fieldHeight);
    let width = this._sourceBitmapData.width;
    let height = this._sourceBitmapData.height;
    let sourceLeft = Math.max(0, Math.min(width, this._scale9Grid.left));
    let sourceTop = Math.max(0, Math.min(height, this._scale9Grid.top));
    let sourceRight = Math.max(0, width - this._scale9Grid.right);
    let sourceBottom = Math.max(0, height - this._scale9Grid.bottom);
    let destLeft = sourceLeft;
    let destTop = sourceTop;
    let destRight = sourceRight;
    let destBottom = sourceBottom;
    if (sourceLeft + sourceRight > targetWidth) {
      let scaleX = targetWidth / Math.max(1, sourceLeft + sourceRight);
      destLeft = Math.round(sourceLeft * scaleX);
      destRight = Math.max(0, targetWidth - destLeft);
    }
    if (sourceTop + sourceBottom > targetHeight) {
      let scaleY = targetHeight / Math.max(1, sourceTop + sourceBottom);
      destTop = Math.round(sourceTop * scaleY);
      destBottom = Math.max(0, targetHeight - destTop);
    }
    let sourceCenterWidth = Math.max(0, width - sourceLeft - sourceRight);
    let sourceCenterHeight = Math.max(0, height - sourceTop - sourceBottom);
    let destCenterWidth = Math.max(0, targetWidth - destLeft - destRight);
    let destCenterHeight = Math.max(0, targetHeight - destTop - destBottom);
    let bitmapData = new BitmapData(targetWidth, targetHeight, true, 0);
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(0, 0, sourceLeft, sourceTop),
      new FlashRectangle(0, 0, destLeft, destTop),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(sourceLeft, 0, sourceCenterWidth, sourceTop),
      new FlashRectangle(destLeft, 0, destCenterWidth, destTop),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(sourceLeft + sourceCenterWidth, 0, sourceRight, sourceTop),
      new FlashRectangle(destLeft + destCenterWidth, 0, destRight, destTop),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(0, sourceTop, sourceLeft, sourceCenterHeight),
      new FlashRectangle(0, destTop, destLeft, destCenterHeight),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(sourceLeft, sourceTop, sourceCenterWidth, sourceCenterHeight),
      new FlashRectangle(destLeft, destTop, destCenterWidth, destCenterHeight),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(sourceLeft + sourceCenterWidth, sourceTop, sourceRight, sourceCenterHeight),
      new FlashRectangle(destLeft + destCenterWidth, destTop, destRight, destCenterHeight),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(0, sourceTop + sourceCenterHeight, sourceLeft, sourceBottom),
      new FlashRectangle(0, destTop + destCenterHeight, destLeft, destBottom),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(sourceLeft, sourceTop + sourceCenterHeight, sourceCenterWidth, sourceBottom),
      new FlashRectangle(destLeft, destTop + destCenterHeight, destCenterWidth, destBottom),
    );
    drawScaledBitmapRegion(
      bitmapData,
      this._sourceBitmapData,
      new FlashRectangle(sourceLeft + sourceCenterWidth, sourceTop + sourceCenterHeight, sourceRight, sourceBottom),
      new FlashRectangle(destLeft + destCenterWidth, destTop + destCenterHeight, destRight, destBottom),
    );
    this._renderedBitmapData = bitmapData;
    this._bitmap_.bitmapData = bitmapData;
  }
};

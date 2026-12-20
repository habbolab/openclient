var WaitIndicator = class WaitIndicator extends FlashSprite {
  constructor(style) {
    super();
    this._style = style;
    let white = 4294967295;
    let bitmapData = new BitmapData(4, 4, true, 0);
    bitmapData.setVector(new FlashRectangle(0, 0, 4, 4), [
      0,
      white,
      white,
      0,
      white,
      white,
      white,
      white,
      white,
      white,
      white,
      white,
      0,
      white,
      white,
      0,
    ]);
    for (let i = 0; i < WaitIndicator.DOT_COUNT; i++) {
      let bitmap = new Bitmap(bitmapData);
      let radius = this._style === LoaderUI.STYLE_ILLUMINA ? 12 : 8;
      this.addChild(bitmap);
      bitmap.x = Math.trunc(radius * Math.sin((i * Math.PI * 2) / WaitIndicator.DOT_COUNT)) - 3;
      bitmap.y = Math.trunc(radius * Math.cos((i * Math.PI * 2) / WaitIndicator.DOT_COUNT)) - 3;
    }
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
  }
  static {
    __name(this, "WaitIndicator");
  }
  static DOT_COUNT = 8;
  _disposed = false;
  circleShade(index) {
    let shade = index / WaitIndicator.DOT_COUNT - getTimer() * 0.001;
    shade -= Math.floor(shade);
    shade = this._style === LoaderUI.STYLE_ILLUMINA ? 48 + (192 * shade) / 255 : shade;
    return this._style === LoaderUI.STYLE_ILLUMINA
      ? new ColorTransform(shade, shade, shade)
      : new ColorTransform(1, 1, 1, shade);
  }
  onAddedToStage = __name((event) => {
    this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.stage?.addEventListener(FlashEvent.ENTER_FRAME, this.onEnterFrame);
  }, "onAddedToStage");
  onEnterFrame = __name((event) => {
    this.graphics.clear();
    for (let i = 0; i < WaitIndicator.DOT_COUNT; i++) this.getChildAt(i).transform.colorTransform = this.circleShade(i);
  }, "onEnterFrame");
  dispose() {
    if (!this._disposed) {
      this.stage?.removeEventListener(FlashEvent.ENTER_FRAME, this.onEnterFrame);
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
};

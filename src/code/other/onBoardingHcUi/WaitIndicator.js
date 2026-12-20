var WaitIndicator = class WaitIndicator extends FlashSprite {
  constructor(style) {
    super();
    this._style = style;
    let r = 4294967295;
    let bitmapData = new BitmapData(4, 4, true, 0);
    bitmapData.setVector(new FlashRectangle(0, 0, 4, 4), [0, r, r, 0, r, r, r, r, r, r, r, r, 0, r, r, 0]);
    for (let i = 0; i < WaitIndicator.DOT_COUNT; i++) {
      let bitmap = new Bitmap(bitmapData);
      let d = this._style === LoaderUI.STYLE_ILLUMINA ? 12 : 8;
      this.addChild(bitmap);
      bitmap.x = Math.trunc(d * Math.sin((i * Math.PI * 2) / WaitIndicator.DOT_COUNT)) - 3;
      bitmap.y = Math.trunc(d * Math.cos((i * Math.PI * 2) / WaitIndicator.DOT_COUNT)) - 3;
    }
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
  }
  static {
    __name(this, "WaitIndicator");
  }
  static DOT_COUNT = 8;
  _disposed = false;
  circleShade(t) {
    let r = t / WaitIndicator.DOT_COUNT - getTimer() * 0.001;
    r -= Math.floor(r);
    r = this._style === LoaderUI.STYLE_ILLUMINA ? 48 + (192 * r) / 255 : r;
    return this._style === LoaderUI.STYLE_ILLUMINA ? new ColorTransform(r, r, r) : new ColorTransform(1, 1, 1, r);
  }
  onAddedToStage = __name((t) => {
    this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.stage?.addEventListener(FlashEvent.ENTER_FRAME, this.onEnterFrame);
  }, "onAddedToStage");
  onEnterFrame = __name((t) => {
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

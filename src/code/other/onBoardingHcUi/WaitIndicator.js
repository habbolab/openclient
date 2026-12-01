var WaitIndicator = class WaitIndicator extends FlashSprite {
  constructor(t) {
    super();
    this._style = t;
    let r = 4294967295;
    let a = new BitmapData(4, 4, true, 0);
    a.setVector(new FlashRectangle(0, 0, 4, 4), [0, r, r, 0, r, r, r, r, r, r, r, r, 0, r, r, 0]);
    for (let s = 0; s < WaitIndicator.DOT_COUNT; s++) {
      let o = new Bitmap(a);
      let d = this._style === LoaderUI.STYLE_ILLUMINA ? 12 : 8;
      this.addChild(o);
      o.x = Math.trunc(d * Math.sin((s * Math.PI * 2) / WaitIndicator.DOT_COUNT)) - 3;
      o.y = Math.trunc(d * Math.cos((s * Math.PI * 2) / WaitIndicator.DOT_COUNT)) - 3;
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
    for (let r = 0; r < WaitIndicator.DOT_COUNT; r++) this.getChildAt(r).transform.colorTransform = this.circleShade(r);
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

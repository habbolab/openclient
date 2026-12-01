var Dimmer = class extends FlashSprite {
  static {
    __name(this, "Dimmer");
  }
  _fill;
  _bitmap_;
  constructor() {
    super();
    let e = 0.75;
    let t = 0.06;
    let r = 1 - (1 - e) * (1 - t);
    let a = Math.trunc((255 * t) / r);
    this._fill = new BitmapData(2, 2, true, (Math.trunc(e * 255) << 24) >>> 0);
    this._fill.setPixel32(0, 0, ((Math.trunc(r * 255) << 24) + a * 65793) >>> 0);
    this._bitmap_ = new Bitmap();
    this.addChild(this._bitmap_);
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.handleRemovedFromStage);
  }
  handleRemovedFromStage = __name((e) => {
    this.stage?.removeEventListener(FlashEvent.RESIZE, this.onStageResize);
  }, "handleRemovedFromStage");
  onAddedToStage = __name((e) => {
    this.stage?.addEventListener(FlashEvent.RESIZE, this.onStageResize);
    this.onStageResize(null);
  }, "onAddedToStage");
  onStageResize = __name((e) => {
    let t = this.stage;
    if (t == null) return;
    let r = new BitmapData(t.stageWidth, t.stageHeight, true, 0);
    for (let a = 0; a < t.stageHeight; a++)
      for (let s = 0; s < t.stageWidth; s++)
        r.setPixel32(s, a, this._fill.getPixel32(s % this._fill.width, a % this._fill.height));
    this._bitmap_.bitmapData = r;
    this.width = t.stageWidth;
    this.height = t.stageHeight;
    this.x = -Math.trunc(this.width / 2);
    this.y = -Math.trunc(this.height / 2);
  }, "onStageResize");
};

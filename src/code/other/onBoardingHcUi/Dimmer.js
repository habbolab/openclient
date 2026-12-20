var Dimmer = class extends FlashSprite {
  static {
    __name(this, "Dimmer");
  }
  _fill;
  _bitmap_;
  constructor() {
    super();
    let baseAlpha = 0.75;
    let overlayAlpha = 0.06;
    let combinedAlpha = 1 - (1 - baseAlpha) * (1 - overlayAlpha);
    let overlayChannel = Math.trunc((255 * overlayAlpha) / combinedAlpha);
    this._fill = new BitmapData(2, 2, true, (Math.trunc(baseAlpha * 255) << 24) >>> 0);
    this._fill.setPixel32(0, 0, ((Math.trunc(combinedAlpha * 255) << 24) + overlayChannel * 65793) >>> 0);
    this._bitmap_ = new Bitmap();
    this.addChild(this._bitmap_);
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.handleRemovedFromStage);
  }
  handleRemovedFromStage = __name((event) => {
    this.stage?.removeEventListener(FlashEvent.RESIZE, this.onStageResize);
  }, "handleRemovedFromStage");
  onAddedToStage = __name((event) => {
    this.stage?.addEventListener(FlashEvent.RESIZE, this.onStageResize);
    this.onStageResize(null);
  }, "onAddedToStage");
  onStageResize = __name((event) => {
    let stage = this.stage;
    if (stage == null) return;
    let bitmapData = new BitmapData(stage.stageWidth, stage.stageHeight, true, 0);
    for (let i = 0; i < stage.stageHeight; i++)
      for (let j = 0; j < stage.stageWidth; j++)
        bitmapData.setPixel32(j, i, this._fill.getPixel32(j % this._fill.width, i % this._fill.height));
    this._bitmap_.bitmapData = bitmapData;
    this.width = stage.stageWidth;
    this.height = stage.stageHeight;
    this.x = -Math.trunc(this.width / 2);
    this.y = -Math.trunc(this.height / 2);
  }, "onStageResize");
};

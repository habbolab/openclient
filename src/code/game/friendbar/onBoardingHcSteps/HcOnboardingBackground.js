var HcOnboardingBackground = class extends FlashSprite {
  static {
    __name(this, "Background");
  }
  _disposed = false;
  _backgroundTileBitmap = null;
  _lines = null;
  constructor() {
    super();
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.handleRemovedFromStage);
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      for (; this.numChildren > 0;) this.removeChildAt(0);
      this._backgroundTileBitmap?.dispose();
      this._backgroundTileBitmap = null;
      this._lines = null;
      this._disposed = true;
    }
  }
  resize() {
    if (this.stage == null) return;
    this.graphics.clear();
    let flashMatrix = new FlashMatrix();
    flashMatrix.createGradientBox(50, 100, 0, 0, 0);
    flashMatrix.rotate(Math.PI / 2);
    flashMatrix.scale(this.stage.stageWidth / 50, this.stage.stageHeight / 100);
    this.graphics.beginGradientFill_("linear", [809599, 801381], [1, 1], [127, 255], flashMatrix, "pad");
    this.graphics.drawRect(0, 0, this.stage.stageWidth, this.stage.stageHeight);
    this.graphics.endFill();
    if (this._lines != null && this._backgroundTileBitmap != null) {
      this._lines.graphics.clear();
      this._lines.graphics.beginBitmapFill(this._backgroundTileBitmap);
      this._lines.graphics.drawRect(0, 0, this.stage.stageWidth, this.stage.stageHeight);
      this._lines.graphics.endFill();
    }
  }
  onAddedToStage = __name((event) => {
    this._lines = new FlashSprite();
    this._backgroundTileBitmap = getOnboardingBitmapData("hitchTile_png");
    this.addChild(this._lines);
    this.resize();
  }, "onAddedToStage");
  handleRemovedFromStage = __name((event) => {}, "handleRemovedFromStage");
};

var Background = class extends FlashSprite {
  static {
    __name(this, "Background");
  }
  _backgroundTileBitmap = null;
  _backgroundImageBitmap = null;
  _loginBackgroundTileBitmap = null;
  _previewerDisposed = false;
  constructor() {
    super();
    this.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.handleRemovedFromStage);
  }
  get disposed() {
    return this._previewerDisposed;
  }
  dispose() {
    if (!this._previewerDisposed) {
      for (
        this._previewerDisposed = true,
          this.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage),
          this.removeEventListener(FlashEvent.REMOVED_FROM_STAGE, this.handleRemovedFromStage);
        this.numChildren > 0;
      )
        this.removeChildAt(0);
      this._backgroundTileBitmap?.dispose();
      this._backgroundTileBitmap = null;
      this._backgroundImageBitmap = null;
      this._loginBackgroundTileBitmap = null;
    }
  }
  resize() {
    if (this.stage == null || this._backgroundImageBitmap == null || this._loginBackgroundTileBitmap == null) return;
    let width = Math.max(1, Math.ceil(this.stage.stageWidth));
    let height = Math.max(1, Math.ceil(this.stage.stageHeight));
    this._backgroundImageBitmap.bitmapData = createVerticalGradientBitmap(width, height, 809599, 801381);
    this._loginBackgroundTileBitmap.bitmapData =
      this._backgroundTileBitmap != null ? createTiledBitmap(width, height, this._backgroundTileBitmap) : null;
  }
  onAddedToStage = __name((event) => {
    if (this._backgroundImageBitmap == null) {
      this._backgroundTileBitmap = getAirAssetBitmap("hitchTile_png");
      this._backgroundImageBitmap = new Bitmap();
      this._loginBackgroundTileBitmap = new Bitmap();
      this.addChild(this._backgroundImageBitmap);
      this.addChild(this._loginBackgroundTileBitmap);
      this.resize();
    }
  }, "onAddedToStage");
  handleRemovedFromStage = __name((event) => {}, "handleRemovedFromStage");
};

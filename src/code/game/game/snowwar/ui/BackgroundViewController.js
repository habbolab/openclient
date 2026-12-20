var BackgroundViewController = class {
  constructor(gameEngine) {
    this._gameEngine = gameEngine;
  }
  static {
    __name(this, "BackgroundViewController");
  }
  _disposed = false;
  _background = null;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    this._background?.dispose();
    this._background = null;
    this._disposed = true;
  }
  get background() {
    if (this._background == null) {
      this.createView();
    }
    return this._background;
  }
  createView() {
    let desktop = this._gameEngine.windowManager?.getDesktop(0);
    this._background = SnowWarWindowUtils.createWindow("snowwar_loading_background_xml", 1);
    !(desktop == null || this._background == null) &&
      ((this._background.width = desktop.width),
      (this._background.height = desktop.height),
      desktop.addChildAt(this._background, 0),
      this.setBitmap("bg_sky", "sky", this._background),
      this.setBitmap("bg_sunshine", "sunshine", this._background),
      this.setBitmap("bg_vista_1", "vista_1", this._background, true),
      this.setBitmap("bg_vista_2", "vista_2", this._background, true),
      this.setBitmap("bg_vista_3", "vista_3", this._background, true));
  }
  setBitmap(assetName, childName, parentWindow, tiled = false) {
    let assetByName = this._gameEngine.assets?.getAssetByName(assetName);
    let childByName = parentWindow.findChildByName(childName);
    let content = assetByName?.content;
    if (!(childByName == null || content == null)) {
      if (tiled) {
        let bitmapData = new BitmapData(parentWindow.width, content.height, true, 0);
        for (let i = 0; i < Math.floor(parentWindow.width / content.width) + 1; i++)
          bitmapData.copyPixels(content, content.rect, new FlashPoint(i * content.width, 0));
        childByName.bitmap = bitmapData;
        return;
      }
      childByName.bitmap = content;
      childByName.disposesBitmap = false;
    }
  }
};

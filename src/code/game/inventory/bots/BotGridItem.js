var BotGridItem = class BotGridItem {
  constructor(view, data, assets, assetLibraryCollection, isUnseen) {
    this._view = view;
    this._data = data;
    this._assets = assets;
    this._isUnseen = isUnseen;
    if (this._view == null || this._data == null || this._assets == null || assetLibraryCollection == null) return;
    let content = this._assets.getAssetByName("inventory_thumb_xml")?.content;
    if (content == null || ((this._window = assetLibraryCollection.buildFromXML(content)), this._window == null))
      return;
    this._window.procedure = (...args) => this.eventHandler(args[0], args[1]);
    let gridItemImage = this._view.getGridItemImage(this._data);
    this.setImage(gridItemImage);
    this.updateStatusGraphics();
  }
  static {
    __name(this, "BotGridItem");
  }
  static THUMB_COLOR_NORMAL = 13421772;
  static THUMB_COLOR_UNSEEN = 10275685;
  _window = null;
  _bGCOLOR = null;
  _isSelected = false;
  _mouseButtonDown = false;
  get window() {
    return this._window;
  }
  get data() {
    return this._data;
  }
  dispose() {
    this._assets = null;
    this._view = null;
    this._data = null;
    this._bGCOLOR = null;
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
    }
  }
  setImage(bitmapData) {
    let bitmap = this._window?.findChildByName("bitmap");
    if (bitmap == null || bitmapData == null) return;
    let centeredBitmapData = new BitmapData(bitmap.width, bitmap.height, true, 0);
    centeredBitmapData.copyPixels(
      bitmapData,
      bitmapData.rect,
      new FlashPoint(
        centeredBitmapData.width / 2 - bitmapData.width / 2,
        centeredBitmapData.height / 2 - bitmapData.height / 2,
      ),
    );
    bitmap.bitmap?.dispose();
    bitmap.bitmap = centeredBitmapData;
  }
  setUnseen(isUnseen) {
    if (this._isUnseen !== isUnseen) {
      this._isUnseen = isUnseen;
      this.updateStatusGraphics();
    }
  }
  setSelected(isSelected) {
    if (this._isSelected !== isSelected) {
      this._isSelected = isSelected;
      if (this._window == null) return;
      this.updateStatusGraphics();
    }
  }
  eventHandler(windowEvent, windowModel) {
    switch (windowEvent?.type) {
      case WindowMouseEvent.DOWN:
        this._view?.setSelectedGridItem(this);
        this._mouseButtonDown = true;
        break;
      case WindowMouseEvent.UP:
        this._mouseButtonDown = false;
        break;
      case WindowMouseEvent.OUT:
        if (this._mouseButtonDown) {
          this._mouseButtonDown = false;
          this._view?.placeItemToRoom(this._data?.id ?? 0, true);
        }
        break;
    }
  }
  updateStatusGraphics() {
    let outline = this._window?.findChildByName("outline");
    if (outline != null) {
      outline.visible = this._isSelected;
    }
    if (this._bGCOLOR == null) {
      this._bGCOLOR = this._window?.findChildByTag("BG_COLOR") ?? null;
    }
    if (this._bGCOLOR != null) {
      this._bGCOLOR.color = this._isUnseen ? BotGridItem.THUMB_COLOR_UNSEEN : BotGridItem.THUMB_COLOR_NORMAL;
    }
  }
};

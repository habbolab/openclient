var MessengerHabbiconPickerTileView = class MessengerHabbiconPickerTileView {
  constructor(template, entry, selectCallback, windowManagerComponent, unseenCallback, wheelHandler) {
    this._entry = entry;
    this._selectCallback = selectCallback;
    this._wheelHandler = wheelHandler;
    this._window = template.clone();
    this.addWheelListener(this._window);
    this.addWheelListener(this.background);
    this.addWheelListener(this.bitmap);
    let hasEntry = this._entry != null;
    this.background.color = hasEntry
      ? MessengerHabbiconPickerTileView.SLOT_FILLED_COLOR
      : MessengerHabbiconPickerTileView.SLOT_EMPTY_COLOR;
    this.background.blend = hasEntry ? 0.85 : 0.4;
    this._window.mouseThreshold = hasEntry ? 0 : 10;
    this._window.toolTipCaption = hasEntry ? this._entry.name : "";
    if (this._entry == null) {
      this.bitmap.visible = false;
      return;
    }
    if (hasEntry) {
      this._window.addEventListener(WindowMouseEvent.CLICK, this.onClicked);
      this._window.addEventListener(WindowMouseEvent.OVER, this.onHovered);
      this._window.addEventListener(WindowMouseEvent.OUT, this.onWindowOut);
    }
    this.refreshBitmap();
    this.addUnseenCounter(windowManagerComponent, unseenCallback);
  }
  static {
    __name(this, "MessengerHabbiconPickerTileView");
  }
  static SLOT_FILLED_COLOR = 4294967295;
  static SLOT_EMPTY_COLOR = 4292730333;
  static SLOT_FILLED_HOVER_COLOR = 4293848814;
  _window;
  _unseenCounter = null;
  _listeningForAssets = false;
  _disposed = false;
  get window() {
    return this._window;
  }
  clearUnseenCounterForHabbicon(habbiconId) {
    if (this._entry != null && this._entry.habbiconId === habbiconId) {
      this.removeUnseenCounter();
    }
  }
  dispose() {
    if (!this._disposed) {
      if (this._listeningForAssets) {
        HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onAssetsLoaded);
        this._listeningForAssets = false;
      }
      if (this._window != null) {
        if (this._window.parent != null) {
          this._window.parent.removeChild(this._window);
        }
        this.removeWheelListener(this._window);
        this.removeWheelListener(this.background);
        this.removeWheelListener(this.bitmap);
        this._window.removeEventListener(WindowMouseEvent.CLICK, this.onClicked);
        this._window.removeEventListener(WindowMouseEvent.OVER, this.onHovered);
        this._window.removeEventListener(WindowMouseEvent.OUT, this.onWindowOut);
        this.removeUnseenCounter();
        this.clearBitmap();
        this._window.dispose();
        this._window = null;
      }
      this._entry = null;
      this._selectCallback = null;
      this._wheelHandler = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  refreshBitmap() {
    this.clearBitmap();
    let previewBitmap = HabbiconAssetManager.getPreviewBitmap(this._entry.habbiconId, false);
    if (previewBitmap == null) {
      this.bitmap.bitmap = new BitmapData(40, 40, true, 0);
      this.bitmap.visible = true;
      this.bitmap.invalidate();
      if (!this._listeningForAssets) {
        HabbiconAssetManager.addEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onAssetsLoaded);
        this._listeningForAssets = true;
      }
      return;
    }
    this.bitmap.bitmap = previewBitmap.clone();
    this.bitmap.visible = true;
    this.bitmap.invalidate();
  }
  addUnseenCounter(windowManagerComponent, callback) {
    if (windowManagerComponent == null || callback == null || !callback(this._entry.habbiconId)) return;
    this._unseenCounter = windowManagerComponent.createUnseenItemCounter();
    let valueElement = this._unseenCounter.findChildByName(CounterElementEnum.VALUE_ELEMENT_NAME);
    if (valueElement != null) {
      valueElement.caption = "1";
    }
    this._unseenCounter.x = this._window.width - this._unseenCounter.width - 1;
    this._unseenCounter.y = 1;
    this._window.addChild(this._unseenCounter);
  }
  removeUnseenCounter() {
    if (this._unseenCounter != null) {
      if (this._unseenCounter.parent != null) {
        this._unseenCounter.parent.removeChild(this._unseenCounter);
      }
      this._unseenCounter.dispose();
      this._unseenCounter = null;
    }
  }
  onAssetsLoaded = __name((event) => {
    HabbiconAssetManager.removeEventListener(HabbiconAssetManager.ASSETS_LOADED, this.onAssetsLoaded);
    this._listeningForAssets = false;
    if (!this._disposed) {
      this.refreshBitmap();
    }
  }, "onAssetsLoaded");
  onClicked = __name((event) => {
    this._selectCallback?.(this._entry.habbiconId, event.shiftKey);
  }, "onClicked");
  onHovered = __name((event) => {
    this.background.color = MessengerHabbiconPickerTileView.SLOT_FILLED_HOVER_COLOR;
  }, "onHovered");
  onWindowOut = __name((event) => {
    this.background.color = MessengerHabbiconPickerTileView.SLOT_FILLED_COLOR;
  }, "onWindowOut");
  addWheelListener(windowModel) {
    if (!(windowModel == null || this._wheelHandler == null)) {
      windowModel.addEventListener(WindowMouseEvent.WHEEL, this._wheelHandler);
      windowModel.addEventListener(WindowMouseEvent.WHEEL_HORIZONTAL, this._wheelHandler);
    }
  }
  removeWheelListener(windowModel) {
    if (!(windowModel == null || this._wheelHandler == null)) {
      windowModel.removeEventListener(WindowMouseEvent.WHEEL, this._wheelHandler);
      windowModel.removeEventListener(WindowMouseEvent.WHEEL_HORIZONTAL, this._wheelHandler);
    }
  }
  clearBitmap() {
    if (this.bitmap != null && this.bitmap.bitmap != null) {
      this.bitmap.bitmap.dispose();
      this.bitmap.bitmap = null;
    }
  }
  get bitmap() {
    return this._window.findChildByName("habbicon_icon");
  }
  get background() {
    return this._window.findChildByName("habbicon_item_bg");
  }
};

var WiredChestWiredUpdateConfirmationView = class {
  constructor(settings) {
    this._settings = settings;
    this._windowManager = this._settings.chestController.windowManager;
    this._window = this._windowManager.buildFromXML(
      this._settings.chestController.assets.getAssetByName("chest_wired_upgrade_xml")?.content,
      WiredChestWrapperView.DESKTOP_WINDOW_LAYER,
    );
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.cancelButton.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.buyButton.addEventListener(WindowMouseEvent.CLICK, this.onBuyClicked);
  }
  static {
    __name(this, "WiredChestWiredUpdateConfirmationView");
  }
  _disposed = false;
  _window;
  _windowManager;
  _chestId = 0;
  _chestType = 0;
  _chestItemType = 0;
  _isRookieChest = false;
  onBuyClicked = __name(() => {
    this.buyButton.disable();
    this._settings.confirmUpgrade();
  }, "onBuyClicked");
  initialize(chestId, chestType, chestItemType, isRookieChest) {
    this._chestId = chestId;
    this._chestType = chestType;
    this._chestItemType = chestItemType;
    this._isRookieChest = isRookieChest;
    this.updateUI();
  }
  updateUI() {
    this.buyButton.enable();
    this.cancelButton.enable();
    let chestController = this._settings.chestController;
    let furnitureImage = chestController.roomEvents.roomEngine.getFurnitureImage(
      this._chestItemType,
      new Vector3d(90, 0, 0),
      64,
      this,
    );
    if (furnitureImage?.data != null) {
      this.showChestPreview(furnitureImage.data);
    }
    let errorKey = null;
    if (this._isRookieChest) {
      errorKey = "wiredchests.upgrade.wired.error.reason.rookie_chest";
    }
    this.errorText.visible = errorKey != null;
    if (errorKey != null) {
      this.buyButton.disable();
      this.errorText.text = chestController.localization.getLocalizationWithParams(
        "wiredchests.upgrade.wired.error",
        "",
        "reason",
        chestController.localization.getLocalization(errorKey),
      );
    }
  }
  showChestPreview(bitmapData) {
    this.productImage.bitmap = bitmapData;
  }
  show() {
    if (this._window != null && this._window.parent == null) {
      this._windowManager.getDesktop(WiredChestWrapperView.DESKTOP_WINDOW_LAYER)?.addChild(this._window);
    }
    this._window?.center();
    this._window?.activate();
  }
  hide() {
    if (this._window != null && this._window.parent != null) {
      this._windowManager.getDesktop(WiredChestWrapperView.DESKTOP_WINDOW_LAYER)?.removeChild(this._window);
    }
  }
  onWindowClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.hide();
    }
  }, "onWindowClose");
  imageReady(imageId, bitmapData) {
    this.showChestPreview(bitmapData);
  }
  imageFailed(imageId) {
    this.showChestPreview(null);
  }
  dispose() {
    if (!this._disposed) {
      this.hide();
      this._window?.dispose();
      this._window = null;
      this._windowManager = null;
      this._settings = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get productImage() {
    return this._window.findChildByName("product_image");
  }
  get errorText() {
    return this._window.findChildByName("error_text");
  }
  get cancelButton() {
    return this._window.findChildByName("cancel_button");
  }
  get buyButton() {
    return this._window.findChildByName("buy_button");
  }
};

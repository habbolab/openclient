var WiredChestWiredUpdateConfirmationView = class {
  constructor(e) {
    this._settings = e;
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
  initialize(e, t, r, a) {
    this._chestId = e;
    this._chestType = t;
    this._chestItemType = r;
    this._isRookieChest = a;
    this.updateUI();
  }
  updateUI() {
    this.buyButton.enable();
    this.cancelButton.enable();
    let e = this._settings.chestController;
    let t = e.roomEvents.roomEngine.getFurnitureImage(this._chestItemType, new Vector3d(90, 0, 0), 64, this);
    if (t?.data != null) {
      this.showChestPreview(t.data);
    }
    let r = null;
    if (this._isRookieChest) {
      r = "wiredchests.upgrade.wired.error.reason.rookie_chest";
    }
    this.errorText.visible = r != null;
    if (r != null) {
      this.buyButton.disable();
      this.errorText.text = e.localization.getLocalizationWithParams(
        "wiredchests.upgrade.wired.error",
        "",
        "reason",
        e.localization.getLocalization(r),
      );
    }
  }
  showChestPreview(e) {
    this.productImage.bitmap = e;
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
  onWindowClose = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.hide();
    }
  }, "onWindowClose");
  imageReady(e, t) {
    this.showChestPreview(t);
  }
  imageFailed(e) {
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

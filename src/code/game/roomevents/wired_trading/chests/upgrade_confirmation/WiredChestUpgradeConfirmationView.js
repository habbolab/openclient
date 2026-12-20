var WiredChestUpgradeConfirmationView = class {
  constructor(controller) {
    this._controller = controller;
    this._window = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("chest_upgrade_xml")?.content,
      WiredChestWrapperView.DESKTOP_WINDOW_LAYER,
    );
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.cancelButton.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.buyButton.addEventListener(WindowMouseEvent.CLICK, this.onBuyClicked);
    this.amountSelection.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onAmountSelected);
    this._upgradeResultEvent = new UpgradeChestResultMessageEvent((event) => this.onUpgradeChestResult(event));
    this._controller.addMessageEvent(this._upgradeResultEvent);
  }
  static {
    __name(this, "WiredChestUpgradeConfirmationView");
  }
  _disposed = false;
  _window;
  _upgradeResultEvent;
  _chestId = 0;
  _chestType = 0;
  _chestItemType = 0;
  _currentCapacityLevel = 0;
  onUpgradeChestResult(upgradeChestResultMessageEvent) {
    let resultCode = upgradeChestResultMessageEvent.getParser().resultCode;
    if (resultCode === UpgradeChestResultMessageParser.SUCCESS)
      this._controller.roomEvents.notifications.addItem("${wiredchests.upgrade.result.success}", NotificationType.INFO);
    else {
      let localization = this._controller.localization.getLocalization(
        `wiredchests.upgrade.result.error.${resultCode}`,
      );
      let localizationWithParams = this._controller.localization.getLocalizationWithParams(
        "wiredchests.upgrade.result.error",
        "",
        "reason",
        localization,
      );
      this._controller.roomEvents.notifications.addItem(localizationWithParams, NotificationType.INFO);
    }
    this.hide();
  }
  onBuyClicked = __name(() => {
    this.buyButton.disable();
    this._controller.send(new UpgradeChestMessageComposer(this._chestId, this.amountSelection.selection + 1));
  }, "onBuyClicked");
  initialize(chestId, chestType, chestItemType, currentCapacityLevel) {
    this._chestId = chestId;
    this._chestType = chestType;
    this._chestItemType = chestItemType;
    this._currentCapacityLevel = currentCapacityLevel;
    this.initializeDropMenu();
    this.updateUI();
  }
  initializeDropMenu() {
    let e = this._chestType === WiredChestType.TYPE_COIN ? "coins" : "furni";
    let integer = this._controller.getInteger(`wired.${e}_chest.max_upgrades`, 0);
    let r = ["1"];
    let a = 2;
    let s = this._currentCapacityLevel + 2;
    for (; s <= integer;) {
      r.push(String(a));
      a += 1;
      s += 1;
    }
    this.amountSelection.populate(r);
    this.amountSelection.selection = 0;
    RoomEventsUtil.disableSection(this.amountSelection, this._currentCapacityLevel >= integer);
  }
  onAmountSelected = __name(() => {
    this.updateUI();
  }, "onAmountSelected");
  updateUI() {
    let e = this.amountSelection.selection + 1;
    this.buyButton.enable();
    this.cancelButton.enable();
    let furnitureImage = this._controller.roomEvents.roomEngine.getFurnitureImage(
      this._chestItemType,
      new Vector3d(90, 0, 0),
      64,
      this,
    );
    if (furnitureImage?.data != null) {
      this.showChestPreview(furnitureImage.data);
    }
    let r = null;
    let a = this._chestType === WiredChestType.TYPE_COIN ? "coins" : "furni";
    let integer = this._controller.getInteger(`wired.${a}_chest.initial_capacity`, 0);
    let integer2 = this._controller.getInteger(`wired.${a}_chest.upgrade_capacity`, 0);
    let integer3 = this._controller.getInteger(`wired.${a}_chest.max_upgrades`, 0);
    let c = this._controller.getInteger("wired.chests.upgrade_cost_credits", 999);
    let f = this._controller.getInteger("wired.chests.upgrade_cost_diamonds", 999);
    let l = this._currentCapacityLevel >= integer3;
    let purse = this._controller.catalog.getPurse();
    let _ = purse.credits < c * e || purse.getActivityPointsForType(ActivityPointTypeEnum.DIAMONDS) < f * e;
    if (l) {
      r = "wiredchests.upgrade.error.reason.at_capacity";
    } else {
      if (_) {
        r = "wiredchests.upgrade.error.reason.not_enough_currency";
      }
    }
    let u = integer + this._currentCapacityLevel * integer2;
    let p = integer2 * e;
    let m = u + p;
    this.productNameText.text = this._controller.localization.getLocalizationWithParams(
      "wiredchests.upgrade.capacity.extra",
      "",
      "purchase_capacity",
      String(p),
    );
    this.currentCapacityText.text = this._controller.localization.getLocalizationWithParams(
      "wiredchests.upgrade.capacity.current",
      "",
      "current_capacity",
      String(u),
    );
    this.newCapacity.text = this._controller.localization.getLocalizationWithParams(
      "wiredchests.upgrade.capacity.new",
      "",
      "new_capacity",
      String(m),
    );
    this.priceCreditsText.text = String(c * e);
    this.priceDiamondsText.text = String(f * e);
    this.priceCreditsText.visible = c !== 0;
    this.priceDiamondsText.visible = f !== 0;
    this.pricePlusText.visible = c !== 0 && f !== 0;
    this.errorText.visible = r != null;
    if (r != null) {
      this.buyButton.disable();
      this.errorText.text = this._controller.localization.getLocalizationWithParams(
        "wiredchests.upgrade.error",
        "",
        "reason",
        this._controller.localization.getLocalization(r),
      );
    }
  }
  showChestPreview(bitmapData) {
    this.productImage.bitmap = bitmapData;
  }
  show() {
    if (this._window != null && this._window.parent == null) {
      this._controller.windowManager.getDesktop(WiredChestWrapperView.DESKTOP_WINDOW_LAYER)?.addChild(this._window);
    }
    this._window?.center();
    this._window?.activate();
  }
  hide() {
    if (this._window != null && this._window.parent != null) {
      this._controller.windowManager.getDesktop(WiredChestWrapperView.DESKTOP_WINDOW_LAYER)?.removeChild(this._window);
    }
  }
  onWindowClose = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.hide();
    }
  }, "onWindowClose");
  imageReady(e, bitmapData) {
    this.showChestPreview(bitmapData);
  }
  imageFailed(e) {
    this.showChestPreview(null);
  }
  dispose() {
    if (!this._disposed) {
      if (!this._controller.disposed) {
        this._controller.removeMessageEvent(this._upgradeResultEvent);
      }
      this.hide();
      this._window?.dispose();
      this._window = null;
      this._controller = null;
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
  get productNameText() {
    return this._window.findChildByName("product_name");
  }
  get currentCapacityText() {
    return this._window.findChildByName("current_capacity");
  }
  get newCapacity() {
    return this._window.findChildByName("new_capacity");
  }
  get amountSelection() {
    return this._window.findChildByName("amount_selection_dropmenu");
  }
  get priceCreditsText() {
    return this._window.findChildByName("price_credits");
  }
  get pricePlusText() {
    return this._window.findChildByName("plus");
  }
  get priceDiamondsText() {
    return this._window.findChildByName("price_diamonds");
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

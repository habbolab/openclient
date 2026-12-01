var WiredChestUpgradeConfirmationView = class {
  constructor(e) {
    this._controller = e;
    this._window = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("chest_upgrade_xml")?.content,
      WiredChestWrapperView.DESKTOP_WINDOW_LAYER,
    );
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.cancelButton.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.buyButton.addEventListener(WindowMouseEvent.CLICK, this.onBuyClicked);
    this.amountSelection.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onAmountSelected);
    this._upgradeResultEvent = new UpgradeChestResultMessageEvent((t) => this.onUpgradeChestResult(t));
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
  onUpgradeChestResult(e) {
    let t = e.getParser().resultCode;
    if (t === UpgradeChestResultMessageParser.SUCCESS)
      this._controller.roomEvents.notifications.addItem("${wiredchests.upgrade.result.success}", NotificationType.INFO);
    else {
      let r = this._controller.localization.getLocalization(`wiredchests.upgrade.result.error.${t}`);
      let a = this._controller.localization.getLocalizationWithParams(
        "wiredchests.upgrade.result.error",
        "",
        "reason",
        r,
      );
      this._controller.roomEvents.notifications.addItem(a, NotificationType.INFO);
    }
    this.hide();
  }
  onBuyClicked = __name(() => {
    this.buyButton.disable();
    this._controller.send(new UpgradeChestMessageComposer(this._chestId, this.amountSelection.selection + 1));
  }, "onBuyClicked");
  initialize(e, t, r, a) {
    this._chestId = e;
    this._chestType = t;
    this._chestItemType = r;
    this._currentCapacityLevel = a;
    this.initializeDropMenu();
    this.updateUI();
  }
  initializeDropMenu() {
    let e = this._chestType === WiredChestType.TYPE_COIN ? "coins" : "furni";
    let t = this._controller.getInteger(`wired.${e}_chest.max_upgrades`, 0);
    let r = ["1"];
    let a = 2;
    let s = this._currentCapacityLevel + 2;
    for (; s <= t;) {
      r.push(String(a));
      a += 1;
      s += 1;
    }
    this.amountSelection.populate(r);
    this.amountSelection.selection = 0;
    RoomEventsUtil.disableSection(this.amountSelection, this._currentCapacityLevel >= t);
  }
  onAmountSelected = __name(() => {
    this.updateUI();
  }, "onAmountSelected");
  updateUI() {
    let e = this.amountSelection.selection + 1;
    this.buyButton.enable();
    this.cancelButton.enable();
    let t = this._controller.roomEvents.roomEngine.getFurnitureImage(
      this._chestItemType,
      new Vector3d(90, 0, 0),
      64,
      this,
    );
    if (t?.data != null) {
      this.showChestPreview(t.data);
    }
    let r = null;
    let a = this._chestType === WiredChestType.TYPE_COIN ? "coins" : "furni";
    let s = this._controller.getInteger(`wired.${a}_chest.initial_capacity`, 0);
    let o = this._controller.getInteger(`wired.${a}_chest.upgrade_capacity`, 0);
    let d = this._controller.getInteger(`wired.${a}_chest.max_upgrades`, 0);
    let c = this._controller.getInteger("wired.chests.upgrade_cost_credits", 999);
    let f = this._controller.getInteger("wired.chests.upgrade_cost_diamonds", 999);
    let l = this._currentCapacityLevel >= d;
    let b = this._controller.catalog.getPurse();
    let _ = b.credits < c * e || b.getActivityPointsForType(ActivityPointTypeEnum.DIAMONDS) < f * e;
    if (l) {
      r = "wiredchests.upgrade.error.reason.at_capacity";
    } else {
      if (_) {
        r = "wiredchests.upgrade.error.reason.not_enough_currency";
      }
    }
    let u = s + this._currentCapacityLevel * o;
    let p = o * e;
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
  showChestPreview(e) {
    this.productImage.bitmap = e;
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
  imageReady(e, t) {
    this.showChestPreview(t);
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

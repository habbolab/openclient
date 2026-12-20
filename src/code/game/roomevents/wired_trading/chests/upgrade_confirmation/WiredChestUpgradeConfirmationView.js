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
    let chestKind = this._chestType === WiredChestType.TYPE_COIN ? "coins" : "furni";
    let maxUpgrades = this._controller.getInteger(`wired.${chestKind}_chest.max_upgrades`, 0);
    let amountLabels = ["1"];
    let nextAmount = 2;
    let nextLevel = this._currentCapacityLevel + 2;
    for (; nextLevel <= maxUpgrades;) {
      amountLabels.push(String(nextAmount));
      nextAmount += 1;
      nextLevel += 1;
    }
    this.amountSelection.populate(amountLabels);
    this.amountSelection.selection = 0;
    RoomEventsUtil.disableSection(this.amountSelection, this._currentCapacityLevel >= maxUpgrades);
  }
  onAmountSelected = __name(() => {
    this.updateUI();
  }, "onAmountSelected");
  updateUI() {
    let amount = this.amountSelection.selection + 1;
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
    let errorKey = null;
    let chestKind = this._chestType === WiredChestType.TYPE_COIN ? "coins" : "furni";
    let initialCapacity = this._controller.getInteger(`wired.${chestKind}_chest.initial_capacity`, 0);
    let upgradeCapacity = this._controller.getInteger(`wired.${chestKind}_chest.upgrade_capacity`, 0);
    let maxUpgrades = this._controller.getInteger(`wired.${chestKind}_chest.max_upgrades`, 0);
    let creditCost = this._controller.getInteger("wired.chests.upgrade_cost_credits", 999);
    let diamondCost = this._controller.getInteger("wired.chests.upgrade_cost_diamonds", 999);
    let atCapacity = this._currentCapacityLevel >= maxUpgrades;
    let purse = this._controller.catalog.getPurse();
    let cannotAfford =
      purse.credits < creditCost * amount ||
      purse.getActivityPointsForType(ActivityPointTypeEnum.DIAMONDS) < diamondCost * amount;
    if (atCapacity) {
      errorKey = "wiredchests.upgrade.error.reason.at_capacity";
    } else {
      if (cannotAfford) {
        errorKey = "wiredchests.upgrade.error.reason.not_enough_currency";
      }
    }
    let currentCapacity = initialCapacity + this._currentCapacityLevel * upgradeCapacity;
    let extraCapacity = upgradeCapacity * amount;
    let newCapacity = currentCapacity + extraCapacity;
    this.productNameText.text = this._controller.localization.getLocalizationWithParams(
      "wiredchests.upgrade.capacity.extra",
      "",
      "purchase_capacity",
      String(extraCapacity),
    );
    this.currentCapacityText.text = this._controller.localization.getLocalizationWithParams(
      "wiredchests.upgrade.capacity.current",
      "",
      "current_capacity",
      String(currentCapacity),
    );
    this.newCapacity.text = this._controller.localization.getLocalizationWithParams(
      "wiredchests.upgrade.capacity.new",
      "",
      "new_capacity",
      String(newCapacity),
    );
    this.priceCreditsText.text = String(creditCost * amount);
    this.priceDiamondsText.text = String(diamondCost * amount);
    this.priceCreditsText.visible = creditCost !== 0;
    this.priceDiamondsText.visible = diamondCost !== 0;
    this.pricePlusText.visible = creditCost !== 0 && diamondCost !== 0;
    this.errorText.visible = errorKey != null;
    if (errorKey != null) {
      this.buyButton.disable();
      this.errorText.text = this._controller.localization.getLocalizationWithParams(
        "wiredchests.upgrade.error",
        "",
        "reason",
        this._controller.localization.getLocalization(errorKey),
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

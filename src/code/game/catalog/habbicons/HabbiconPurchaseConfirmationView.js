var HabbiconPurchaseConfirmationView = class HabbiconPurchaseConfirmationView {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    this._window = this._windowManager.buildFromXML(
      this._controller.assets.getAssetByName("habbicon_purchase_confirmation_xml").content,
      HabbiconPurchaseConfirmationView.DESKTOP_WINDOW_LAYER,
    );
    this._window.enableLookupCache();
    this.productImage.disposesBitmap = true;
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onCloseOrCancelClick);
    this.cancelButton.addEventListener(WindowMouseEvent.CLICK, this.onCloseOrCancelClick);
    this.confirmButton.addEventListener(WindowMouseEvent.CLICK, this.onConfirmClicked);
  }
  static {
    __name(this, "HabbiconPurchaseConfirmationView");
  }
  static DESKTOP_WINDOW_LAYER = 1;
  static MODE_HABBICON = "habbicon";
  static MODE_SET = "set";
  static RETRY_ENABLE_DELAY_MS = 500;
  _window;
  _item = null;
  _set = null;
  _mode = null;
  _retryEnableTimer = null;
  _purchasePending = false;
  _disposed = false;
  initializeForHabbicon(item) {
    this._mode = HabbiconPurchaseConfirmationView.MODE_HABBICON;
    this._item = item;
    this._set = null;
    this.setPending(false);
    this.updateHabbiconUI();
  }
  initializeForSet(habbiconSetModel) {
    this._mode = HabbiconPurchaseConfirmationView.MODE_SET;
    this._set = habbiconSetModel;
    this._item = null;
    this.setPending(false);
    this.updateSetUI();
  }
  show() {
    if (this._window.parent == null) {
      this._windowManager.getDesktop(HabbiconPurchaseConfirmationView.DESKTOP_WINDOW_LAYER)?.addChild(this._window);
    }
    this._window.center();
    this._window.activate();
  }
  purchaseFailed() {
    if (this._retryEnableTimer != null) {
      this._retryEnableTimer.stop();
      this._retryEnableTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onRetryTimerComplete);
    }
    this._retryEnableTimer = new Timer(HabbiconPurchaseConfirmationView.RETRY_ENABLE_DELAY_MS, 1);
    this._retryEnableTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onRetryTimerComplete);
    this._retryEnableTimer.start();
  }
  setPending(purchasePending) {
    this._purchasePending = purchasePending;
    WindowUtils.disableSection(this.confirmButton, this._purchasePending);
    WindowUtils.disableSection(this.cancelButton, this._purchasePending);
    WindowUtils.disableSection(this.closeButton, this._purchasePending);
  }
  updateHabbiconUI() {
    if (this._item != null) {
      this.productName.text = this._item.name;
      this.descriptionText.text = "${habbicon_purchase.confirm.habbicon.desc}";
      this.previewLabel.text = this._item.collectionTitle;
      this.receiveRow.visible = true;
      this.receiveText.text = this.getHabbiconProgressText(this._item);
      this.normalPriceRow.visible = false;
      this.discountRow.visible = false;
      this.priceLabel.text = "${catalog.purchase.confirmation.dialog.cost}";
      this.updatePrice(this._item.priceCredits, this._item.priceActivityPoints, this._item.activityPointType);
      this.showProductImage(this.createHabbiconBitmap(this._item.habbiconId));
    }
  }
  updateSetUI() {
    if (this._set == null) return;
    let setPurchaseCount = this.getSetPurchaseCount(this._set);
    let setPrice = this.getSetPrice(this._set);
    let setIndividualPrice = this.getSetIndividualPrice(this._set);
    let discount = setIndividualPrice - setPrice;
    this.productName.text = this._set.title;
    this.descriptionText.text = this._controller.localizationManager.getLocalizationWithParams(
      "habbicon_purchase.confirm.set.desc",
      "Buy the %set_name% set?",
      "set_name",
      this._set.title,
    );
    this.previewLabel.text = "${habbicon_purchase.confirm.set.preview}";
    this.receiveRow.visible = true;
    this.receiveText.text = this._controller.localizationManager.getLocalizationWithParams(
      setPurchaseCount === 1 ? "habbicon_purchase.confirm.set.receive.one" : "habbicon_purchase.confirm.set.receive",
      setPurchaseCount === 1 ? "You'll receive 1 Habbicon" : "You'll receive %count% Habbicons",
      "count",
      String(setPurchaseCount),
    );
    this.priceLabel.text = "${habbicon_purchase.confirm.set_price}";
    this.updatePrice(this._set.priceCredits, this._set.priceActivityPoints, this._set.activityPointType);
    this.normalPriceRow.visible = setIndividualPrice > setPrice;
    this.normalPriceAmount.text = this.formatInlinePrice(setIndividualPrice, this.getSetCurrencyType(this._set));
    this.discountRow.visible = discount > 0;
    this.discountAmount.text = this.formatInlinePrice(Math.max(0, discount), this.getSetCurrencyType(this._set));
    this.showProductImage(this.createSetBitmap(this._set));
  }
  getHabbiconProgressText(habbiconEntryModel) {
    let collection = this.findCollection(habbiconEntryModel.collectionId);
    let collectionTotal = this.getCollectionTotal(collection);
    if (collection == null || collectionTotal <= 0)
      return this._controller.localizationManager.getLocalizationWithParams(
        "habbicon_purchase.confirm.habbicon.set",
        "Set: %set_name%",
        "set_name",
        habbiconEntryModel.collectionTitle,
      );
    let collectionOwnedCount = this.getCollectionOwnedCount(collection);
    let progress = Math.trunc(Math.min(collectionTotal, collectionOwnedCount + 1));
    return this._controller.localizationManager.getLocalizationWithParams(
      "habbicon_purchase.confirm.habbicon.progress",
      "Progress after buy: %progress% / %total%",
      "progress",
      String(progress),
      "total",
      String(collectionTotal),
    );
  }
  updatePrice(priceCredits, priceActivityPoints, activityPointType) {
    this.priceAmount.visible = priceCredits > 0 || priceActivityPoints <= 0;
    this.priceIcon.text = Math.max(0, priceCredits).toString();
    this.formatPriceAmount.fitToSize();
    this.formatPriceAmount.center();
    this.priceActivityPointsRow.visible = priceActivityPoints > 0;
    this.priceActivityPointsAmount.text = Math.max(0, priceActivityPoints).toString();
    this.priceActivityPointsIcon.style = ActivityPointTypeEnum.getIconStyleFor(
      activityPointType,
      this._controller.configuration,
      true,
    );
    this.priceActivityPointsIcon.fitToSize();
    this.priceActivityPointsIcon.center();
  }
  formatInlinePrice(price, currencyType) {
    return currencyType === ActivityPointTypeEnum.CREDITS ? price + "c" : price.toString();
  }
  getSetCurrencyType(habbiconSetModel) {
    return habbiconSetModel.priceCredits > 0 ? ActivityPointTypeEnum.CREDITS : habbiconSetModel.activityPointType;
  }
  getSetPrice(habbiconSetModel) {
    return habbiconSetModel.priceCredits > 0
      ? habbiconSetModel.priceCredits
      : Math.max(0, habbiconSetModel.priceActivityPoints);
  }
  findCollection(collectionId) {
    for (let shopCollection of this._controller.shopCollections)
      if (shopCollection != null && shopCollection.collectionId === collectionId) return shopCollection;
    return null;
  }
  getCollectionTotal(unknownHabboCommunicationMessagesParserHabbicons3) {
    return unknownHabboCommunicationMessagesParserHabbicons3 == null ||
      unknownHabboCommunicationMessagesParserHabbicons3.habbicons == null
      ? 0
      : unknownHabboCommunicationMessagesParserHabbicons3.habbicons.length;
  }
  getCollectionOwnedCount(unknownHabboCommunicationMessagesParserHabbicons3) {
    let ownedCount = 0;
    if (
      unknownHabboCommunicationMessagesParserHabbicons3 == null ||
      unknownHabboCommunicationMessagesParserHabbicons3.habbicons == null
    )
      return 0;
    for (let habbicon of unknownHabboCommunicationMessagesParserHabbicons3.habbicons)
      if (habbicon != null && this.isOwnedState(habbicon.state)) {
        ownedCount++;
      }
    return ownedCount;
  }
  isOwnedState(state) {
    return state === HabbiconState.OWNED || state === HabbiconState.FAVORITED;
  }
  getSetPurchaseCount(habbiconSetModel) {
    let missingCount = 0;
    for (let habbiconEntryModel of habbiconSetModel.habbicons)
      if (this.isMissingForSetPurchase(habbiconEntryModel)) {
        missingCount++;
      }
    return missingCount;
  }
  getSetIndividualPrice(habbiconSetModel) {
    let totalPrice = 0;
    for (let habbiconEntryModel of habbiconSetModel.habbicons)
      if (this.isMissingForSetPurchase(habbiconEntryModel)) {
        totalPrice +=
          habbiconEntryModel.priceCredits > 0
            ? habbiconEntryModel.priceCredits
            : Math.max(0, habbiconEntryModel.priceActivityPoints);
      }
    return totalPrice;
  }
  isMissingForSetPurchase(habbiconEntryModel) {
    return (
      habbiconEntryModel != null &&
      !habbiconEntryModel.owned &&
      !habbiconEntryModel.favorite &&
      !habbiconEntryModel.claimable
    );
  }
  createHabbiconBitmap(habbiconId) {
    return HabbiconAssetManager.getPreviewBitmap(habbiconId, false)?.clone() ?? new BitmapData(40, 40, false, 9408399);
  }
  createSetBitmap(habbiconSetModel) {
    return habbiconSetModel.collectionImage != null
      ? habbiconSetModel.collectionImage.clone()
      : new BitmapData(40, 40, false, 9408399);
  }
  showProductImage(bitmapData) {
    this.clearProductImage();
    this.productImage.bitmap = bitmapData;
    this.productImage.visible = bitmapData != null;
    this.productImage.invalidate();
  }
  clearProductImage() {
    if (this.productImage.bitmap != null) {
      this.productImage.bitmap = null;
      this.productImage.invalidate();
    }
  }
  onConfirmClicked = __name((event) => {
    if (!this._purchasePending) {
      this.setPending(true);
      if (this._mode === HabbiconPurchaseConfirmationView.MODE_SET && this._set != null) {
        this._controller.buyHabbiconCollection(this._set.collectionId);
      } else {
        if (this._mode === HabbiconPurchaseConfirmationView.MODE_HABBICON && this._item != null) {
          this._controller.buyHabbicon(this._item.habbiconId);
        } else {
          this.setPending(false);
        }
      }
    }
  }, "onConfirmClicked");
  onRetryTimerComplete = __name((event) => {
    this._retryEnableTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onRetryTimerComplete);
    this._retryEnableTimer = null;
    this.setPending(false);
  }, "onRetryTimerComplete");
  onCloseOrCancelClick = __name((event) => {
    if (!(event.type !== WindowMouseEvent.CLICK || this._purchasePending)) {
      this._controller.closeHabbiconPurchaseConfirmation();
    }
  }, "onCloseOrCancelClick");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      if (this._retryEnableTimer != null) {
        this._retryEnableTimer.stop();
        this._retryEnableTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onRetryTimerComplete);
        this._retryEnableTimer = null;
      }
      this.closeButton.removeEventListener(WindowMouseEvent.CLICK, this.onCloseOrCancelClick);
      this.cancelButton.removeEventListener(WindowMouseEvent.CLICK, this.onCloseOrCancelClick);
      this.confirmButton.removeEventListener(WindowMouseEvent.CLICK, this.onConfirmClicked);
      if (this._window.parent != null) {
        this._window.parent.removeChild(this._window);
      }
      this.clearProductImage();
      this._window.dispose();
      this._window = null;
      this._windowManager = null;
      this._controller = null;
      this._item = null;
      this._set = null;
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
  get previewLabel() {
    return this._window.findChildByName("preview_label");
  }
  get productName() {
    return this._window.findChildByName("product_name");
  }
  get descriptionText() {
    return this._window.findChildByName("description_text");
  }
  get receiveRow() {
    return this._window.findChildByName("receive_row");
  }
  get receiveText() {
    return this._window.findChildByName("receive_text");
  }
  get priceLabel() {
    return this._window.findChildByName("price_label");
  }
  get priceIcon() {
    return this._window.findChildByName("price_amount");
  }
  get priceAmount() {
    return this._window.findChildByName("price_credits_row");
  }
  get priceActivityPointsRow() {
    return this._window.findChildByName("price_activity_points_row");
  }
  get priceActivityPointsAmount() {
    return this._window.findChildByName("price_activity_points_amount");
  }
  get priceActivityPointsIcon() {
    return this._window.findChildByName("price_activity_points_icon");
  }
  get formatPriceAmount() {
    return this._window.findChildByName("price_icon");
  }
  get normalPriceRow() {
    return this._window.findChildByName("normal_price_row");
  }
  get normalPriceAmount() {
    return this._window.findChildByName("normal_price_amount");
  }
  get discountRow() {
    return this._window.findChildByName("discount_row");
  }
  get discountAmount() {
    return this._window.findChildByName("discount_amount");
  }
  get cancelButton() {
    return this._window.findChildByName("cancel_button");
  }
  get confirmButton() {
    return this._window.findChildByName("confirm_button");
  }
};

var HabbiconPurchaseConfirmationView = class HabbiconPurchaseConfirmationView {
  constructor(e, t) {
    this._controller = e;
    this._windowManager = t;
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
  initializeForHabbicon(e) {
    this._mode = HabbiconPurchaseConfirmationView.MODE_HABBICON;
    this._item = e;
    this._set = null;
    this.setPending(false);
    this.updateHabbiconUI();
  }
  initializeForSet(e) {
    this._mode = HabbiconPurchaseConfirmationView.MODE_SET;
    this._set = e;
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
  setPending(e) {
    this._purchasePending = e;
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
    let e = this.getSetPurchaseCount(this._set);
    let t = this.getSetPrice(this._set);
    let r = this.getSetIndividualPrice(this._set);
    let a = r - t;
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
      e === 1 ? "habbicon_purchase.confirm.set.receive.one" : "habbicon_purchase.confirm.set.receive",
      e === 1 ? "You'll receive 1 Habbicon" : "You'll receive %count% Habbicons",
      "count",
      String(e),
    );
    this.priceLabel.text = "${habbicon_purchase.confirm.set_price}";
    this.updatePrice(this._set.priceCredits, this._set.priceActivityPoints, this._set.activityPointType);
    this.normalPriceRow.visible = r > t;
    this.normalPriceAmount.text = this.formatInlinePrice(r, this.getSetCurrencyType(this._set));
    this.discountRow.visible = a > 0;
    this.discountAmount.text = this.formatInlinePrice(Math.max(0, a), this.getSetCurrencyType(this._set));
    this.showProductImage(this.createSetBitmap(this._set));
  }
  getHabbiconProgressText(e) {
    let t = this.findCollection(e.collectionId);
    let r = this.getCollectionTotal(t);
    if (t == null || r <= 0)
      return this._controller.localizationManager.getLocalizationWithParams(
        "habbicon_purchase.confirm.habbicon.set",
        "Set: %set_name%",
        "set_name",
        e.collectionTitle,
      );
    let a = this.getCollectionOwnedCount(t);
    let s = Math.trunc(Math.min(r, a + 1));
    return this._controller.localizationManager.getLocalizationWithParams(
      "habbicon_purchase.confirm.habbicon.progress",
      "Progress after buy: %progress% / %total%",
      "progress",
      String(s),
      "total",
      String(r),
    );
  }
  updatePrice(e, t, r) {
    this.priceAmount.visible = e > 0 || t <= 0;
    this.priceIcon.text = Math.max(0, e).toString();
    this.formatPriceAmount.fitToSize();
    this.formatPriceAmount.center();
    this.priceActivityPointsRow.visible = t > 0;
    this.priceActivityPointsAmount.text = Math.max(0, t).toString();
    this.priceActivityPointsIcon.style = ActivityPointTypeEnum.getIconStyleFor(r, this._controller.configuration, true);
    this.priceActivityPointsIcon.fitToSize();
    this.priceActivityPointsIcon.center();
  }
  formatInlinePrice(e, t) {
    return t === ActivityPointTypeEnum.CREDITS ? e + "c" : e.toString();
  }
  getSetCurrencyType(e) {
    return e.priceCredits > 0 ? ActivityPointTypeEnum.CREDITS : e.activityPointType;
  }
  getSetPrice(e) {
    return e.priceCredits > 0 ? e.priceCredits : Math.max(0, e.priceActivityPoints);
  }
  findCollection(e) {
    for (let t of this._controller.shopCollections) if (t != null && t.collectionId === e) return t;
    return null;
  }
  getCollectionTotal(e) {
    return e == null || e.habbicons == null ? 0 : e.habbicons.length;
  }
  getCollectionOwnedCount(e) {
    let t = 0;
    if (e == null || e.habbicons == null) return 0;
    for (let r of e.habbicons)
      if (r != null && this.isOwnedState(r.state)) {
        t++;
      }
    return t;
  }
  isOwnedState(e) {
    return e === _i944d2ca5d333ca.OWNED || e === _i944d2ca5d333ca.FAVORITED;
  }
  getSetPurchaseCount(e) {
    let t = 0;
    for (let r of e.habbicons)
      if (this.isMissingForSetPurchase(r)) {
        t++;
      }
    return t;
  }
  getSetIndividualPrice(e) {
    let t = 0;
    for (let r of e.habbicons)
      if (this.isMissingForSetPurchase(r)) {
        t += r.priceCredits > 0 ? r.priceCredits : Math.max(0, r.priceActivityPoints);
      }
    return t;
  }
  isMissingForSetPurchase(e) {
    return e != null && !e.owned && !e.favorite && !e.claimable;
  }
  createHabbiconBitmap(e) {
    return HabbiconAssetManager.getPreviewBitmap(e, false)?.clone() ?? new BitmapData(40, 40, false, 9408399);
  }
  createSetBitmap(e) {
    return e.collectionImage != null ? e.collectionImage.clone() : new BitmapData(40, 40, false, 9408399);
  }
  showProductImage(e) {
    this.clearProductImage();
    this.productImage.bitmap = e;
    this.productImage.visible = e != null;
    this.productImage.invalidate();
  }
  clearProductImage() {
    if (this.productImage.bitmap != null) {
      this.productImage.bitmap = null;
      this.productImage.invalidate();
    }
  }
  onConfirmClicked = __name((e) => {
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
  onRetryTimerComplete = __name((e) => {
    this._retryEnableTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onRetryTimerComplete);
    this._retryEnableTimer = null;
    this.setPending(false);
  }, "onRetryTimerComplete");
  onCloseOrCancelClick = __name((e) => {
    if (!(e.type !== WindowMouseEvent.CLICK || this._purchasePending)) {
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

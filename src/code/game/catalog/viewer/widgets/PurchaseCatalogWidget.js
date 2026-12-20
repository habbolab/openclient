var PurchaseCatalogWidget = class extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
    this._catalog = catalog;
  }
  static {
    __name(this, "PurchaseCatalogWidget");
  }
  _stubPurchaseVipXML = null;
  _purchaseStub = null;
  _offer = null;
  _additionalParameters = "";
  _purchaseStuffData = null;
  _quantity = 1;
  _purchaseCallback = null;
  _noGiftOption = false;
  _extraParamRequired = false;
  _enabled = true;
  dispose() {
    if (!this.disposed) {
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SET_EXTRA_PARAMETER, this.onSetParameter);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.PURCHASE_OVERRIDE, this.onPurchaseOverride);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.INIT_PURCHASE, this.initPurchase);
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.SET_PREVIEWER_STUFFDATA, this.onSetPreviewerStuffData);
      this.events?.removeEventListener?.(CatalogWidgetSpinnerEvent.VALUE_CHANGED, this.onSpinnerValueChanged);
      this.events?.removeEventListener?.(
        CatalogWidgetEventEnum.EXTRA_PARAM_REQUIRED_FOR_BUY,
        this.onExtraParamRequired,
      );
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.TOGGLE, this.onToggleWidget);
      this._catalog = null;
      super.dispose();
    }
  }
  init() {
    if (!super.init()) return false;
    if (this._catalog?.catalogType === CatalogType.BUILDER) {
      if (this._window != null) {
        this._window.visible = false;
      }
      return true;
    }
    this.attachWidgetView(CatalogWidgetEnum.PURCHASE);
    this._window?.findChildByName("selection_information")?.setParamFlag?.(0, true);
    if (this._window?.findChildByName("selection_information") != null) {
      this._window.findChildByName("selection_information").visible = true;
    }
    if (this._window?.findChildByName("default_buttons") != null) {
      this._window.findChildByName("default_buttons").visible = false;
    }
    this._noGiftOption = false;
    if (this.window?.tags.indexOf("ROOM_INITIATE_PURCHASE") !== -1) {
      this._catalog?.sendRoomAdPurchaseInitiatedEvent();
    }
    this._window?.findChildByName("buy_button")?.addEventListener(WindowMouseEvent.CLICK, this.onPurchase);
    let giftButton = this._window?.findChildByName("gift_button");
    if (this.window?.tags.indexOf("NO_GIFT_OPTION") !== -1) {
      this._noGiftOption = true;
      if (giftButton != null) {
        giftButton.visible = false;
      }
    }
    giftButton?.addEventListener(WindowMouseEvent.CLICK, this.onGift);
    giftButton?.disable();
    let widgetBuyVipStub = this._catalog?.assets.getAssetByName("purchaseWidgetBuyVipStub");
    this._stubPurchaseVipXML = widgetBuyVipStub?.content ?? null;
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onSelectProduct);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SET_EXTRA_PARAMETER, this.onSetParameter);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.PURCHASE_OVERRIDE, this.onPurchaseOverride);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.INIT_PURCHASE, this.initPurchase);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.SET_PREVIEWER_STUFFDATA, this.onSetPreviewerStuffData);
    this.events?.addEventListener?.(CatalogWidgetSpinnerEvent.VALUE_CHANGED, this.onSpinnerValueChanged);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.EXTRA_PARAM_REQUIRED_FOR_BUY, this.onExtraParamRequired);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.TOGGLE, this.onToggleWidget);
    return true;
  }
  onToggleWidget = __name((event) => {
    if (event.widgetId === CatalogWidgetEnum.PURCHASE) {
      this._enabled = event.enabled;
      if (this.window != null) {
        this.window.visible = this._enabled;
      }
    }
  }, "onToggleWidget");
  onPurchaseOverride = __name((event) => {
    this._purchaseCallback = event.callback;
  }, "onPurchaseOverride");
  attachStub(unknownIHabboCatalog1) {
    if (this._purchaseStub != null && this._window != null) {
      this._purchaseStub.visible = false;
      this._window.removeChild(this._purchaseStub);
      this._purchaseStub.dispose();
      this._purchaseStub = null;
    }
  }
  get extraParamRequirementsMet() {
    return !(this._extraParamRequired && this._additionalParameters === "");
  }
  get canPurchaseSelectedOffer() {
    return this.extraParamRequirementsMet && !this._catalog?.isHabbiconOfferOwned(this._offer);
  }
  updatePurchaseLabel() {
    let purchaseLabel = this._window?.findChildByName("purchase_label");
    if (purchaseLabel != null) {
      if (this._catalog?.isHabbiconOfferOwned(this._offer)) {
        purchaseLabel.caption = "${generic.owned}";
      } else {
        RentUtils.updateBuyCaption(this._offer, purchaseLabel);
      }
    }
  }
  onSelectProduct = __name((event) => {
    this._quantity = 1;
    this._offer = event.offer;
    let selectionInformation = this._window?.findChildByName("selection_information");
    let defaultButtons = this._window?.findChildByName("default_buttons");
    if (selectionInformation != null) {
      selectionInformation.visible = false;
    }
    if (defaultButtons != null) {
      defaultButtons.visible = true;
    }
    this.attachStub(this._offer);
    this._catalog?.purchaseWillBeGift(false);
    if (this._purchaseStub == null) {
      this.enableBuyButton(this.canPurchaseSelectedOffer);
      this.enableGiftButton(this.canPurchaseSelectedOffer);
      this.updatePurchaseLabel();
      let giftButton = this._window?.findChildByName("gift_button");
      if (giftButton != null) {
        giftButton.visible = !this._offer.isRentOffer && !this._noGiftOption;
      }
      if (!this._offer.giftable) {
        this.enableGiftButton(false);
      }
      if (this.isSoldOut(this._offer)) {
        this.enableBuyButton(false);
        this.enableGiftButton(false);
      }
      if (this.window != null) {
        this.window.visible = this._enabled;
      }
    } else {
      this.enableBuyButton(false);
      this.enableGiftButton(false);
    }
  }, "onSelectProduct");
  isSoldOut(unknownIHabboCatalog1) {
    if (unknownIHabboCatalog1 != null && unknownIHabboCatalog1.pricingModel === Offer.PRICING_MODEL_SINGLE) {
      let product = this._offer?.product ?? null;
      return product?.isUniqueLimitedItem === true && product.uniqueLimitedItemsLeft === 0;
    }
    return false;
  }
  enableBuyButton(enabled) {
    if (this._catalog?.sessionDataManager?.isAccountSafetyLocked()) {
      enabled = false;
    }
    this.enableButton("buy_button", enabled);
  }
  enableGiftButton(enabled) {
    if (this._catalog?.sessionDataManager?.isAccountSafetyLocked()) {
      enabled = false;
    }
    this.enableButton("gift_button", enabled);
  }
  enableButton(buttonName, enabled) {
    let childByName = this._window?.findChildByName(buttonName);
    if (childByName != null) {
      if (enabled) {
        childByName.enable();
        childByName.blend = 1;
      } else {
        childByName.disable();
        childByName.blend = 0.5;
      }
    }
  }
  onSetParameter = __name((event) => {
    this._additionalParameters = event.parameter;
    this.enableBuyButton(this.canPurchaseSelectedOffer);
    this.enableGiftButton(
      this._offer != null && this._offer.giftable && this.canPurchaseSelectedOffer && this._quantity === 1,
    );
  }, "onSetParameter");
  onPurchase = __name((event, isGift = false) => {
    if (this._catalog?.isHabbiconOfferOwned(this._offer)) {
      this._catalog.showHabbiconAlreadyOwnedAlert();
      return;
    }
    if (!this._catalog?.verifyClubLevel(this._offer?.clubLevel ?? 0)) {
      this._catalog?.openClubCenter();
      return;
    }
    this._catalog.purchaseWillBeGift(isGift);
    if (this._purchaseCallback == null) {
      if (this._offer != null) {
        let roomAdPurchaseData = this._catalog.roomAdPurchaseData;
        if (roomAdPurchaseData != null && roomAdPurchaseData.offerId === this._offer.offerId) {
          if (roomAdPurchaseData.flatId === 0) {
            this._catalog.windowManager.alert(
              "${roomad.error.title}",
              "${roomad.alert.no.available.room}",
              0,
              this.onErrorAlertClose,
            );
            return;
          }
          if (
            roomAdPurchaseData.name == null ||
            roomAdPurchaseData.name.length < 5 ||
            roomAdPurchaseData.name.startsWith(" ")
          ) {
            this._catalog.windowManager.alert(
              "${roomad.error.title}",
              "${roomad.alert.name.empty}",
              0,
              this.onErrorAlertClose,
            );
            return;
          }
        }
        this._catalog.showPurchaseConfirmation(
          this._offer,
          this.page?.pageId ?? 0,
          this._additionalParameters,
          this._quantity,
          this._purchaseStuffData,
          null,
          true,
          null,
        );
      }
    } else this._purchaseCallback(event);
  }, "onPurchase");
  onGift = __name((event) => {
    this.onPurchase(event, true);
    HabboTracking.getInstance()?.trackEventLog("Catalog", "click", "client.buy_as_gift.clicked");
  }, "onGift");
  initPurchase = __name((event) => {
    if (this._offer != null) {
      if (this._catalog?.isHabbiconOfferOwned(this._offer)) {
        this._catalog.showHabbiconAlreadyOwnedAlert();
        return;
      }
      this._catalog?.showPurchaseConfirmation(
        this._offer,
        this.page?.pageId ?? 0,
        this._additionalParameters,
        this._quantity,
        this._purchaseStuffData,
        null,
        true,
        null,
      );
    }
  }, "initPurchase");
  onBuyClub = __name((event) => {
    this._catalog?.rememberPageDuringVipPurchase(this.page?.pageId ?? 0);
    this._catalog?.openClubCenter();
    HabboTracking.getInstance()?.trackEventLog("Catalog", "click", "BUY_CLUB");
  }, "onBuyClub");
  onSetPreviewerStuffData = __name((event) => {
    this._purchaseStuffData = event.stuffData;
  }, "onSetPreviewerStuffData");
  onSpinnerValueChanged = __name((event) => {
    this._quantity = event.value;
    if (this._quantity > 1) {
      this.enableGiftButton(false);
    } else {
      if (this._offer != null && this.extraParamRequirementsMet) {
        this.enableGiftButton(this._offer.giftable && this.canPurchaseSelectedOffer);
      }
    }
  }, "onSpinnerValueChanged");
  onExtraParamRequired = __name((event) => {
    this._extraParamRequired = true;
    this.enableBuyButton(this.canPurchaseSelectedOffer);
    this.enableGiftButton(this._offer != null && this.canPurchaseSelectedOffer && this._quantity === 1);
  }, "onExtraParamRequired");
  onErrorAlertClose = __name((alertDialog, r) => {
    alertDialog?.dispose();
  }, "onErrorAlertClose");
};

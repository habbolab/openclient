var CreditFurniWidget = class CreditFurniWidget extends RoomWidgetBase {
  static {
    __name(this, "CreditFurniWidget");
  }
  static WINDOW_DEFAULT_X = 100;
  static WINDOW_DEFAULT_Y = 100;
  _window = null;
  _shownObjectId = -1;
  _activeObjectValue = 0;
  _isNftCredit = false;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
  }
  dispose() {
    this.hideInterface();
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetCreditFurniUpdateEvent.UPDATE_CREDIT_FURNI, this.onObjectUpdate);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    eventDispatcher?.removeEventListener?.(RoomWidgetCreditFurniUpdateEvent.UPDATE_CREDIT_FURNI, this.onObjectUpdate);
  }
  onObjectUpdate = __name((event) => {
    this.hideInterface();
    this._shownObjectId = event.objectId;
    this._activeObjectValue = event.creditValue;
    this._isNftCredit = event.isNftCredit;
    this.showInterface();
  }, "onObjectUpdate");
  showInterface() {
    if (this._shownObjectId === -1) return;
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
    }
    let localizationKey = this._isNftCredit
      ? "nft.creditfurni.redeem.description"
      : "widgets.furniture.credit.redeem.value";
    let localizationWithParams =
      this.localizations?.getLocalizationWithParams(localizationKey, "", "value", String(this._activeObjectValue)) ??
      "";
    let localization = this.localizations?.getLocalization("nft.creditfurni.redeem.prompt") ?? "";
    let creditRedeem = this.assets?.getAssetByName("credit_redeem");
    if (
      creditRedeem == null ||
      ((this._window = this.windowManager?.createWindow(
        "creditfurniui_container",
        "",
        HabboWindowType.CONTAINER,
        HabboWindowStyle.DEFAULT,
        HabboWindowParam.EXPAND_TO_ACCOMMODATE_CHILDREN | HabboWindowParam.INPUT_EVENT_PROCESSOR,
        new FlashRectangle(CreditFurniWidget.WINDOW_DEFAULT_X, CreditFurniWidget.WINDOW_DEFAULT_Y, 2, 2),
        null,
        0,
      )),
      this._window == null)
    )
      return;
    this._window.buildFromXML(creditRedeem.content);
    this._window.background = true;
    this._window.color = 33554431;
    let exchangeText = this._window.findChildByName("exchange_text");
    if (exchangeText != null) {
      exchangeText.caption = this._isNftCredit ? `${localizationWithParams} ${localization}` : localizationWithParams;
    }
    let element = this._window.findChildByName("cancel");
    element?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    element = this._window.findChildByName("exchange");
    element?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    element = this._window.findChildByName("link");
    if (element != null) {
      element.visible = !this._isNftCredit;
      element.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    }
    element = this._window.findChildByTag("close");
    if (element != null) {
      element.procedure = this.onWindowClose;
    }
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
  }
  hideInterface() {
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
    }
    this._shownObjectId = -1;
    this._activeObjectValue = 0;
  }
  sendRedeemMessage() {
    if (this._shownObjectId !== -1 && this.messageListener != null) {
      let roomWidgetCreditFurniRedeemMessage = new RoomWidgetCreditFurniRedeemMessage(
        RoomWidgetCreditFurniRedeemMessage.REDEEM,
        this._shownObjectId,
      );
      this.messageListener.processWidgetMessage(roomWidgetCreditFurniRedeemMessage);
      this.hideInterface();
    }
  }
  onMouseEvent = __name((event) => {
    switch (event.target?.name ?? "") {
      case "link": {
        let localization = this.localizations?.getLocalization("widget.furni.info.url") ?? "";
        if (localization.startsWith("http")) {
          HabboWebTools.navigateToURL(localization, "habboMain");
        }
        break;
      }
      case "exchange":
        this.sendRedeemMessage();
        break;
      case "cancel":
      case "close":
        this.hideInterface();
        break;
    }
  }, "onMouseEvent");
  onWindowClose = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.hideInterface();
    }
  }, "onWindowClose");
};

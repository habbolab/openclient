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
  constructor(e, t, r, a) {
    super(e, t, r, a);
  }
  dispose() {
    this.hideInterface();
    super.dispose();
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetCreditFurniUpdateEvent.UPDATE_CREDIT_FURNI, this.onObjectUpdate);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    e?.removeEventListener?.(RoomWidgetCreditFurniUpdateEvent.UPDATE_CREDIT_FURNI, this.onObjectUpdate);
  }
  onObjectUpdate = __name((e) => {
    this.hideInterface();
    this._shownObjectId = e.objectId;
    this._activeObjectValue = e.creditValue;
    this._isNftCredit = e.isNftCredit;
    this.showInterface();
  }, "onObjectUpdate");
  showInterface() {
    if (this._shownObjectId === -1) return;
    if (this._window != null) {
      this._window.dispose();
      this._window = null;
    }
    let e = this._isNftCredit ? "nft.creditfurni.redeem.description" : "widgets.furniture.credit.redeem.value";
    let t = this.localizations?.getLocalizationWithParams(e, "", "value", String(this._activeObjectValue)) ?? "";
    let r = this.localizations?.getLocalization("nft.creditfurni.redeem.prompt") ?? "";
    let a = this.assets?.getAssetByName("credit_redeem");
    if (
      a == null ||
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
    this._window.buildFromXML(a.content);
    this._window.background = true;
    this._window.color = 33554431;
    let s = this._window.findChildByName("exchange_text");
    if (s != null) {
      s.caption = this._isNftCredit ? `${t} ${r}` : t;
    }
    let o = this._window.findChildByName("cancel");
    o?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    o = this._window.findChildByName("exchange");
    o?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    o = this._window.findChildByName("link");
    if (o != null) {
      o.visible = !this._isNftCredit;
      o.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    }
    o = this._window.findChildByTag("close");
    if (o != null) {
      o.procedure = this.onWindowClose;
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
      let e = new RoomWidgetCreditFurniRedeemMessage(RoomWidgetCreditFurniRedeemMessage.REDEEM, this._shownObjectId);
      this.messageListener.processWidgetMessage(e);
      this.hideInterface();
    }
  }
  onMouseEvent = __name((e) => {
    switch (e.target?.name ?? "") {
      case "link": {
        let a = this.localizations?.getLocalization("widget.furni.info.url") ?? "";
        if (a.startsWith("http")) {
          HabboWebTools.navigateToURL(a, "habboMain");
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
  onWindowClose = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.hideInterface();
    }
  }, "onWindowClose");
};

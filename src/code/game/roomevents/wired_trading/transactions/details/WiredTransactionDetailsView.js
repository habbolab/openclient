var WiredTransactionDetailsView = class WiredTransactionDetailsView {
  constructor(e, t) {
    this._controller = e;
    this._windowManager = t;
    this._window = this._windowManager.buildFromXML(
      this._controller.assets.getAssetByName("transaction_details_xml").content,
      WiredTransactionDetailsView.DESKTOP_WINDOW_LAYER,
    );
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this.extraInfoButton.addEventListener(WindowMouseEvent.CLICK, this.onExtraButtonClick);
    this._withdrawalsOverview = new TransactionOverviewView(this._controller, this.withdrawalsContainer);
    this._depositsOverview = new TransactionOverviewView(this._controller, this.depositsContainer);
    this._extraInfoBubble = this._window.findChildByName("extra_info_bubble");
    this._window.desktop.addChild(this._extraInfoBubble);
    this._extraInfoBubble.visible = false;
    this._extraInfoBubble.addEventListener(WindowEvent.WINDOW_EVENT_DEACTIVATED, this.onExtraInfoBubbleDeactivates);
  }
  static {
    __name(this, "WiredTransactionDetailsView");
  }
  static PROPERTY_TRANSACTION_TYPE = "transaction_type";
  static PROPERTY_TIMESTAMP = "timestamp";
  static PROPERTY_ROOM_ID = "room_id";
  static PROPERTY_CHEST_IDS = "chest_ids";
  static PROPERTY_USERNAME = "username";
  static PROPERTY_EXTRA = "extra";
  static DESKTOP_WINDOW_LAYER = 1;
  _disposed = false;
  _withdrawalsOverview;
  _depositsOverview;
  _window;
  _extraInfoBubble;
  get disposed() {
    return this._disposed;
  }
  hide() {
    if (this.isShowing()) {
      let e = this._windowManager.getDesktop(WiredTransactionDetailsView.DESKTOP_WINDOW_LAYER);
      e?.removeChild(this._window);
      this.clear();
    }
  }
  show() {
    if (!this.isShowing()) {
      let e = this._windowManager.getDesktop(WiredTransactionDetailsView.DESKTOP_WINDOW_LAYER);
      if (e != null) {
        e.addChild(this._window);
        this._window.center();
      }
    }
  }
  clear() {
    this._extraInfoBubble.visible = false;
    this._withdrawalsOverview.clear();
    this._depositsOverview.clear();
  }
  isShowing() {
    return this._window.parent != null;
  }
  updateUI() {
    if (this._controller.details == null) return;
    let e = this._controller.details;
    let t = e.transactionInfo;
    this.getValueWindow(WiredTransactionDetailsView.PROPERTY_TRANSACTION_TYPE).text = this.loc(
      `wired_transactions.type.${t.transactionType}`,
    );
    this.getValueWindow(WiredTransactionDetailsView.PROPERTY_TIMESTAMP).text = t.readableTimestamp;
    this.getValueWindow(WiredTransactionDetailsView.PROPERTY_ROOM_ID).text = `${t.flatId}`;
    this.getValueWindow(WiredTransactionDetailsView.PROPERTY_CHEST_IDS).text = e.chestIds.join(", ");
    this.getValueWindow(WiredTransactionDetailsView.PROPERTY_USERNAME).text = t.userName;
    this.getValueWindow(WiredTransactionDetailsView.PROPERTY_EXTRA).text =
      t.transactionDefinitionInfo === "" ? "-" : t.transactionDefinitionInfo;
    this._withdrawalsOverview.itemsInitialize(
      t.withdrawCoinsCount,
      e.withdrawnFurnis,
      t.withdrawFurniCount,
      e.isIncompleteData,
    );
    this._depositsOverview.itemsInitialize(
      t.depositCoinsCount,
      e.depositedFurnis,
      t.depositFurniCount,
      e.isIncompleteData,
    );
    this._extraInfoBubble.visible = false;
    this._window.activate();
  }
  loc(e) {
    return this._controller.localizationManager.getLocalization(e, e);
  }
  dispose() {
    if (!this._disposed) {
      this._extraInfoBubble?.dispose();
      this._extraInfoBubble = null;
      this._withdrawalsOverview?.dispose();
      this._depositsOverview?.dispose();
      this._withdrawalsOverview = null;
      this._depositsOverview = null;
      this._window?.dispose();
      this._window = null;
      this._controller = null;
      this._windowManager = null;
      this._disposed = true;
    }
  }
  onClose = __name((e) => {
    this.hide();
  }, "onClose");
  onExtraInfoBubbleDeactivates = __name((e) => {
    this._extraInfoBubble.visible = false;
  }, "onExtraInfoBubbleDeactivates");
  onExtraButtonClick = __name((e) => {
    this._extraInfoBubble.visible = true;
    WiredChestWrapperView.relocateBubbleFocus(this._extraInfoBubble, this.extraInfoButton);
  }, "onExtraButtonClick");
  getValueWindow(e) {
    return this.getPairWindow(e).getListItemAt(1);
  }
  getPairWindow(e) {
    return this._window.findChildByName(`${e}_pair`);
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get withdrawalsContainer() {
    return this._window.findChildByName("withdrawals_container");
  }
  get depositsContainer() {
    return this._window.findChildByName("deposits_container");
  }
  get extraInfoButton() {
    return this._window.findChildByName("extra_info_button");
  }
};

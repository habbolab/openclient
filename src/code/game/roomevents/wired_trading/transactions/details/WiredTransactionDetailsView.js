var WiredTransactionDetailsView = class WiredTransactionDetailsView {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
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
      let desktop = this._windowManager.getDesktop(WiredTransactionDetailsView.DESKTOP_WINDOW_LAYER);
      desktop?.removeChild(this._window);
      this.clear();
    }
  }
  show() {
    if (!this.isShowing()) {
      let desktop = this._windowManager.getDesktop(WiredTransactionDetailsView.DESKTOP_WINDOW_LAYER);
      if (desktop != null) {
        desktop.addChild(this._window);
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
    let details = this._controller.details;
    let transactionInfo = details.transactionInfo;
    this.getValueWindow(WiredTransactionDetailsView.PROPERTY_TRANSACTION_TYPE).text = this.loc(
      `wired_transactions.type.${transactionInfo.transactionType}`,
    );
    this.getValueWindow(WiredTransactionDetailsView.PROPERTY_TIMESTAMP).text = transactionInfo.readableTimestamp;
    this.getValueWindow(WiredTransactionDetailsView.PROPERTY_ROOM_ID).text = `${transactionInfo.flatId}`;
    this.getValueWindow(WiredTransactionDetailsView.PROPERTY_CHEST_IDS).text = details.chestIds.join(", ");
    this.getValueWindow(WiredTransactionDetailsView.PROPERTY_USERNAME).text = transactionInfo.userName;
    this.getValueWindow(WiredTransactionDetailsView.PROPERTY_EXTRA).text =
      transactionInfo.transactionDefinitionInfo === "" ? "-" : transactionInfo.transactionDefinitionInfo;
    this._withdrawalsOverview.itemsInitialize(
      transactionInfo.withdrawCoinsCount,
      details.withdrawnFurnis,
      transactionInfo.withdrawFurniCount,
      details.isIncompleteData,
    );
    this._depositsOverview.itemsInitialize(
      transactionInfo.depositCoinsCount,
      details.depositedFurnis,
      transactionInfo.depositFurniCount,
      details.isIncompleteData,
    );
    this._extraInfoBubble.visible = false;
    this._window.activate();
  }
  loc(key) {
    return this._controller.localizationManager.getLocalization(key, key);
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
  onClose = __name((windowEvent) => {
    this.hide();
  }, "onClose");
  onExtraInfoBubbleDeactivates = __name((windowEvent) => {
    this._extraInfoBubble.visible = false;
  }, "onExtraInfoBubbleDeactivates");
  onExtraButtonClick = __name((windowEvent) => {
    this._extraInfoBubble.visible = true;
    WiredChestWrapperView.relocateBubbleFocus(this._extraInfoBubble, this.extraInfoButton);
  }, "onExtraButtonClick");
  getValueWindow(name) {
    return this.getPairWindow(name).getListItemAt(1);
  }
  getPairWindow(name) {
    return this._window.findChildByName(`${name}_pair`);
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

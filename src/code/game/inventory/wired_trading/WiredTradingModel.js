var WiredTradingModel = class WiredTradingModel {
  constructor(
    inventory,
    windowManagerComponent,
    communication,
    assetLibraryCollection,
    roomEngine,
    localization,
    soundManagerFlash10,
    notifications,
  ) {
    this._inventory = inventory;
    this._communication = communication;
    this._localization = localization;
    this._notifications = notifications;
    this._tradingView = new WiredTradingView(
      this,
      windowManagerComponent,
      assetLibraryCollection,
      roomEngine,
      this._localization,
      soundManagerFlash10,
    );
    this._tradeRequirementsModel = new WiredTradeRequirementsModel(this);
  }
  static {
    __name(this, "WiredTradingModel");
  }
  static CANCEL_REASON_NONE = 0;
  static STATE_READY = 0;
  static STATE_ADDING_ITEMS = 1;
  static STATE_COUNTDOWN = 2;
  static STATE_CONFIRMING = 3;
  static STATE_CONFIRMED = 4;
  _running = false;
  _disposed = false;
  _state = WiredTradingModel.STATE_READY;
  _ownUserItems = new HabboMap();
  _ownUserNumItems = 0;
  _ownUserNumCredits = 0;
  _wiredItems = new HabboMap();
  _wiredNumItems = 0;
  _wiredNumCredits = 0;
  _canAccept = false;
  _extra = 0;
  _timeoutSeconds = 0;
  _tradeStartTime = 0;
  _tradeRequirementsModel;
  _tradingView;
  get disposed() {
    return this._disposed;
  }
  get inventory() {
    if (this._inventory == null) throw new Error("WiredTradingModel has been disposed.");
    return this._inventory;
  }
  get running() {
    return this._running;
  }
  get state() {
    return this._state;
  }
  set state(state) {
    this._state = state;
    this._tradingView?.tradeStateUpdated();
  }
  get ownUserItems() {
    return this._ownUserItems;
  }
  get ownUserNumItems() {
    return this._ownUserNumItems;
  }
  get ownUserNumCredits() {
    return this._ownUserNumCredits;
  }
  get wiredItems() {
    return this._wiredItems;
  }
  get wiredNumItems() {
    return this._wiredNumItems;
  }
  get wiredNumCredits() {
    return this._wiredNumCredits;
  }
  get canAccept() {
    return this._canAccept;
  }
  get extra() {
    return this._extra;
  }
  get localization() {
    if (this._localization == null) throw new Error("WiredTradingModel has been disposed.");
    return this._localization;
  }
  get tradeRequirementsModel() {
    return this._tradeRequirementsModel;
  }
  get tradeTypeLocalization() {
    return (
      this._localization?.getLocalization(
        this.isPayment() ? "inventory.wired_trading.payment" : "inventory.wired_trading.trade",
      ) ?? ""
    );
  }
  get paymentLayoutType() {
    return this._tradeRequirementsModel?.requirement?.layoutType ?? null;
  }
  get secondsLeft() {
    if (this._timeoutSeconds <= 0 || this._tradeStartTime <= 0) return -1;
    let elapsedSeconds = Math.trunc((getTimer() - this._tradeStartTime) / 1e3);
    return Math.max(this._timeoutSeconds - elapsedSeconds, 0);
  }
  get ownUserCanTrade() {
    return true;
  }
  get ownUserNftItems() {
    return new HabboMap();
  }
  get tradingView() {
    return this._tradingView;
  }
  onWiredTradeInitiate(tradeRequirement, bubbleVisible, overridePreviousTrade, timeoutSeconds) {
    if (overridePreviousTrade) {
      this.close(false, false, false);
    }
    this._running = false;
    if (this._state !== WiredTradingModel.STATE_READY) {
      this.clear();
      this.state = WiredTradingModel.STATE_READY;
    }
    this._timeoutSeconds = timeoutSeconds;
    this._tradeStartTime = getTimer();
    this._tradingView?.startSecondsLeftTimer();
    this._tradeRequirementsModel?.setRequirements(tradeRequirement, bubbleVisible);
    this._inventory?.toggleInventorySubPage(InventorySubCategory.WIRED_TRADING);
    if (overridePreviousTrade) {
      this._tradeRequirementsModel?.highlightRefresh();
    }
  }
  requestInitialization() {}
  categorySwitch(category) {}
  subCategorySwitch(subCategory) {
    if (!this._running && subCategory === InventorySubCategory.WIRED_TRADING) {
      this.initializeNewTrade();
    } else {
      if (
        this._running &&
        subCategory !== InventorySubCategory.WIRED_TRADING &&
        this._state !== WiredTradingModel.STATE_READY
      ) {
        this.close(false, true);
      }
    }
  }
  closingInventoryView() {
    if (this._running) {
      this.close(true, true);
    }
  }
  initializeNewTrade() {
    this._running = true;
    this.clear();
    this.state = WiredTradingModel.STATE_ADDING_ITEMS;
    this._inventory?.onWiredTradeActiveChanged();
    this._inventory?.view?.activate();
    this._inventory?.furniModel?.updateView();
  }
  requestAddItemsToTrading(itemIds, isWallItem, spriteType, category, isGroupable, stuffData) {
    if (this._state === WiredTradingModel.STATE_ADDING_ITEMS) {
      this.send(new WiredTradeAddDeleteItemsMessageComposer(false, itemIds));
    }
  }
  requestAddNftsToTrading(nftIds) {}
  requestRemoveItemFromTrading(index) {
    if (this._state !== WiredTradingModel.STATE_ADDING_ITEMS) return;
    let item = this.ownUserItems.getWithIndex(index)?.peek();
    if (item != null) {
      this._communication?.connection.send(new WiredTradeAddDeleteItemsMessageComposer(true, [item.id]));
    }
  }
  requestAccept() {
    return this._state === WiredTradingModel.STATE_ADDING_ITEMS
      ? (this.send(new WiredTradeConfirmMessageComposer(false)), (this.state = WiredTradingModel.STATE_COUNTDOWN), true)
      : false;
  }
  confirmCountdownReady() {
    if (this._state === WiredTradingModel.STATE_COUNTDOWN) {
      this.state = WiredTradingModel.STATE_CONFIRMING;
    }
  }
  requestConfirm() {
    return this._state === WiredTradingModel.STATE_CONFIRMING
      ? (this.send(new WiredTradeConfirmMessageComposer(true)), (this.state = WiredTradingModel.STATE_CONFIRMED), true)
      : false;
  }
  send(messageComposer) {
    this._communication?.connection.send(messageComposer);
  }
  close(closeInventoryPage, requestCancel, updateFurniView = true) {
    if (this._running) {
      this._tradingView?.stopSecondsLeftTimer();
      if (this._state !== WiredTradingModel.STATE_READY && requestCancel) {
        this.requestCancelTrading();
      }
      this.clear();
      this.state = WiredTradingModel.STATE_READY;
      this._running = false;
      this._inventory?.onWiredTradeActiveChanged();
      if (closeInventoryPage) {
        this._inventory?.toggleInventorySubPage(InventorySubCategory.EMPTY);
      }
      if (updateFurniView) {
        this._inventory?.furniModel?.updateView();
      }
    }
  }
  requestCancelTrading() {
    this._communication?.connection.send(new WiredTradeCancelMessageComposer());
  }
  updateItemGroupMaps(tradingItemListParser, ownUserItems, wiredItems, canAccept, extra) {
    if (!(this._inventory == null || !this._running)) {
      this._ownUserItems = ownUserItems;
      this._ownUserNumItems = tradingItemListParser.firstUserNumItems;
      this._ownUserNumCredits = tradingItemListParser.firstUserNumCredits;
      this._wiredItems = wiredItems;
      this._wiredNumItems = tradingItemListParser.secondUserNumItems;
      this._wiredNumCredits = tradingItemListParser.secondUserNumCredits;
      this._canAccept = canAccept;
      this._extra = extra;
      this._tradingView?.updateAllUI();
      this._tradeRequirementsModel?.requirementsStateUpdated();
      this._inventory.furniModel?.updateItemLocks();
    }
  }
  tradeIsCancelled(cancelReason) {
    this._inventory?.wiredTradingModel?.close(true, false);
    this._tradingView?.alertTradeCancelled(cancelReason);
  }
  tradeIsCompleted() {
    this._inventory?.wiredTradingModel?.close(true, false);
  }
  updateView() {}
  selectItemById(itemId) {}
  getInventory() {
    return this.inventory;
  }
  getWindowContainer() {
    return this._tradingView?.getWindowContainer() ?? null;
  }
  getOwnItemIdsInTrade() {
    let itemIds = [];
    if (this._ownUserItems == null || this._ownUserItems.disposed) return itemIds;
    for (let i = 0; i < this._ownUserItems.length; i++) {
      let withIndex = this._ownUserItems.getWithIndex(i);
      if (withIndex != null)
        for (let j = 0; j < withIndex.getTotalCount(); j++) {
          let item = withIndex.getAt(j);
          if (item != null) {
            itemIds.push(item.ref);
          }
        }
    }
    return itemIds;
  }
  isPayment() {
    return this._tradeRequirementsModel?.requirement?.isPaymentOnly() ?? true;
  }
  dispose() {
    if (!this._disposed) {
      this._tradeRequirementsModel?.dispose();
      this._tradeRequirementsModel = null;
      this._tradingView?.dispose();
      this._tradingView = null;
      this._inventory = null;
      this._communication = null;
      this._localization = null;
      this._notifications = null;
      this._disposed = true;
    }
  }
  clear() {
    this._ownUserItems = new HabboMap();
    this._ownUserNumCredits = 0;
    this._ownUserNumItems = 0;
    this._wiredItems = new HabboMap();
    this._wiredNumCredits = 0;
    this._wiredNumItems = 0;
    this._canAccept = false;
    this._extra = 0;
    this._tradingView?.updateAllUI();
  }
};

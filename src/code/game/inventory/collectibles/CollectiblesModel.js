var CollectiblesModel = class {
  constructor(e, t, r, a, s, o) {
    this._controller = e;
    this._communication = t;
    this._assets = r;
    this._roomEngine = a;
    this._catalog = s;
    this._assets;
    this._roomEngine;
    this._catalog;
    this._view = new InventoryCollectiblesView(this, o);
  }
  static {
    __name(this, "CollectiblesModel");
  }
  _view;
  _disposed = false;
  _isLoaded = false;
  _items = new HabboMap();
  _requestedInventoryThisTrade = false;
  _selected = null;
  get disposed() {
    return this._disposed;
  }
  get controller() {
    if (this._controller == null) throw new Error("CollectiblesModel has been disposed.");
    return this._controller;
  }
  get items() {
    return this._items;
  }
  get selected() {
    return this._selected;
  }
  isListInitialized() {
    return this._isLoaded;
  }
  setListInitialized() {
    this._isLoaded = true;
    this._view?.updateState();
  }
  dispose() {
    if (!this._disposed) {
      this._view?.dispose();
      this._view = null;
      this._items.dispose();
      this._controller = null;
      this._catalog = null;
      this._assets = null;
      this._communication = null;
      this._roomEngine = null;
      this._disposed = true;
    }
  }
  onTradeComplete() {
    this._isLoaded = false;
    this.controller.setInventoryCategoryInit(InventoryCategory.COLLECTIBLES, false);
    this._view?.updateState();
  }
  initCollectibles(e) {
    let t = e.getKeys();
    let r = this._items.getKeys();
    let a = [];
    let s = [];
    for (let o of r)
      if (!t.includes(o)) {
        let d = this._items.remove(o);
        if (d != null) {
          a.push(d);
        }
      }
    for (let o of t)
      if (!r.includes(o)) {
        let d = e.getValue(o);
        if (d != null) {
          this._items.add(o, d);
          s.push(d);
        }
      }
    this._view?.initCollectibles(s, a);
    if (!this.controller.checkCategoryInitilization(InventoryCategory.COLLECTIBLES)) {
      this.controller.setInventoryCategoryInit(InventoryCategory.COLLECTIBLES);
      this.setListInitialized();
    }
  }
  requestAddTrading(e, t) {
    if (e == null || t < 1 || t > e.unlockedAssetCount) return;
    let r = e.pop(t);
    if (r.length > 0) {
      this.controller.tradingModel?.requestAddNftsToTrading(r);
    }
  }
  updateItemLocks() {
    this._view?.unlockAll();
    let e = this.controller.tradingModel;
    if (!(e == null || !e.running)) {
      for (let t of e.ownUserNftItems.getValues()) {
        let r = this._view?.findGroupedItem(t.item, false) ?? null;
        if (r != null) for (let a of t.assetIds) r.lockAsset(a);
      }
      this._view?.updatePreview();
    }
  }
  setSelected(e) {
    if (e !== this._selected) {
      if (this._selected != null) {
        this._selected.isSelected = false;
        this._selected = null;
      }
      if (e != null) {
        e.isSelected = true;
        this._selected = e;
      }
      this._view?.updatePreview();
    }
  }
  requestInitialization() {}
  categorySwitch(e) {
    if (e === InventoryCategory.COLLECTIBLES && this._controller?.isVisible) {
      this._controller.events.dispatchEvent?.(
        new FlashEvent(HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_COLLECTIBLES),
      );
      this.requestNftAssets();
      this._view?.updateContainerVisibility();
    }
  }
  getWindowContainer() {
    return this._view?.getWindowContainer() ?? null;
  }
  closingInventoryView() {
    if (this._view?.isVisible) {
      this.resetUnseenItems();
    }
  }
  subCategorySwitch(e) {
    switch (e) {
      case InventorySubCategory.TRADING:
        this._requestedInventoryThisTrade = false;
        if (this._view?.isVisible) {
          this.requestNftAssets();
        }
        break;
      case InventorySubCategory.EMPTY:
        this._view?.unlockAll();
        break;
    }
  }
  requestNftAssets() {
    if (!this._requestedInventoryThisTrade) {
      this._requestedInventoryThisTrade = true;
      this._communication?.connection.send(new GetNftTradeInventoryComposer());
    }
  }
  updateView() {}
  getGroupedItemById(e) {
    let t = this._items.getValue(e) ?? null;
    return t == null ? null : (this._view?.findGroupedItem(t) ?? null);
  }
  resetUnseenItems() {
    this._controller?.unseenItemTracker.resetCategory(UnseenItemCategoryEnum.COLLECTIBLES);
    this._controller?.updateUnseenItemCounts();
  }
  isUnseen(e) {
    return this._controller?.unseenItemTracker.isUnseen(UnseenItemCategoryEnum.BOT, e) ?? false;
  }
  selectItemById(e) {}
};

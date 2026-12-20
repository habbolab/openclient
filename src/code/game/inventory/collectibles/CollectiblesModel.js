var CollectiblesModel = class {
  constructor(controller, communication, assets, roomEngine, catalog, windowManager) {
    this._controller = controller;
    this._communication = communication;
    this._assets = assets;
    this._roomEngine = roomEngine;
    this._catalog = catalog;
    this._assets;
    this._roomEngine;
    this._catalog;
    this._view = new InventoryCollectiblesView(this, windowManager);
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
  initCollectibles(map) {
    let keys = map.getKeys();
    let currentKeys = this._items.getKeys();
    let removedItems = [];
    let addedItems = [];
    for (let key of currentKeys)
      if (!keys.includes(key)) {
        let removed = this._items.remove(key);
        if (removed != null) {
          removedItems.push(removed);
        }
      }
    for (let key of keys)
      if (!currentKeys.includes(key)) {
        let value = map.getValue(key);
        if (value != null) {
          this._items.add(key, value);
          addedItems.push(value);
        }
      }
    this._view?.initCollectibles(addedItems, removedItems);
    if (!this.controller.checkCategoryInitilization(InventoryCategory.COLLECTIBLES)) {
      this.controller.setInventoryCategoryInit(InventoryCategory.COLLECTIBLES);
      this.setListInitialized();
    }
  }
  requestAddTrading(collectibleGroupedItem, amount) {
    if (collectibleGroupedItem == null || amount < 1 || amount > collectibleGroupedItem.unlockedAssetCount) return;
    let assetIds = collectibleGroupedItem.pop(amount);
    if (assetIds.length > 0) {
      this.controller.tradingModel?.requestAddNftsToTrading(assetIds);
    }
  }
  updateItemLocks() {
    this._view?.unlockAll();
    let tradingModel = this.controller.tradingModel;
    if (!(tradingModel == null || !tradingModel.running)) {
      for (let nftItem of tradingModel.ownUserNftItems.getValues()) {
        let groupedItem = this._view?.findGroupedItem(nftItem.item, false) ?? null;
        if (groupedItem != null) for (let assetId of nftItem.assetIds) groupedItem.lockAsset(assetId);
      }
      this._view?.updatePreview();
    }
  }
  setSelected(selected) {
    if (selected !== this._selected) {
      if (this._selected != null) {
        this._selected.isSelected = false;
        this._selected = null;
      }
      if (selected != null) {
        selected.isSelected = true;
        this._selected = selected;
      }
      this._view?.updatePreview();
    }
  }
  requestInitialization() {}
  categorySwitch(categoryId) {
    if (categoryId === InventoryCategory.COLLECTIBLES && this._controller?.isVisible) {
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
  subCategorySwitch(subCategoryId) {
    switch (subCategoryId) {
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
  getGroupedItemById(id) {
    let value = this._items.getValue(id) ?? null;
    return value == null ? null : (this._view?.findGroupedItem(value) ?? null);
  }
  resetUnseenItems() {
    this._controller?.unseenItemTracker.resetCategory(UnseenItemCategoryEnum.COLLECTIBLES);
    this._controller?.updateUnseenItemCounts();
  }
  isUnseen(id) {
    return this._controller?.unseenItemTracker.isUnseen(UnseenItemCategoryEnum.BOT, id) ?? false;
  }
  selectItemById(id) {}
};

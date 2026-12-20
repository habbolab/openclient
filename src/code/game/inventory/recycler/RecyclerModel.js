var RecyclerModel = class RecyclerModel {
  constructor(inventory, windowManagerComponent, communication, assetSource, roomEngine, localization) {
    this._inventory = inventory;
    this._communication = communication;
    this._assetSource = assetSource;
    this._roomEngine = roomEngine;
    this._localization = localization;
  }
  static {
    __name(this, "RecyclerModel");
  }
  static STATE_READY = 0;
  static STATE_ACTIVE = 1;
  static NUMBER_OF_SLOTS = 5;
  _disposed = false;
  _state = RecyclerModel.STATE_READY;
  _itemList = null;
  get running() {
    return this._state === RecyclerModel.STATE_ACTIVE;
  }
  get active() {
    return this.running;
  }
  get state() {
    return this._state;
  }
  set state(state) {
    this._state = state;
  }
  get disposed() {
    return this._disposed;
  }
  get numberOfSlots() {
    return RecyclerModel.NUMBER_OF_SLOTS;
  }
  get recyclerDisabled() {
    return false;
  }
  get ducketCost() {
    return 0;
  }
  get timeout() {
    return 0;
  }
  dispose() {
    if (!this._disposed) {
      this.stopRecycler();
      this._inventory = null;
      this._communication = null;
      this._assetSource = null;
      this._roomEngine = null;
      this._localization = null;
      this._disposed = true;
    }
  }
  startRecycler() {
    if (this._inventory?.furniModel != null) {
      this._state = RecyclerModel.STATE_ACTIVE;
      this._itemList = new HabboMap();
      this._inventory.furniModel.showRecyclable(true);
    }
  }
  stopRecycler() {
    if (!(this._itemList == null || this._inventory?.furniModel == null)) {
      this._state = RecyclerModel.STATE_READY;
      this._inventory.furniModel.showRecyclable(false);
      for (let itemId of this._itemList.getKeys()) this._inventory.furniModel.removeLockFrom(itemId);
      this._itemList.dispose();
      this._itemList = null;
    }
  }
  lockSelectedFurni() {
    if (this._itemList == null || this._inventory?.furniModel == null) return 0;
    let selectedFurniToRecycler = this._inventory.furniModel.requestSelectedFurniToRecycler();
    return selectedFurniToRecycler == null
      ? 0
      : (this._itemList.hasKey(selectedFurniToRecycler.id) ||
          this._itemList.add(selectedFurniToRecycler.id, selectedFurniToRecycler),
        selectedFurniToRecycler.id);
  }
  releaseFurni(itemId) {
    if (this._itemList == null) return true;
    let value = this._itemList.getValue(itemId);
    let furniModel = this._inventory?.furniModel;
    return value == null || furniModel == null
      ? false
      : (furniModel.removeLockFrom(itemId), this._itemList.remove(itemId), true);
  }
  getOwnItemsInRecycler() {
    return this._itemList?.getKeys() ?? [];
  }
  init(view = null) {}
  activate() {
    this.startRecycler();
  }
  cancel() {
    this.stopRecycler();
  }
  releaseAllSlots() {
    if (this._itemList != null) for (let itemId of [...this._itemList.getKeys()]) this.releaseFurni(itemId);
  }
  empty() {
    this.releaseAllSlots();
  }
  secondsToWait() {
    return 0;
  }
  setNextRecycleAllowedTimestamp(nextRecycleAllowedTimestamp) {}
  setSystemStatus(systemStatus, timeoutSeconds) {}
  setFinished(finishedStatus, prizeId) {}
  requestInitialization() {}
  categorySwitch(categoryId) {}
  subCategorySwitch(subCategoryId) {}
  closingInventoryView() {}
  getWindowContainer() {
    return null;
  }
  updateView() {}
  selectItemById(itemId) {}
  getSlotContent(slotIndex) {
    if (this._itemList == null || slotIndex < 0 || slotIndex >= this.numberOfSlots) return null;
    let withIndex = this._itemList.getWithIndex(slotIndex);
    return withIndex == null
      ? null
      : new FurniSlotItem(withIndex.id, withIndex.category, withIndex.type, withIndex.stuffData.getLegacyString());
  }
  releaseSlot(slotIndex) {
    let withIndex = this._itemList?.getWithIndex(slotIndex);
    if (withIndex != null) {
      this.releaseFurni(withIndex.id);
    }
  }
  placeObjectAtSlot(slotIndex, objectId, category, typeId, extra, useFirstFreeSlot = false) {
    if (!(slotIndex < 0 || slotIndex >= this.numberOfSlots || !this.running)) {
      this.lockSelectedFurni();
    }
  }
  executeRecycler() {}
  isReadyToRecycle() {
    return this.running && (this._itemList?.length ?? 0) === this.numberOfSlots;
  }
  hasEnoughDuckets() {
    return true;
  }
  setRoomSessionActive(roomSessionActive) {}
  storePrizeTable(prizeLevels) {}
  getPrizeTable(callback) {
    callback?.([]);
    return [];
  }
};

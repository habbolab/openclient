var RecyclerLogic = class RecyclerLogic {
  constructor(catalog, windowManager) {
    this._catalog = catalog;
    this._windowManager = windowManager;
    this._numberOfSlots = this._catalog?.getInteger("recycler.number_of_slots", 5) ?? 5;
  }
  static {
    __name(this, "RecyclerLogic");
  }
  static STATUS_OFF = 0;
  static STATUS_READY = 1;
  static STATUS_WAITING_FOR_SERVER = 2;
  _localStatus = RecyclerLogic.STATUS_OFF;
  _systemStatus = RecyclerStatusMessageEvent.SYSTEM_STATUS_DISABLED;
  _nextRecycleAllowedTimestamp = 0;
  _furniSlotItems = [];
  _view = null;
  _prizes = null;
  _prizeTableCallback = null;
  _numberOfSlots;
  get active() {
    return this.statusActive && this.systemActive;
  }
  get numberOfSlots() {
    return this._numberOfSlots;
  }
  get recyclerDisabled() {
    return !this.systemActive;
  }
  get ducketCost() {
    return this._catalog?.getInteger("recycler.ducket_cost", 0) ?? 0;
  }
  get timeout() {
    return this._catalog?.getInteger("recycler.timeout_seconds", 10) ?? 10;
  }
  dispose() {
    this._furniSlotItems = [];
    this._catalog = null;
    this._windowManager = null;
    this._view = null;
    this._prizes = null;
    this._prizeTableCallback = null;
  }
  init(view = null) {
    this._localStatus = RecyclerLogic.STATUS_WAITING_FOR_SERVER;
    this._furniSlotItems = new Array(this._numberOfSlots).fill(null);
    if (view != null) {
      this._view = view;
      this._catalog?.getRecyclerStatus();
    }
  }
  activate() {
    if (this.systemActive) {
      this._localStatus = RecyclerLogic.STATUS_READY;
    }
  }
  cancel() {
    this._catalog?.setupInventoryForRecycler(false);
    this.releaseAllSlots();
    this._localStatus = RecyclerLogic.STATUS_OFF;
  }
  releaseAllSlots() {
    if (this.ready) {
      for (let i = 0; i < this._numberOfSlots; i++) {
        let slotItem = this._furniSlotItems[i];
        if (slotItem != null) {
          this._catalog?.returnInventoryFurniFromRecycler(slotItem.id);
          this._furniSlotItems[i] = null;
        }
      }
      this.updateRecyclerSlots();
      this.updateRecyclerButton();
    }
  }
  empty() {
    for (let i = 0; i < this._numberOfSlots; i++) this.releaseSlot(i);
    this.updateRecyclerSlots();
    this.updateRecyclerButton();
  }
  secondsToWait() {
    return this._systemStatus === RecyclerStatusMessageEvent.SYSTEM_STATUS_TIMEOUT
      ? Math.max(0, Math.ceil((this._nextRecycleAllowedTimestamp - getTimer()) / 1e3))
      : 0;
  }
  setNextRecycleAllowedTimestamp(nextRecycleAllowedTimestamp) {
    this._nextRecycleAllowedTimestamp = nextRecycleAllowedTimestamp;
    if (this._nextRecycleAllowedTimestamp > getTimer()) {
      this._systemStatus = RecyclerStatusMessageEvent.SYSTEM_STATUS_TIMEOUT;
    }
  }
  setSystemStatus(systemStatus, timeoutSeconds) {
    this._systemStatus = systemStatus;
    this.setNextRecycleAllowedTimestamp(getTimer() + timeoutSeconds * 1e3);
    if (!this.systemActive) {
      if (this._view == null || this._view.disposed) return;
      this._view.updateUI();
      return;
    }
    this._localStatus = RecyclerLogic.STATUS_READY;
    !(this._view == null || this._view.disposed) &&
      (this._view.updateUI(),
      this._catalog?.setupInventoryForRecycler(
        this._systemStatus !== RecyclerStatusMessageEvent.SYSTEM_STATUS_DISABLED,
      ),
      this.verifyRoomSessionStatus(),
      this.updateRecyclerSlots(),
      this.updateRecyclerButton());
  }
  setFinished(finishedStatus, prizeId) {
    if (this.statusActive && ((this._localStatus = RecyclerLogic.STATUS_READY), !!this.systemActive)) {
      switch (finishedStatus) {
        case RecyclerFinishedMessageEvent.FINISHED_OK:
          this._view?.updateUI();
          break;
        case RecyclerFinishedMessageEvent.FINISHED_FAIL:
          this._windowManager?.alert("${generic.alert.title}", "${recycler.info.closed}", 0, this.onAlertClose);
          this._view?.updateUI();
          break;
        default:
          break;
      }
      this.releaseAllSlots();
    }
  }
  getSlotContent(slotIndex) {
    return slotIndex < 0 || slotIndex >= this._furniSlotItems.length ? null : this._furniSlotItems[slotIndex];
  }
  placeObjectAtSlot(slotIndex, objectId, category, typeId, xxxExtra, useFirstFreeSlot = false) {
    if (!this.ready) return;
    let slotItem;
    if (!useFirstFreeSlot) {
      slotItem = this._furniSlotItems[slotIndex];
      if (slotItem != null) {
        this.releaseSlot(slotIndex);
      }
    } else if (this._furniSlotItems.length > 0) {
      slotItem = this._furniSlotItems[0];
      let searchIndex = 0;
      for (; slotItem != null && searchIndex < this._numberOfSlots;) {
        slotItem = this._furniSlotItems[searchIndex];
        if (slotItem != null) {
          searchIndex++;
        }
      }
      if (slotItem == null) slotIndex = searchIndex;
      else return;
    }
    let inventoryItemId = this._catalog?.openInventoryCategory() ?? 0;
    if (inventoryItemId === 0) {
      this._windowManager?.alert("${generic.alert.title}", "${recycler.alert.non.recyclable}", 0, this.onAlertClose);
      return;
    }
    this._furniSlotItems[slotIndex] = new FurniSlotItem(inventoryItemId, category, typeId, xxxExtra);
    this.updateRecyclerSlots();
    this.updateRecyclerButton();
  }
  releaseSlot(slotIndex) {
    if (!this.ready) return;
    let slotItem = this._furniSlotItems[slotIndex];
    if (slotItem != null && this._catalog?.returnInventoryFurniFromRecycler(slotItem.id)) {
      this._furniSlotItems[slotIndex] = null;
      this.updateRecyclerSlots();
      this.updateRecyclerButton();
    }
  }
  executeRecycler() {
    if (!this.isReadyToRecycle()) return;
    this._localStatus = RecyclerLogic.STATUS_WAITING_FOR_SERVER;
    this.updateRecyclerButton();
    let itemIds = [];
    for (let slotItem of this._furniSlotItems) {
      if (slotItem == null) return;
      itemIds.push(slotItem.id);
    }
    this._catalog?.sendRecycleItems(itemIds);
    this._view?.updateUI();
  }
  isReadyToRecycle() {
    return !this.ready || !this._catalog?.privateRoomSessionActive
      ? false
      : this.isTradingActive()
        ? (this._windowManager?.alert("${generic.alert.title}", "${recycler.alert.trading}", 0, this.onAlertClose),
          false)
        : this.isPoolFull();
  }
  hasEnoughDuckets() {
    return (this._catalog?.getPurse().getActivityPointsForType(ActivityPointTypeEnum.DUCKET) ?? 0) >= this.ducketCost;
  }
  setRoomSessionActive(roomSessionActive) {
    if (!roomSessionActive) {
      this.empty();
      this.verifyRoomSessionStatus();
    }
    this.updateRecyclerButton();
  }
  storePrizeTable(prizeLevels) {
    this._prizes = prizeLevels.map((prizeLevelData) => new PrizeLevelContainer(prizeLevelData, this._catalog));
    if (this._prizeTableCallback != null) {
      this._prizeTableCallback(this._prizes);
      this._prizeTableCallback = null;
    }
  }
  getPrizeTable(prizeTableCallback) {
    return this._prizes == null
      ? ((this._prizeTableCallback = prizeTableCallback), this._catalog?.getRecyclerPrizes(), null)
      : this._prizes;
  }
  get statusActive() {
    return this._localStatus !== RecyclerLogic.STATUS_OFF;
  }
  get systemActive() {
    return this._systemStatus !== RecyclerStatusMessageEvent.SYSTEM_STATUS_DISABLED;
  }
  get ready() {
    return this.active && this._localStatus === RecyclerLogic.STATUS_READY;
  }
  verifyRoomSessionStatus() {
    if (!this._catalog?.privateRoomSessionActive && this.ready) {
      this._windowManager?.alert("${generic.alert.title}", "${recycler.alert.privateroom}", 0, this.onAlertClose);
    }
  }
  updateRecyclerSlots() {
    if (!(this._view == null || !this.statusActive)) {
      this._view.updateSlots();
    }
  }
  updateRecyclerButton() {
    if (!(this._view == null || !this.statusActive)) {
      this._view.updateRecycleButton();
    }
  }
  isPoolFull() {
    return this._furniSlotItems.length < this._numberOfSlots
      ? false
      : this._furniSlotItems.every((slotItem) => slotItem != null);
  }
  isTradingActive() {
    return this._catalog?.tradingActive ?? false;
  }
  onAlertClose = __name((alert, event) => {
    alert?.dispose();
  }, "onAlertClose");
};

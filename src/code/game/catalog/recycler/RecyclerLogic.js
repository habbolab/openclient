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
        let t = this._furniSlotItems[i];
        if (t != null) {
          this._catalog?.returnInventoryFurniFromRecycler(t.id);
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
  setSystemStatus(systemStatus, t) {
    this._systemStatus = systemStatus;
    this.setNextRecycleAllowedTimestamp(getTimer() + t * 1e3);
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
  setFinished(e, t) {
    if (this.statusActive && ((this._localStatus = RecyclerLogic.STATUS_READY), !!this.systemActive)) {
      switch (e) {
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
  getSlotContent(e) {
    return e < 0 || e >= this._furniSlotItems.length ? null : this._furniSlotItems[e];
  }
  placeObjectAtSlot(e, t, r, a, s, o = false) {
    if (!this.ready) return;
    let d;
    if (!o) {
      d = this._furniSlotItems[e];
      if (d != null) {
        this.releaseSlot(e);
      }
    } else if (this._furniSlotItems.length > 0) {
      d = this._furniSlotItems[0];
      let f = 0;
      for (; d != null && f < this._numberOfSlots;) {
        d = this._furniSlotItems[f];
        if (d != null) {
          f++;
        }
      }
      if (d == null) e = f;
      else return;
    }
    let c = this._catalog?.openInventoryCategory() ?? 0;
    if (c === 0) {
      this._windowManager?.alert("${generic.alert.title}", "${recycler.alert.non.recyclable}", 0, this.onAlertClose);
      return;
    }
    this._furniSlotItems[e] = new FurniSlotItem(c, r, a, s);
    this.updateRecyclerSlots();
    this.updateRecyclerButton();
  }
  releaseSlot(e) {
    if (!this.ready) return;
    let t = this._furniSlotItems[e];
    if (t != null && this._catalog?.returnInventoryFurniFromRecycler(t.id)) {
      this._furniSlotItems[e] = null;
      this.updateRecyclerSlots();
      this.updateRecyclerButton();
    }
  }
  executeRecycler() {
    if (!this.isReadyToRecycle()) return;
    this._localStatus = RecyclerLogic.STATUS_WAITING_FOR_SERVER;
    this.updateRecyclerButton();
    let e = [];
    for (let t of this._furniSlotItems) {
      if (t == null) return;
      e.push(t.id);
    }
    this._catalog?.sendRecycleItems(e);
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
  setRoomSessionActive(e) {
    if (!e) {
      this.empty();
      this.verifyRoomSessionStatus();
    }
    this.updateRecyclerButton();
  }
  storePrizeTable(e) {
    this._prizes = e.map((t) => new PrizeLevelContainer(t, this._catalog));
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
    return this._furniSlotItems.length < this._numberOfSlots ? false : this._furniSlotItems.every((e) => e != null);
  }
  isTradingActive() {
    return this._catalog?.tradingActive ?? false;
  }
  onAlertClose = __name((e, t) => {
    e?.dispose();
  }, "onAlertClose");
};

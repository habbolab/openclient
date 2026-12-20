var FurniChestSubController = class extends AbstractChestSubController {
  static {
    __name(this, "FurniChestSubController");
  }
  _view;
  _storages;
  constructor(e) {
    super(e);
    this._storages = [];
    this.addMessageEvent(new ItemsChestContentsUpdatedMessageEvent((event) => this.onItemsUpdated(event)));
    this.addMessageEvent(new ItemsChestContentsChunkMessageEvent((event) => this.onItemsChunk(event)));
    this._view = new FurniChestView(this);
  }
  onItemsUpdated(itemsChestContentsUpdatedMessageEvent) {
    let t = ClassUtils.getParserAs(itemsChestContentsUpdatedMessageEvent, ItemsChestContentsUpdatedMessageParser);
    if (
      t == null ||
      this.parentController.activeChestId !== t.chestId ||
      this.parentController.status !== WiredChestController.STATUS_OPEN
    )
      return;
    let r = new Set();
    for (let c of t.removedIds ?? []) r.add(c);
    let a = [];
    let s = [];
    let o = [];
    let d = new Set();
    for (let c of this._storages)
      if (r.has(c.inventoryId)) {
        s.push(c);
      } else {
        a.push(c);
        d.add(c.inventoryId);
      }
    for (let c of t.addedStorage ?? [])
      if (!d.has(c.inventoryId)) {
        o.push(c);
        a.push(c);
        d.add(c.inventoryId);
      }
    this._storages = a;
    this._view.itemsUpdated(s, o);
  }
  onItemsChunk(itemsChestContentsChunkMessageEvent) {
    let t = ClassUtils.getParserAs(itemsChestContentsChunkMessageEvent, ItemsChestContentsChunkMessageParser);
    if (t == null) return;
    let chestId = t.chestId;
    if (t.fragmentNo === 0) {
      if (this.parentController.requestedChestId !== chestId) return;
      this._view.clear();
      this._storages = [];
      this.parentController.setOpeningStatus(chestId);
    }
    for (let a of t.storageChunk ?? []) this._storages.push(a);
    if (t.fragmentNo === t.totalFragments - 1) {
      this.parentController.setOpenStatus(chestId, this);
      this._view.itemsInitialize(this._storages);
    }
  }
  withdrawItemsWithType(chestItemType, t) {
    this.parentController.send(new WithdrawItemsFromChestMessageComposer(this.viewingChestId, chestItemType, t));
  }
  viewLogsWithType(chestItemType) {}
  get type() {
    return WiredChestType.TYPE_FURNI;
  }
  get title() {
    return this.localize("wiredchests.furni_chest");
  }
  get view() {
    return this._view.container;
  }
  get isEmpty() {
    return this._storages.length === 0;
  }
  get itemCount() {
    return this._storages.length;
  }
  clear() {
    this._storages = [];
    this._view.clear();
    super.clear();
  }
  updateUI() {
    this._view.updateUI();
  }
  dispose() {
    if (!this.disposed) {
      this._view?.dispose();
      this._view = null;
      super.dispose();
    }
  }
};

var FurniChestSubController = class extends AbstractChestSubController {
  static {
    __name(this, "FurniChestSubController");
  }
  _view;
  _storages;
  constructor(parentController) {
    super(parentController);
    this._storages = [];
    this.addMessageEvent(new ItemsChestContentsUpdatedMessageEvent((event) => this.onItemsUpdated(event)));
    this.addMessageEvent(new ItemsChestContentsChunkMessageEvent((event) => this.onItemsChunk(event)));
    this._view = new FurniChestView(this);
  }
  onItemsUpdated(itemsChestContentsUpdatedMessageEvent) {
    let parser = ClassUtils.getParserAs(itemsChestContentsUpdatedMessageEvent, ItemsChestContentsUpdatedMessageParser);
    if (
      parser == null ||
      this.parentController.activeChestId !== parser.chestId ||
      this.parentController.status !== WiredChestController.STATUS_OPEN
    )
      return;
    let removedIdSet = new Set();
    for (let c of parser.removedIds ?? []) removedIdSet.add(c);
    let keptStorages = [];
    let removedStorages = [];
    let addedStorages = [];
    let knownInventoryIds = new Set();
    for (let c of this._storages)
      if (removedIdSet.has(c.inventoryId)) {
        removedStorages.push(c);
      } else {
        keptStorages.push(c);
        knownInventoryIds.add(c.inventoryId);
      }
    for (let c of parser.addedStorage ?? [])
      if (!knownInventoryIds.has(c.inventoryId)) {
        addedStorages.push(c);
        keptStorages.push(c);
        knownInventoryIds.add(c.inventoryId);
      }
    this._storages = keptStorages;
    this._view.itemsUpdated(removedStorages, addedStorages);
  }
  onItemsChunk(itemsChestContentsChunkMessageEvent) {
    let parser = ClassUtils.getParserAs(itemsChestContentsChunkMessageEvent, ItemsChestContentsChunkMessageParser);
    if (parser == null) return;
    let chestId = parser.chestId;
    if (parser.fragmentNo === 0) {
      if (this.parentController.requestedChestId !== chestId) return;
      this._view.clear();
      this._storages = [];
      this.parentController.setOpeningStatus(chestId);
    }
    for (let storage of parser.storageChunk ?? []) this._storages.push(storage);
    if (parser.fragmentNo === parser.totalFragments - 1) {
      this.parentController.setOpenStatus(chestId, this);
      this._view.itemsInitialize(this._storages);
    }
  }
  withdrawItemsWithType(chestItemType, amount) {
    this.parentController.send(new WithdrawItemsFromChestMessageComposer(this.viewingChestId, chestItemType, amount));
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

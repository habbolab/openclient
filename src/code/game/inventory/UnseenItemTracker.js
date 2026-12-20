var UnseenItemTracker = class {
  constructor(communication, events, inventory) {
    this._communication = communication;
    this._events = events;
    this._inventory = inventory;
    this._communication?.addHabboConnectionMessageEvent(new UnseenItemsEvent((event) => this.onUnseenItems(event)));
  }
  static {
    __name(this, "UnseenItemTracker");
  }
  _unseenItems = new Map();
  _itemsMovedToTop = new Map();
  dispose() {
    this._communication = null;
    this._events = null;
    this._inventory = null;
    this._unseenItems.clear();
    this._itemsMovedToTop.clear();
  }
  resetCategory(category) {
    return this.getCount(category) === 0
      ? false
      : (this._unseenItems.delete(category),
        this._itemsMovedToTop.delete(category),
        this.sendResetCategoryMessage(category),
        this.sendUpdateEvent(),
        true);
  }
  resetItems(category, itemIds) {
    if (this.getCount(category) === 0) return false;
    let unseenIds = this._unseenItems.get(category);
    for (let itemId of itemIds) unseenIds?.remove(itemId);
    this.removeItemsFromMovedToTop(category, itemIds);
    this.sendResetItemsMessage(category, itemIds);
    this.sendUpdateEvent();
    return true;
  }
  resetCategoryIfEmpty(category) {
    return this.getCount(category) === 0
      ? (this._unseenItems.delete(category),
        this._itemsMovedToTop.delete(category),
        this.sendResetCategoryMessage(category),
        this.sendUpdateEvent(),
        true)
      : false;
  }
  isUnseen(category, itemId) {
    return this._unseenItems.get(category)?.contains(itemId) ?? false;
  }
  removeUnseen(category, itemId) {
    return this._unseenItems.get(category)?.remove(itemId)
      ? (this.removeItemsFromMovedToTop(category, [itemId]), this.sendUpdateEvent(), true)
      : false;
  }
  getIds_(category) {
    return this._unseenItems.get(category)?.toArray() ?? [];
  }
  getCount(category) {
    return this._unseenItems.get(category)?.length ?? 0;
  }
  setUnseenItem(category, itemId) {
    this.addItems(category, [itemId]);
    this.onUnseenItemsUpdate();
  }
  setUnseenItemMovedToTop(category, itemIds) {
    this.addItems(category, itemIds, this._itemsMovedToTop);
  }
  isUnseenItemMovedToTop(category, itemId) {
    return this._itemsMovedToTop.get(category)?.contains(itemId) ?? false;
  }
  onUnseenItems(unseenItemsEvent) {
    let parser = unseenItemsEvent.getParser();
    for (let category of parser.getCategories()) this.addItems(category, parser.getItemsByCategory(category));
    this.onUnseenItemsUpdate();
  }
  onUnseenItemsUpdate() {
    let inventory = this._inventory;
    if (inventory?.isInitialized) {
      inventory.updateUnseenItemCounts();
      inventory.furniModel?.updateUnseenItemsThumbs?.();
      inventory.petsModel?.updateView?.();
      inventory.botsModel?.updateView?.();
    }
    this.sendUpdateEvent();
  }
  sendUpdateEvent() {
    let habboUnseenItemsUpdatedEvent = new HabboUnseenItemsUpdatedEvent();
    for (let category of UnseenItemCategoryEnum.INVENTORY_CATEGORIES) {
      let count = this.getCount(category);
      habboUnseenItemsUpdatedEvent.setCategoryCount(category, count);
      if (UnseenItemCategoryEnum.INVENTORY_CATEGORIES.indexOf(category) >= 0) {
        habboUnseenItemsUpdatedEvent.inventoryCount += count;
      }
    }
    this._events?.dispatchEvent?.(habboUnseenItemsUpdatedEvent);
  }
  addItems(category, itemIds, itemSets = this._unseenItems) {
    if (itemIds == null) return;
    let itemSet = itemSets.get(category);
    if (itemSet == null) {
      itemSet = new CoreSet();
      itemSets.set(category, itemSet);
    }
    for (let itemId of itemIds) itemSet.add(itemId);
  }
  sendResetCategoryMessage(category) {
    this._communication?.connection.send(new ResetUnseenItemsComposer(category));
  }
  sendResetItemsMessage(category, itemIds) {
    this._communication?.connection.send(new ResetUnseenItemIdsComposer(category, itemIds));
  }
  removeItemsFromMovedToTop(category, itemIds) {
    let itemSet = this._itemsMovedToTop.get(category);
    if (!(itemSet == null || itemIds == null)) for (let itemId of itemIds) itemSet.remove(itemId);
  }
};

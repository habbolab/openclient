var UnseenItemTracker = class {
  constructor(e, t, r) {
    this._communication = e;
    this._events = t;
    this._inventory = r;
    this._communication?.addHabboConnectionMessageEvent(new UnseenItemsEvent((a) => this.onUnseenItems(a)));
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
  resetCategory(e) {
    return this.getCount(e) === 0
      ? false
      : (this._unseenItems.delete(e),
        this._itemsMovedToTop.delete(e),
        this.sendResetCategoryMessage(e),
        this.sendUpdateEvent(),
        true);
  }
  resetItems(e, t) {
    if (this.getCount(e) === 0) return false;
    let r = this._unseenItems.get(e);
    for (let a of t) r?.remove(a);
    this.removeItemsFromMovedToTop(e, t);
    this.sendResetItemsMessage(e, t);
    this.sendUpdateEvent();
    return true;
  }
  resetCategoryIfEmpty(e) {
    return this.getCount(e) === 0
      ? (this._unseenItems.delete(e),
        this._itemsMovedToTop.delete(e),
        this.sendResetCategoryMessage(e),
        this.sendUpdateEvent(),
        true)
      : false;
  }
  isUnseen(e, t) {
    return this._unseenItems.get(e)?.contains(t) ?? false;
  }
  removeUnseen(e, t) {
    return this._unseenItems.get(e)?.remove(t)
      ? (this.removeItemsFromMovedToTop(e, [t]), this.sendUpdateEvent(), true)
      : false;
  }
  getIds_(e) {
    return this._unseenItems.get(e)?.toArray() ?? [];
  }
  getCount(e) {
    return this._unseenItems.get(e)?.length ?? 0;
  }
  setUnseenItem(e, t) {
    this.addItems(e, [t]);
    this.onUnseenItemsUpdate();
  }
  setUnseenItemMovedToTop(e, t) {
    this.addItems(e, t, this._itemsMovedToTop);
  }
  isUnseenItemMovedToTop(e, t) {
    return this._itemsMovedToTop.get(e)?.contains(t) ?? false;
  }
  onUnseenItems(e) {
    let t = e.getParser();
    for (let r of t.getCategories()) this.addItems(r, t.getItemsByCategory(r));
    this.onUnseenItemsUpdate();
  }
  onUnseenItemsUpdate() {
    let e = this._inventory;
    if (e?.isInitialized) {
      e.updateUnseenItemCounts();
      e.furniModel?.updateUnseenItemsThumbs?.();
      e.petsModel?.updateView?.();
      e.botsModel?.updateView?.();
    }
    this.sendUpdateEvent();
  }
  sendUpdateEvent() {
    let e = new HabboUnseenItemsUpdatedEvent();
    for (let t of UnseenItemCategoryEnum.INVENTORY_CATEGORIES) {
      let r = this.getCount(t);
      e.setCategoryCount(t, r);
      if (UnseenItemCategoryEnum.INVENTORY_CATEGORIES.indexOf(t) >= 0) {
        e.inventoryCount += r;
      }
    }
    this._events?.dispatchEvent?.(e);
  }
  addItems(e, t, r = this._unseenItems) {
    if (t == null) return;
    let a = r.get(e);
    if (a == null) {
      a = new CoreSet();
      r.set(e, a);
    }
    for (let s of t) a.add(s);
  }
  sendResetCategoryMessage(e) {
    this._communication?.connection.send(new ResetUnseenItemsComposer(e));
  }
  sendResetItemsMessage(e, t) {
    this._communication?.connection.send(new ResetUnseenItemIdsComposer(e, t));
  }
  removeItemsFromMovedToTop(e, t) {
    let r = this._itemsMovedToTop.get(e);
    if (!(r == null || t == null)) for (let a of t) r.remove(a);
  }
};
